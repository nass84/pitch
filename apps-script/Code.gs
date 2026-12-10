/*
 * Have you met Gannon? form handler.
 *
 * Runs in the site owner's own Google account as a web app. Every form on
 * the site posts here. For each one it:
 *   1. saves any photos in a Drive folder,
 *   2. emails the owner the answers, with the photos attached (the selfie is
 *      only linked, so it is never forwarded by accident),
 *   3. sends the person who filled it in a short "we've got it" receipt.
 *
 * Set-up steps are in SETUP-EMAILS.md, next to this file.
 */

var SITE_NAME = "Have you met Gannon?";
var FOLDER_NAME = "Have you met Gannon? uploads";
var MAX_FILES = 12;
var MAX_FIELD_LENGTH = 5000;
var MAX_ATTACHMENT_BYTES = 18 * 1024 * 1024; // Gmail's limit is 25 MB, base64 adds a third
// Photos, plus the pitch's own slides or video. Anything else is saved as a plain file.
var SAFE_TYPE = /^(image\/|video\/|application\/pdf$|application\/vnd\.(ms-powerpoint|openxmlformats-officedocument\.presentationml\.presentation)$)/;
var MAX_EMAIL_LENGTH = 200; // also keeps cache keys under CacheService's 250 characters
// Gmail allows about 100 emails a day. Receipts stop at this many, so strangers posting
// junk cannot use up the allowance and block the emails that tell the owner about real forms.
var MAX_RECEIPTS_A_DAY = 40;
var EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
// Big pitch videos and slides go straight from the browser to Drive (see startUpload).
var BIG_UPLOAD_MAX_BYTES = 500 * 1024 * 1024;
var MAX_BIG_UPLOADS_A_DAY = 30; // stops strangers filling your Drive
var INCOMING_FOLDER = "Have you met Gannon? uploads in progress";
var SITE_ORIGINS = /^(https:\/\/(www\.)?haveyoumetgannon\.com|http:\/\/localhost(:\d+)?|http:\/\/127\.0\.0\.1(:\d+)?)$/;
var PART_BYTES = 8 * 1024 * 1024; // the private page fetches big files in parts this size

/*
 * One entry per form, keyed by the form's data-thanks value.
 * Receipts never repeat anything the person typed. Anyone can post to this
 * address, so echoing their text would let strangers use your Gmail to send
 * their own messages to other people.
 */
var FORMS = {
  apply: {
    subject: "New date application",
    receiptSubject: "We have got your application",
    receipt: "Thanks for applying. We read every application before passing it on. If they like your date idea, they will get in touch by email."
  },
  pitch: {
    subject: "New pitch",
    receiptSubject: "We have got your pitch",
    receipt: "Thanks for pitching your friend. Next we email them for a quick selfie, so we can check the photos are really them. Then a real person checks the pitch. We will email you as soon as it is live.\n\nKeep this email. Reply to it if you need to change anything, or want to check where things are."
  },
  review: {
    subject: "New review",
    receiptSubject: "We have got your review",
    receipt: "Thanks for writing a review. The person you reviewed decides whether it goes on their profile. We will email you either way."
  },
  event: {
    subject: "New event",
    receiptSubject: "We have got your event",
    receipt: "Thanks for sending your event. A real person will check it, usually within two days. Then we email you the link to your event page and a link to send to your presenters."
  },
  contact: {
    subject: "New message from Contact us",
    receiptSubject: "We have got your message",
    receipt: "Thanks for getting in touch. A real person will get back to you, usually within two days."
  },
  change: {
    subject: "Profile change or removal request",
    receiptSubject: "We have got your request",
    receipt: "Thanks. We will check your selfie, make the change within two days and email you when it is done."
  },
  selfie: {
    subject: "New selfie check",
    receiptSubject: "We have got your selfie",
    receipt: "Thanks. We will check it against your photos, delete it, and put your profile live."
  }
};

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === "link") return respond(sendMagicLink(data.id, data.email));
    if (data.action === "view") return respond(openPrivatePitch(data.id, data.key));
    if (data.action === "file") return respond(openPrivateFile(data.id, data.key, data.index, data.part));
    if (data.action === "upload") return respond(startUpload(data));
    if (data.action === "slides") return respond(slidesAsPdf(data.driveId));
    if (data.action === "private-slides") return respond(openPrivateSlides(data.id, data.key, data.index));
    // hasOwnProperty, so "constructor" or "toString" are not mistaken for a form.
    var form = Object.prototype.hasOwnProperty.call(FORMS, data.type) ? FORMS[data.type] : null;
    if (!form) return respond({ ok: false, error: "unknown-form" });
    if (data.website) return respond({ ok: true }); // the hidden box only bots fill in

    var fields = cleanFields(data.fields);
    var replyTo = typeof data.replyTo === "string" && data.replyTo.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(data.replyTo) ? data.replyTo : "";
    var saved = saveFiles(data.type, data.drive, data.files);

    var privateLink = data.type === "pitch" ? savePrivatePitch(data.values, saved) : "";
    notifyOwner(form, fields, saved, replyTo, privateLink);
    // The owner has it by now, so a receipt that cannot be sent must not report the send as failed.
    if (replyTo) {
      try { sendReceipt(form, replyTo); } catch (error) { console.error(error); }
    }
    return respond({ ok: true });
  } catch (error) {
    console.error(error);
    return respond({ ok: false, error: "not-sent" });
  }
}

