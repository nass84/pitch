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
var EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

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
    var form = FORMS[data.type];
    if (!form) return respond({ ok: false, error: "unknown-form" });
    if (data.website) return respond({ ok: true }); // the hidden box only bots fill in

    var fields = cleanFields(data.fields);
    var replyTo = EMAIL_PATTERN.test(data.replyTo || "") ? data.replyTo : "";
    var saved = saveFiles(data.type, data.drive, data.files);

    notifyOwner(form, fields, saved, replyTo);
    if (replyTo) sendReceipt(form, replyTo);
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
    var blob = Utilities.newBlob(
      Utilities.base64Decode(String(file.data || "")),
      SAFE_TYPE.test(file.mimeType) ? file.mimeType : "application/octet-stream",
      (index + 1) + "-" + safeName(file.field) + "-" + safeName(file.name)
    );
    var saved = folder.createFile(blob);
    return { field: String(file.field || ""), isSelfie: file.field === "selfie", isPhoto: /^image\//.test(blob.getContentType()), blob: blob, url: saved.getUrl() };
  });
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
// Emails
// ---------------------------------------------------------------

function notifyOwner(form, fields, saved, replyTo) {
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
    return "<li><a href=\"" + file.url + "\">" + escapeHtml(file.blob.getName()) + "</a>" + note + "</li>";
  }).join("");

  var html = "<p>" + escapeHtml(form.subject) + " from the " + escapeHtml(SITE_NAME) + " site.</p>" +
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
  MailApp.sendEmail({
    to: address,
    subject: form.receiptSubject,
    body: form.receipt + "\n\nThe " + SITE_NAME + " team",
    name: SITE_NAME
  });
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