/* Lets you open the web app address in a browser to check it is live. */
function doGet() {
  return respond({ ok: true, message: SITE_NAME + " form handler is running." });
}

function respond(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function cleanFields(fields) {
  return (Array.isArray(fields) ? fields : []).slice(0, 60).map(function (field) {
    return {
      label: String(field.label || "").slice(0, 200),
      value: String(field.value || "").slice(0, MAX_FIELD_LENGTH)
    };
  });
}

// ---------------------------------------------------------------
// Photos: one Drive folder per submission
// ---------------------------------------------------------------

function saveFiles(type, drive, files) {
  files = (Array.isArray(files) ? files : []).slice(0, MAX_FILES);
  if (!files.length) return [];

  var folder = submissionFolder(type, drive || {});
  return files.map(function (file, index) {
    if (file.driveId) return claimUpload(file, folder, index);
    var blob = Utilities.newBlob(
      Utilities.base64Decode(String(file.data || "")),
      SAFE_TYPE.test(file.mimeType) ? file.mimeType : "application/octet-stream",
      (index + 1) + "-" + safeName(file.field) + "-" + safeName(file.name)
    );
    var saved = folder.createFile(blob);
    return { field: String(file.field || ""), fileId: saved.getId(), isSelfie: file.field === "selfie", isPhoto: /^image\//.test(blob.getContentType()),
      blob: blob, name: blob.getName(), mimeType: blob.getContentType(), url: saved.getUrl() };
  }).filter(Boolean);
}

// ---------------------------------------------------------------
// Big uploads: the browser sends the file to Drive itself, in parts,
// so it skips the 50 MB limit on posts to Apps Script.
// 1. startUpload opens a Drive upload for the browser, into INCOMING_FOLDER.
// 2. The browser sends the file there while the person fills in the form.
// 3. The form sends the Drive id, and claimUpload moves the file into the
//    submission's folder. Only files in INCOMING_FOLDER can be claimed, so
//    nobody can pull your other Drive files into a pitch.
// Files left in INCOMING_FOLDER are uploads people gave up on. Clear it out now and then.
// ---------------------------------------------------------------

function incomingFolder() {
  return folderNamed(DriveApp, INCOMING_FOLDER);
}

function startUpload(data) {
  var size = Number(data.size);
  if (!(size > 0 && size <= BIG_UPLOAD_MAX_BYTES)) return { ok: false, error: "too-big" };
  var origin = String(data.origin || "");
  if (!SITE_ORIGINS.test(origin)) return { ok: false, error: "wrong-site" };
  if (!underDailyLimit("uploads", MAX_BIG_UPLOADS_A_DAY)) return { ok: false, error: "busy" };
  var mimeType = SAFE_TYPE.test(String(data.mimeType || "")) ? data.mimeType : "application/octet-stream";
  var response = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id", {
    method: "post",
    contentType: "application/json; charset=UTF-8",
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken(),
      "X-Upload-Content-Type": mimeType,
      "X-Upload-Content-Length": String(size),
      Origin: origin // lets the browser on the site send the parts
    },
    payload: JSON.stringify({ name: safeName(data.name).slice(0, 120) || "upload", mimeType: mimeType, parents: [incomingFolder().getId()] }),
    muteHttpExceptions: true
  });
  var headers = response.getHeaders();
  var url = headers.Location || headers.location;
  if (response.getResponseCode() !== 200 || !url) {
    console.error(response.getResponseCode() + " " + response.getContentText());
    return { ok: false, error: "not-started" };
  }
  return { ok: true, url: url };
}

/* A file someone has just uploaded from the site, or null for anything else in your Drive. */
function incomingFile(driveId) {
  var saved;
  try { saved = DriveApp.getFileById(String(driveId)); } catch (error) { return null; }
  var incomingId = incomingFolder().getId();
  var parents = saved.getParents();
  while (parents.hasNext()) if (parents.next().getId() === incomingId) return saved;
  return null;
}

function claimUpload(file, folder, index) {
  var saved = incomingFile(file.driveId);
  if (!saved) return null;
  saved.moveTo(folder);
  saved.setName((index + 1) + "-" + safeName(file.field) + "-" + safeName(saved.getName()));
  return { field: String(file.field || ""), fileId: saved.getId(), isSelfie: false, isPhoto: false,
    name: saved.getName(), mimeType: saved.getMimeType(), url: saved.getUrl() };
}

// ---------------------------------------------------------------
// Slide previews: browsers cannot show PowerPoint, so the pitch form asks
// for the uploaded deck as a PDF, which the page draws slide by slide.
// Google converts a copy to Google Slides, exports that as PDF, then deletes
// the copy for good. Only works on files still in INCOMING_FOLDER.
// ---------------------------------------------------------------

var MAX_PREVIEWS_A_DAY = 60;
var POWERPOINT = /^application\/vnd\.(ms-powerpoint|openxmlformats-officedocument\.presentationml\.presentation)$/;

function slidesAsPdf(driveId) {
  var saved = incomingFile(driveId);
  if (!saved) return { ok: false, error: "missing" };
  var type = saved.getMimeType();
  if (type === "application/pdf") return { ok: true, data: Utilities.base64Encode(saved.getBlob().getBytes()) };
  if (!POWERPOINT.test(type)) return { ok: false, error: "cannot-preview" };
  if (!underDailyLimit("previews", MAX_PREVIEWS_A_DAY)) return { ok: false, error: "busy" };
  var pdf = powerPointAsPdf(saved);
  return pdf ? { ok: true, data: Utilities.base64Encode(pdf.getBytes()) } : { ok: false, error: "cannot-preview" };
}

/* Has Google turn a PowerPoint into a PDF: a Google Slides copy, exported, then deleted. */
function powerPointAsPdf(saved) {
  var token = ScriptApp.getOAuthToken();
  var copy = UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(saved.getId()) + "/copy?fields=id", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + token },
    payload: JSON.stringify({ name: "preview of " + saved.getName(), mimeType: "application/vnd.google-apps.presentation", parents: [incomingFolder().getId()] }),
    muteHttpExceptions: true
  });
  if (copy.getResponseCode() !== 200) { console.error(copy.getContentText()); return null; }
  var copyId = JSON.parse(copy.getContentText()).id;
  try {
    var pdf = UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(copyId) + "/export?mimeType=application%2Fpdf", {
      headers: { Authorization: "Bearer " + token },
      muteHttpExceptions: true
    });
    if (pdf.getResponseCode() !== 200) { console.error(pdf.getContentText()); return null; }
    return pdf.getBlob().setContentType("application/pdf");
  } finally {
    // Deleted for good, not binned, so previews don't fill up Drive for 30 days.
    // Only the temporary Google Slides copy made above; the uploaded file is untouched.
    var gone = UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(copyId), {
      method: "delete",
      headers: { Authorization: "Bearer " + token },
      muteHttpExceptions: true
    });
    if (gone.getResponseCode() !== 204) console.error("Preview copy not deleted: " + gone.getContentText());
  }
}

/* The private page's slides as a PDF. A PowerPoint is converted the first time and the PDF
   kept next to the pitch's record, so later visits don't convert it again. */
function openPrivateSlides(id, key, index) {
  if (!canOpen(id, key)) return { ok: false, error: "expired" };
  var record = readPrivatePitch(id);
  var file = record && record.files[Number(index)];
  if (!file || file.field !== "pitch-file") return { ok: false, error: "missing" };
  var saved;
  try { saved = DriveApp.getFileById(file.id); } catch (error) { return { ok: false, error: "missing" }; }
  if (saved.getMimeType() === "application/pdf") return { ok: true, data: Utilities.base64Encode(saved.getBlob().getBytes()) };
  if (!POWERPOINT.test(saved.getMimeType())) return { ok: false, error: "cannot-preview" };
  var keptName = id + "-slides.pdf";
  var kept = privateFolder().getFilesByName(keptName);
  if (kept.hasNext()) return { ok: true, data: Utilities.base64Encode(kept.next().getBlob().getBytes()) };
  var pdf = powerPointAsPdf(saved);
  if (!pdf) return { ok: false, error: "cannot-preview" };
  privateFolder().createFile(pdf.setName(keptName));
  return { ok: true, data: Utilities.base64Encode(pdf.getBytes()) };
}

/* Uploads > "Gannon, 42, Birmingham" > "Amelia wants to date Gannon, 6 Dec 2026" */
function submissionFolder(type, drive) {
  var root = folderNamed(DriveApp, FOLDER_NAME);
  var person = folderNamed(root, safeName(drive.folder).slice(0, 60) || "Other");
  var date = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM yyyy, HH:mm");
  var title = safeName(drive.title).slice(0, 80) || type;
  return person.createFolder(title + ", " + date);
}

function folderNamed(parent, name) {
  var found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

function safeName(text) {
  return String(text || "").replace(/[^\w.,\- ]+/g, "").replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------
// Private pitch pages
//
// Each pitch is saved as a JSON file in Drive. Its page on the site
// (private.html?id=...) asks for an email. Only the owner's email and the
// friend's email get a sign-in link, which works for LINK_DAYS days.
// ---------------------------------------------------------------

var SITE_URL = "https://haveyoumetgannon.com/";
var PRIVATE_FOLDER = "Have you met Gannon? private pitches";
var LINK_DAYS = 7;
var ID_PATTERN = /^[0-9a-f]{32}$/;
// What the private page shows. Anything else in the form stays in the email only.
var PRIVATE_FIELDS = ["friend-name", "friend-born", "friend-town", "gender", "looking-for", "why", "quote", "your-name", "pitch-link"];

function randomId() {
  return Utilities.getUuid().replace(/-/g, "");
}

function privateFolder() {
  return folderNamed(DriveApp, PRIVATE_FOLDER);
}

function savePrivatePitch(values, saved) {
  values = values && typeof values === "object" ? values : {};
  var shown = {};
  PRIVATE_FIELDS.forEach(function (name) {
    var value = values[name];
    shown[name] = Array.isArray(value) ? value.slice(0, 5).map(function (v) { return String(v).slice(0, 40); }) : String(value || "").slice(0, MAX_FIELD_LENGTH);
  });
  var friend = String(values["friend-email"] || "").trim().toLowerCase();
  var id = randomId();
  var record = {
    created: new Date().toISOString(),
    viewers: [Session.getEffectiveUser().getEmail().toLowerCase()].concat(EMAIL_PATTERN.test(friend) ? [friend] : []),
    values: shown,
    // The selfie is only for checking, so it never appears on the page.
    files: saved.filter(function (file) { return !file.isSelfie; }).map(function (file) {
      return { field: file.field, id: file.fileId, mimeType: file.mimeType, name: file.name };
    })
  };
  privateFolder().createFile(id + ".json", JSON.stringify(record), "application/json");
  return SITE_URL + "private.html?id=" + id;
}

function readPrivatePitch(id) {
  if (!ID_PATTERN.test(String(id || ""))) return null;
  var found = privateFolder().getFilesByName(id + ".json");
  return found.hasNext() ? JSON.parse(found.next().getBlob().getDataAsString()) : null;
}

/* Always answers the same way, so nobody can find out which emails can open a pitch. */
function sendMagicLink(id, email) {
  email = String(email || "").trim().toLowerCase();
  var record = email.length <= MAX_EMAIL_LENGTH && EMAIL_PATTERN.test(email) && readPrivatePitch(id);
  if (!record || record.viewers.indexOf(email) === -1) return { ok: true };

  var cache = CacheService.getScriptCache();
  var limit = "link:" + email + ":" + id;
  if (cache.get(limit)) return { ok: true };

  var key = randomId() + randomId();
  var store = PropertiesService.getScriptProperties();
  forgetOldKeys(store);
  store.setProperty("key:" + key, JSON.stringify({ id: id, expires: Date.now() + LINK_DAYS * 864e5 }));
  var name = record.values["friend-name"] || "your friend";
  var link = SITE_URL + "private.html?id=" + id + "&key=" + key;
  MailApp.sendEmail({
    to: email,
    subject: "Your link to the pitch for " + name,
    htmlBody: "<p>Here is your private link to the pitch for " + escapeHtml(name) + ".</p>" +
      "<p><a href=\"" + link + "\">Open the pitch</a></p>" +
      "<p>It works for " + LINK_DAYS + " days. Do not forward this email: anyone with the link can open the pitch.</p>" +
      "<p>The " + escapeHtml(SITE_NAME) + " team</p>",
    name: SITE_NAME
  });
  cache.put(limit, "1", 60); // after sending, so a failed send can be tried again straight away
  return { ok: true };
}

function forgetOldKeys(store) {
  var all = store.getProperties();
  Object.keys(all).forEach(function (name) {
    if (name.indexOf("key:") === 0 && JSON.parse(all[name]).expires < Date.now()) store.deleteProperty(name);
  });
}

function canOpen(id, key) {
  var saved = /^[0-9a-f]{64}$/.test(String(key || "")) && PropertiesService.getScriptProperties().getProperty("key:" + key);
  var access = saved && JSON.parse(saved);
  return Boolean(access && access.id === id && access.expires >= Date.now());
}

function fileData(file) {
  try {
    return Utilities.base64Encode(DriveApp.getFileById(file.id).getBlob().getBytes());
  } catch (error) {
    return ""; // deleted from Drive since
  }
}

/* The words and photos come back at once. The slides or video are big, so the
   page asks for them separately (openPrivateFile) and shows the rest meanwhile. */
function openPrivatePitch(id, key) {
  if (!canOpen(id, key)) return { ok: false, error: "expired" };
  var record = readPrivatePitch(id);
  if (!record) return { ok: false, error: "missing" };
  var photos = [];
  var deck = null;
  record.files.forEach(function (file, index) {
    if (/^image\//.test(file.mimeType)) {
      var data = fileData(file);
      if (data) photos.push({ mimeType: file.mimeType, data: data });
    } else if (file.field === "pitch-file" && !deck) {
      deck = { index: index, name: file.name, mimeType: file.mimeType };
    }
  });
  return { ok: true, values: record.values, photos: photos, deck: deck };
}

/* Big videos come back in parts of PART_BYTES, which the page joins together. */
function openPrivateFile(id, key, index, part) {
  if (!canOpen(id, key)) return { ok: false, error: "expired" };
  var record = readPrivatePitch(id);
  var file = record && record.files[Number(index)];
  if (!file || file.field !== "pitch-file") return { ok: false, error: "missing" };
  var size;
  try { size = DriveApp.getFileById(file.id).getSize(); } catch (error) { return { ok: false, error: "missing" }; }
  part = Math.max(0, Math.floor(Number(part) || 0));
  var parts = Math.max(1, Math.ceil(size / PART_BYTES));
  if (part >= parts) return { ok: false, error: "missing" };
  var start = part * PART_BYTES;
  var end = Math.min(size, start + PART_BYTES) - 1;
  var response = UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(file.id) + "?alt=media", {
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken(), Range: "bytes=" + start + "-" + end },
    muteHttpExceptions: true
  });
  var code = response.getResponseCode();
  if (code !== 200 && code !== 206) return { ok: false, error: "missing" };
  return { ok: true, name: file.name, mimeType: file.mimeType, part: part, parts: parts, data: Utilities.base64Encode(response.getContent()) };
}

// ---------------------------------------------------------------
// Emails
// ---------------------------------------------------------------

function notifyOwner(form, fields, saved, replyTo, privateLink) {
  var owner = Session.getEffectiveUser().getEmail();
  var rows = fields.map(function (field) {
    return "<tr><th align=\"left\" valign=\"top\" style=\"padding:6px 12px 6px 0;color:#555\">" + escapeHtml(field.label) +
      "</th><td style=\"padding:6px 0;white-space:pre-wrap\">" + escapeHtml(field.value) + "</td></tr>";
  }).join("");

  var attachments = [];
  var size = 0;
  var photoLines = saved.map(function (file) {
    var note = "";
    if (file.isSelfie) {
      note = " (selfie: check it, then delete it. Not attached, so it cannot be forwarded by mistake.)";
    } else if (!file.isPhoto) {
      note = " (open it in Drive)";
    } else if (size + file.blob.getBytes().length <= MAX_ATTACHMENT_BYTES) {
      size += file.blob.getBytes().length;
      attachments.push(file.blob);
      note = " (attached)";
    }
    return "<li><a href=\"" + file.url + "\">" + escapeHtml(file.name) + "</a>" + note + "</li>";
  }).join("");

  var html = "<p>" + escapeHtml(form.subject) + " from the " + escapeHtml(SITE_NAME) + " site.</p>" +
    (privateLink ? "<p><strong>Private page:</strong> <a href=\"" + privateLink + "\">" + privateLink + "</a><br>" +
      "Only you and the friend's email can open it. Forward this link to them and they sign in with their email.</p>" : "") +
    "<table style=\"border-collapse:collapse;font:14px/1.5 sans-serif\">" + rows + "</table>" +
    (photoLines ? "<p><strong>Files in Drive</strong></p><ul>" + photoLines + "</ul>" : "") +
    (replyTo ? "<p>Reply to this email to answer them directly.</p>" : "");

  var message = { to: owner, subject: SITE_NAME + ": " + form.subject, htmlBody: html, name: SITE_NAME, attachments: attachments };
  if (replyTo) message.replyTo = replyTo;
  MailApp.sendEmail(message);
}

/* At most one receipt per address every 10 minutes, so nobody can use the form to flood someone's inbox. */
function sendReceipt(form, address) {
  var cache = CacheService.getScriptCache();
  var key = "receipt:" + address.toLowerCase();
  if (cache.get(key)) return;
  cache.put(key, "1", 600);
  if (!underDailyLimit("receipts", MAX_RECEIPTS_A_DAY)) return;
  MailApp.sendEmail({
    to: address,
    subject: form.receiptSubject,
    body: form.receipt + "\n\nThe " + SITE_NAME + " team",
    name: SITE_NAME
  });
}

/* Counts something per day in the script's properties; yesterday's counts are cleared as it goes. */
function underDailyLimit(name, limit) {
  var store = PropertiesService.getScriptProperties();
  var today = "count:" + name + ":" + Utilities.formatDate(new Date(), "UTC", "yyyy-MM-dd");
  var all = store.getProperties();
  Object.keys(all).forEach(function (key) {
    if (key.indexOf("count:" + name + ":") === 0 && key !== today) store.deleteProperty(key);
  });
  var count = Number(all[today] || 0);
  if (count >= limit) return false;
  store.setProperty(today, String(count + 1));
  return true;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch];
  });
}

/*
 * Run this once from the editor (select it, then Run) before deploying.
 * It asks Google for permission to send email and use Drive, and sends you a
 * test email so you can see it works.
 */
function testSetup() {
  var fake = { postData: { contents: JSON.stringify({
    type: "contact",
    replyTo: "",
    fields: [{ label: "Your name", value: "Test" }, { label: "Message", value: "If you can read this, the form handler works." }],
    files: []
  }) } };
  console.log(doPost(fake).getContent());
}
