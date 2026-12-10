/* Shared behaviour for every page. Each page sets <body data-page="...">. */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var pitches = window.PITCHES || [];
  var events = window.EVENTS || [];
  var PAGE_SIZE = 9;

  var GENDER = { man: "Man", woman: "Woman", "non-binary": "Non-binary" };
  var LOOKING_FOR = { men: "men", women: "women", "non-binary": "non-binary people", everyone: "everyone" };

  // ---------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function byId(id) { return document.getElementById(id); }

  function plural(count, one, many) { return count + " " + (count === 1 ? one : many); }

  /* The profile named in the address, or null. Pages that need one send people to the
     list when it is missing, so nobody applies to, reviews or sends a selfie for the wrong person. */
  function knownPitch() {
    var id = params.get("id");
    return pitches.find(function (p) { return p.id === id; }) || null;
  }

  function findPitch() { return knownPitch() || pitches[0]; }

  function findEvent(id) {
    return events.find(function (e) { return e.id === id; });
  }

  /* Age is worked out from the year of birth, so profiles never go out of date. */
  function ageOf(pitch) { return new Date().getFullYear() - pitch.born; }

  function startOfToday() { var now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); }

  /* Nights that have not happened yet, soonest first. Past nights drop off on their own. */
  function upcomingEvents() {
    return events.filter(function (e) { return parseDate(e.date) >= startOfToday(); })
      .sort(function (x, y) { return parseDate(x.date) - parseDate(y.date); });
  }

  /* A friend's write-up: plain strings are paragraphs, { heading } starts a section
     and { point } is a short subheading, such as "He's kind", over the paragraph after it. */
  function writeUp(host, parts) {
    parts.forEach(function (part) {
      if (typeof part === "string") host.appendChild(el("p", { text: part }));
      else if (part.heading) host.appendChild(el("h3", { class: "why-heading", text: part.heading }));
      else if (part.point) host.appendChild(el("h4", { class: "why-point", text: part.point }));
    });
  }

  function withId(page, id) { return page + "?id=" + encodeURIComponent(id); }

  function lookingForText(pitch) {
    var labels = pitch.lookingFor.map(function (key) { return LOOKING_FOR[key]; });
    if (labels.length < 2) return "Looking for " + labels[0];
    return "Looking for " + labels.slice(0, -1).join(", ") + " and " + labels[labels.length - 1];
  }

  function reviewCount(pitch) {
    return pitch.reviews.length ? plural(pitch.reviews.length, "friend review", "friend reviews") : "No reviews yet";
  }

  /* "2027-01-14" -> a date in the reader's own time zone. */
  function parseDate(text) {
    var parts = text.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatDate(text, options) {
    var formatted = parseDate(text).toLocaleDateString("en-GB", options || { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return formatted.replace(",", "");
  }

  function slideSrc(pitch, number, thumb) {
    // A pitch being previewed has its slides drawn in the browser instead of saved as files.
    if (pitch.slideUrls) return pitch.slideUrls[number - 1];
    return "pitches/" + pitch.id + "/slide-" + String(number).padStart(2, "0") + (thumb ? "-thumb" : "") + ".jpg";
  }

  /* Asks Unsplash for a photo at the size it is shown, in WebP or AVIF where the browser takes it.
     Local photos are already sized, so they pass through unchanged. */
  function sized(src, width, height) {
    if (!/^https:\/\/images\.unsplash\.com\//.test(src)) return src;
    return src.split("?")[0] + "?w=" + width + "&h=" + height + "&fit=crop&crop=faces&auto=format&q=70";
  }

  /* The picture at the top of a card: their first photo, then the first slide, then a grey box. */
  function cover(pitch) {
    if (pitch.photos.length) return el("img", { class: "media-img card-photo", src: sized(pitch.photos[0], 480, 600), alt: "Photo of " + pitch.name, loading: "lazy" });
    if (pitch.slides) return el("img", { class: "media-img", src: slideSrc(pitch, 1), alt: "First slide of the pitch for " + pitch.name });
    var label = pitch.mediaType === "slides" ? "▶  Pitch slides" : "▶  Video of the pitch";
    return el("div", { class: "placeholder media", text: label });
  }

  /* Fills every [data-name] with the pitched friend's name, and keeps links on the same profile. */
  function fillNames(pitch) {
    document.querySelectorAll("[data-name]").forEach(function (node) { node.textContent = pitch.name; });
    document.querySelectorAll("[data-pitch-link]").forEach(function (node) {
      node.setAttribute("href", withId(node.getAttribute("data-pitch-link"), pitch.id));
    });
  }

  /* Line icons drawn in the text colour, added to any element with data-icon="name". */
  var ICONS = {
    share: '<path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    review: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    send: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    megaphone: '<path d="M4 10v4h3l8 5V5L7 10z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>'
  };

  /* A link styled as a button, with its icon in front of the words. */
  function iconLink(attrs, name, text) {
    return el("a", attrs, [icon(name), document.createTextNode(text)]);
  }

  function icon(name) {
    var wrap = document.createElement("span");
    wrap.innerHTML = '<svg class="icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[name] + "</svg>";
    return wrap.firstChild;
  }

  function addIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (node) {
      if (ICONS[node.getAttribute("data-icon")] && !node.querySelector(".icon")) node.insertBefore(icon(node.getAttribute("data-icon")), node.firstChild);
    });
  }

  /* A plain "Share" link: the phone's share sheet where there is one, otherwise it copies the address. */
  function shareLink(button, title) {
    if (!button) return;
    var url = window.location.href.split("#")[0];
    var label = button.lastChild;
    var original = label.textContent;
    var say = function (text) { label.textContent = text; window.setTimeout(function () { label.textContent = original; }, 2000); };
    button.addEventListener("click", function () {
      if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say("Link copied"); }, function () { say("Copy the address bar"); });
      else say("Copy the address bar");
    });
  }

  /* "HAVE YOU MET" over a name in cut-out letters. Used for the logo and the front page heading. */
  function wordmark(name, size) {
    var letters = el("span", { class: "wordmark-name" });
    (name.toUpperCase() + "?").split("").forEach(function (letter, index) {
      if (letter === " ") { letters.appendChild(el("span", { class: "gap" })); return; }
      letters.appendChild(el("span", { class: letter === "?" ? "mark" : "tile tile-" + (index % 6), text: letter }));
    });
    return el("span", { class: "wordmark " + size, "aria-hidden": size === "small" ? "true" : "false" }, [
      el("span", { class: "wordmark-top", text: "Have you met" }), letters
    ]);
  }

  // ---------------------------------------------------------------
  // Front page: asks who the visitor is looking for, then greets them by that name
  // ---------------------------------------------------------------

  var VISITOR_KEY = "hymg-visitor";

  function readVisitor() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(VISITOR_KEY) || "null");
      return saved && saved.name && (saved.who === "me" || saved.who === "friend") ? saved : null;
    } catch (error) { return null; }
  }

  function saveVisitor(visitor) {
    try {
      if (visitor) window.localStorage.setItem(VISITOR_KEY, JSON.stringify(visitor));
      else window.localStorage.removeItem(VISITOR_KEY);
    } catch (error) { /* private browsing: it just will not be remembered */ }
  }

  /* The front page Polaroids as a deck of everyone who is single: one card in front (Gannon to
     start), the next and previous tucked behind either side, the rest hidden. The arrows, or clicking a card behind, bring the next one forward. */
  function setUpDeck(row) {
    var cards = Array.prototype.slice.call(row.children);
    var front = 0;

    function show() {
      cards.forEach(function (card, index) {
        var offset = (index - front + cards.length) % cards.length;
        var place = offset === 0 ? "front" : offset === 1 ? "right" : offset === cards.length - 1 ? "left" : "hidden";
        card.setAttribute("data-place", place);
        card.setAttribute("tabindex", place === "front" ? "0" : "-1");
        card.setAttribute("aria-hidden", place === "front" ? "false" : "true");
      });
    }
    function go(step) { front = (front + step + cards.length) % cards.length; show(); }

    cards.forEach(function (card, index) {
      card.addEventListener("click", function (event) {
        if (card.getAttribute("data-place") === "front") return; // the front card opens the profile
        event.preventDefault();
        front = index;
        show();
      });
    });
    byId("deck-prev").appendChild(icon("prev"));
    byId("deck-next").appendChild(icon("next"));
    byId("deck-prev").addEventListener("click", function () { go(-1); });
    byId("deck-next").addEventListener("click", function () { go(1); });
    show();
  }

  /* Shrinks the big name until it fits its column on one line. Wide letters such as M and W
     take more room than the CSS estimate, so this measures the real width once the font is in. */
  function fitName(mark) {
    var name = mark.querySelector(".wordmark-name");
    function fit() {
      mark.style.removeProperty("--fs");
      var column = mark.closest(".landing-text") || mark.parentElement;
      var room = column.clientWidth;
      var used = name.getBoundingClientRect().width;
      if (used > room) mark.style.setProperty("--fs", (parseFloat(getComputedStyle(name).fontSize) * room / used * 0.97) + "px");
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
  }

  function polaroid(pitch, index) {
    var picture = pitch.photos.length
      ? el("img", { src: sized(pitch.photos[0], 480, 600), alt: "Photo of " + pitch.name, loading: "lazy" })
      : el("div", { class: "placeholder", text: "Photo" });
    var children = [picture, el("strong", { text: pitch.name + ", " + ageOf(pitch) })];
    if (pitch.quote) children.push(el("span", { class: "small", text: "“" + pitch.quote + "” — " + (pitch.quoteBy || pitch.pitcher) }));
    return el("a", { class: "polaroid", href: withId("profile.html", pitch.id) }, children);
  }

  /* The "Next up" ticket on the front page: the date as tiles, then the night and how to book. */
  function showTicket(event) {
    var date = parseDate(event.date);
    var tiles = byId("ticket-date");
    (date.getDate() + date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase()).split("").forEach(function (letter) {
      tiles.appendChild(el("span", { text: letter }));
    });
    var page = withId("event.html", event.id);
    byId("ticket-page").textContent = event.name;
    byId("ticket-page").setAttribute("href", page);
    byId("ticket-when").textContent = formatDate(event.date) + " \u00b7 " + (event.ends ? event.doors + " to " + event.ends : eventTimes(event));
    byId("ticket-meta").textContent = [event.price, event.venue.split(",")[0]].filter(Boolean).join(" \u00b7 ");
    var link = byId("ticket-link");
    if (event.link) link.setAttribute("href", event.link);
    else { link.removeAttribute("target"); link.setAttribute("href", page); }
    byId("next-event").hidden = false;
  }

  /* "Doors 7pm, pitches from 7:30pm, finishes 9:30pm", from whatever times the night has. */
  function eventTimes(event) {
    return ["Doors " + event.doors, event.pitches && "pitches from " + event.pitches, event.ends && "finishes " + event.ends].filter(Boolean).join(", ");
  }

  function renderLanding() {
    var modal = byId("welcome");
    var stepWho = byId("step-who");
    var form = byId("step-name");
    var nameInput = byId("visitor-name");
    var nameField = byId("name-field");
    var SKIPPED = { who: "me", name: "Gannon", skipped: true };
    var who = "";

    function show(visitor) {
      var hero = byId("hero-wordmark");
      hero.textContent = "";
      var mark = wordmark(visitor.name, "big");
      mark.className = "wordmark big fit";
      mark.style.setProperty("--n", String(visitor.name.length + 1)); // letters plus the question mark, so the tiles shrink to keep it on one line
      hero.appendChild(el("h1", { "aria-label": "Have you met " + visitor.name + "?" }, [mark]));
      fitName(mark);
      document.title = "Have you met " + visitor.name + "?";

      var actions = byId("landing-actions");
      actions.textContent = "";
      // The card they picked decides which button leads: "A friend" puts
      // pitching first, "Me" (or skipping) puts browsing first.
      var pitchingFriend = visitor.who === "friend" && !visitor.skipped;
      var browse = iconLink({ class: "btn" + (pitchingFriend ? " secondary" : ""), href: "pitches.html" }, "eye", "Browse the pitches");
      var pitch = iconLink({ class: "btn" + (pitchingFriend ? "" : " secondary"), href: "pitch-your-friend.html" + (pitchingFriend ? "?name=" + encodeURIComponent(visitor.name) : "") }, "megaphone", "Pitch your friend");
      actions.appendChild(pitchingFriend ? pitch : browse);
      actions.appendChild(pitchingFriend ? browse : pitch);

      byId("start-again").textContent = visitor.skipped
        ? "Change who is looking for love"
        : "Not looking for " + visitor.name + "? Start again";
    }

    /* Step 1 of the welcome pop-up: pick the "Me" or "A friend" card. */
    function ask() {
      form.reset();
      nameField.classList.remove("invalid");
      nameField.querySelector(".error").textContent = "";
      stepWho.hidden = false;
      form.hidden = true;
      if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
    }

    /* Step 2: the name, previewed in the big letters as they type. */
    function askName(choice) {
      who = choice;
      var friend = who === "friend";
      byId("name-kicker").textContent = "Step 2 of 2 \u00B7 " + (friend ? "A friend" : "You");
      byId("name-title").textContent = friend ? "Lovely. What\u2019s their name?" : "Lovely. What\u2019s your name?";
      byId("name-label").textContent = friend ? "Their first name" : "Your first name";
      stepWho.hidden = true;
      form.hidden = false;
      previewName();
      nameInput.focus();
    }

    function previewName() {
      var typed = nameInput.value.trim();
      var shown = typed || "Gannon";
      var preview = byId("name-preview");
      preview.textContent = "";
      var slots = Math.max(6, typed.length + 1);
      for (var i = 0; i < slots; i++) {
        var letter = typed.charAt(i);
        if (letter === " ") preview.appendChild(el("span", { class: "np-gap" }));
        else if (letter) preview.appendChild(el("span", { class: "np-tile np-tile-" + (i % 6), text: letter.toUpperCase() }));
        else preview.appendChild(el("span", { class: "np-empty" + (i === typed.length ? " np-next" : "") }));
      }
      preview.appendChild(el("span", { class: "np-mark", text: "?" }));
      byId("name-go-text").textContent = "Have you met " + shown.charAt(0).toUpperCase() + shown.slice(1) + "?";
    }

    function finish(visitor) {
      saveVisitor(visitor);
      show(visitor);
      if (modal.open) modal.close();
    }

    // The "In real life" band shows the next night as a ticket, if there is one.
    var next = upcomingEvents()[0];
    if (next && byId("next-event")) showTicket(next);

    var row = byId("polaroids");
    // The deck opens on the first card, with the second on its right and the last on its left,
    // so Agata goes second and Emma last to sit either side of Gannon.
    var deck = pitches.filter(function (p) { return !p.taken; });
    var right = deck.filter(function (p) { return p.id === "agata"; });
    var left = deck.filter(function (p) { return p.id === "emma"; });
    var middle = deck.filter(function (p) { return p.id !== "agata" && p.id !== "emma"; });
    deck = middle.slice(0, 1).concat(right, middle.slice(1), left);
    deck.forEach(function (pitch, index) { row.appendChild(polaroid(pitch, index)); });
    setUpDeck(row);

    stepWho.querySelectorAll("[data-who]").forEach(function (card) {
      card.addEventListener("click", function () { askName(card.getAttribute("data-who")); });
    });
    byId("welcome-back").addEventListener("click", function () { form.hidden = true; stepWho.hidden = false; });
    nameInput.addEventListener("input", function () {
      nameField.classList.remove("invalid");
      nameField.querySelector(".error").textContent = "";
      previewName();
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = nameInput.value.trim().replace(/\s+/g, " ");
      var nameProblem = "";
      if (!name) nameProblem = "Add a first name to carry on.";
      else if (!/^[\p{L}][\p{L}' -]*$/u.test(name)) nameProblem = "Use letters only, such as Sam or Mary-Jane.";
      nameField.classList.toggle("invalid", Boolean(nameProblem));
      nameField.querySelector(".error").textContent = nameProblem;
      if (nameProblem) return;
      finish({ who: who, name: name.charAt(0).toUpperCase() + name.slice(1) });
    });
    /* Skipping, or closing the pop-up with Escape, keeps the site's own name in the heading. */
    byId("skip").addEventListener("click", function () { finish(SKIPPED); });
    byId("skip-name").addEventListener("click", function () { finish(SKIPPED); });
    // A way out on phones too: the cross, or a tap on the dark area around the pop-up.
    byId("welcome-close").addEventListener("click", function () { finish(SKIPPED); });
    modal.addEventListener("click", function (event) {
      if (event.target !== modal) return;
      var box = modal.getBoundingClientRect();
      var outside = event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
      if (outside) finish(SKIPPED);
    });
    modal.addEventListener("cancel", function () { saveVisitor(SKIPPED); show(SKIPPED); });
    byId("welcome-logo").appendChild(wordmark("Gannon", "small"));
    byId("name-go").appendChild(icon("arrow"));
    byId("start-again").addEventListener("click", ask);

    var known = readVisitor();
    show(known || SKIPPED);
    if (!known) ask();
  }

  // ---------------------------------------------------------------
  // Top bar and footer, the same on every page
  // ---------------------------------------------------------------

  function renderChrome() {
    var current = document.body.getAttribute("data-nav") || "";
    var header = byId("site-header");
    if (header) {
      var nav = el("nav", { class: "nav", "aria-label": "Main" });
      [["Pitches", "pitches.html", "pitches"], ["Events", "events.html", "events"], ["Taken", "taken.html", "taken"]].forEach(function (item) {
        var link = el("a", { href: item[1], text: item[0] });
        if (item[2] === current) link.setAttribute("aria-current", "page");
        nav.appendChild(link);
      });
      nav.appendChild(iconLink({ class: "btn small-btn nav-cta", href: "pitch-your-friend.html" }, "megaphone", "Pitch your friend"));
      header.className = "topbar";
      var logo = el("a", { class: "logo", href: "index.html", "aria-label": "Have you met Gannon? Home" });
      logo.appendChild(wordmark("Gannon", "small"));
      header.appendChild(logo);
      header.appendChild(nav);
    }
    var footer = byId("site-footer");
    if (footer) {
      var links = el("div", { class: "footer-links" });
      [["Pitch your friend", "pitch-your-friend.html"], ["Events", "events.html"], ["How it works and house rules", "how-it-works.html"],
        ["Taken", "taken.html"], ["Privacy", "privacy.html"], ["Contact us", "contact.html"]].forEach(function (item) {
        links.appendChild(el("a", { href: item[1], text: item[0] }));
      });
      footer.className = "footer";
      footer.appendChild(el("div", {}, [
        el("strong", { text: "Have you met Gannon?" }),
        el("span", { class: "small", text: "Every pitch and date application is checked by a real person." })
      ]));
      footer.appendChild(links);
    }
  }

  // ---------------------------------------------------------------
  // Dropdown: a white custom list, used instead of the browser's own
  // ---------------------------------------------------------------

  function dropdown(host, options, onChange) {
    var labelId = host.getAttribute("data-labelled-by");
    var button = el("button", { type: "button", class: "dropdown-btn", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-labelledby": labelId });
    var list = el("ul", { class: "dropdown-list", role: "listbox", tabindex: "-1", "aria-labelledby": labelId, hidden: "" });
    var current = 0;
    var active = 0;

    function paint() {
      button.textContent = options[current].label;
      Array.prototype.forEach.call(list.children, function (item, index) {
        item.setAttribute("aria-selected", String(index === current));
        item.classList.toggle("active", index === active);
      });
    }
    function open() { active = current; list.hidden = false; button.setAttribute("aria-expanded", "true"); paint(); list.focus(); }
    function close(refocus) { list.hidden = true; button.setAttribute("aria-expanded", "false"); if (refocus) button.focus(); }
    function choose(index) { current = index; paint(); close(true); onChange(options[current].value); }

    options.forEach(function (option, index) {
      var item = el("li", { role: "option", text: option.label });
      item.addEventListener("mousedown", function (event) { event.preventDefault(); });
      item.addEventListener("click", function () { choose(index); });
      list.appendChild(item);
    });
    button.addEventListener("click", function () { if (list.hidden) open(); else close(false); });
    list.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown") { active = Math.min(active + 1, options.length - 1); paint(); event.preventDefault(); }
      if (event.key === "ArrowUp") { active = Math.max(active - 1, 0); paint(); event.preventDefault(); }
      if (event.key === "Enter" || event.key === " ") { choose(active); event.preventDefault(); }
      if (event.key === "Escape") close(true);
    });
    list.addEventListener("blur", function () { if (!list.hidden) close(false); });

    host.appendChild(button);
    host.appendChild(list);
    paint();
    return {
      reset: function () { current = 0; paint(); },
      set: function (value) {
        var index = options.findIndex(function (o) { return o.value === value; });
        if (index > -1 && index !== current) { current = index; paint(); onChange(options[current].value); }
      }
    };
  }

  // ---------------------------------------------------------------
  // Home
  // ---------------------------------------------------------------

  function mediaText(pitch) {
    if (pitch.mediaType === "video") return "▶ " + (pitch.length ? pitch.length + " video" : "Video");
    return pitch.slides ? plural(pitch.slides, "slide", "slides") : "Slides";
  }

  /* One row on the Pitches page: photo, who they are, a line from their friend, and a button. */
  function listCard(pitch, milesAway) {
    var where = pitch.town;
    if (typeof milesAway === "number") where += milesAway < 1 ? " (right here)" : " (" + plural(Math.round(milesAway), "mile", "miles") + ")";
    var href = withId("profile.html", pitch.id);
    var details = [
      el("h2", { class: "script" }, [el("a", { href: href, text: "Have you met " + pitch.name + ", " + ageOf(pitch) + "?" })]),
      el("p", { class: "meta", text: GENDER[pitch.gender] + " · " + where + " · " + lookingForText(pitch) })
    ];
    if (pitch.quote) details.push(el("p", { class: "list-quote", text: "“" + pitch.quote.replace(/\.$/, "") + "”" }));
    details.push(el("p", { class: "meta", text: "Pitched by " + pitch.pitcher + " · " + mediaText(pitch) + " · " + reviewCount(pitch) }));
    return el("article", { class: "list-card" }, [
      cover(pitch),
      el("div", { class: "list-details" }, details),
      iconLink({ class: "btn", href: href, "aria-label": "View " + pitch.name + "’s pitch" }, "eye", "View pitch")
    ]);
  }

  var DISTANCES = [5, 10, 25, 50, 100, 200, 0]; // miles; 0 means any distance

  /* Finds a place by name: an exact match first, then the start of a name. */
  function findPlace(text) {
    var places = window.PLACES || {};
    var wanted = text.trim().toLowerCase();
    if (!wanted) return null;
    var names = Object.keys(places);
    var name = names.find(function (n) { return n.toLowerCase() === wanted; }) ||
      names.find(function (n) { return n.toLowerCase().indexOf(wanted) === 0; });
    return name ? { name: name, at: places[name] } : null;
  }

  /* Miles between two [latitude, longitude] points, as the crow flies. */
  function milesBetween(a, b) {
    var rad = Math.PI / 180;
    var dLat = (b[0] - a[0]) * rad;
    var dLon = (b[1] - a[1]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  /* On phones the filters fold away behind a "Filters" button, so the pitches come first. */
  function setUpFilterToggle() {
    var toggle = byId("filter-toggle");
    if (!toggle) return;
    var aside = toggle.closest(".browse-filters");
    toggle.addEventListener("click", function () {
      var open = !aside.classList.contains("open");
      aside.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.lastChild.textContent = open ? "Hide filters" : "Filters";
    });
  }

  /* Takes turns between women, men and anyone else, so the list never runs to several of
     one in a row. Each group keeps its own order, so the newest still come first. */
  function mixGenders(items) {
    var groups = {};
    var order = [];
    items.forEach(function (item) {
      var key = item.pitch.gender || "other";
      if (!groups[key]) { groups[key] = []; order.push(key); }
      groups[key].push(item);
    });
    // Women first, then men, then anyone else, whatever order the first pitches came in.
    order = ["woman", "man"].filter(function (key) { return groups[key]; }).concat(order.filter(function (key) { return key !== "woman" && key !== "man"; }));
    var mixed = [];
    for (var round = 0; mixed.length < items.length; round++) {
      order.forEach(function (key) { if (groups[key][round]) mixed.push(groups[key][round]); });
    }
    return mixed;
  }

  /* The default order: Gannon always first, then the newest pitches, taking turns between
     women and men. Gannon is a man, so the next one is a woman. */
  var ALWAYS_FIRST = "gannon";
  function newestMixed(items) {
    var first = items.filter(function (item) { return item.pitch.id === ALWAYS_FIRST; });
    return first.concat(mixGenders(items.filter(function (item) { return item.pitch.id !== ALWAYS_FIRST; })));
  }

  function renderHome() {
    var single = pitches.filter(function (p) { return !p.taken; });
    var list = byId("pitch-list");
    var count = byId("result-count");
    var empty = byId("no-results");
    var more = byId("see-more");
    var ageFrom = byId("age-from");
    var ageTo = byId("age-to");
    var near = byId("near");
    var within = byId("within");
    var withinLabel = byId("within-label");
    var unknown = byId("near-unknown");
    var sortBy = "newest";
    var showing = PAGE_SIZE;
    var place = null;       // where the visitor is searching from
    var nearProblem = "";   // shown when we cannot find it
    var lookupTimer = null;
    var lookupNumber = 0;

    function picked(name) { var box = document.querySelector('input[name="' + name + '"]:checked'); return box ? box.value : ""; }

    function draw() {
      var from = Number(ageFrom.value) || 0;
      var to = Number(ageTo.value) || 200;
      var limit = DISTANCES[Number(within.value)];
      var places = window.PLACES || {};
      var gender = picked("gender");
      var looking = picked("looking");

      withinLabel.textContent = limit ? "Within " + limit + " miles" : "Any distance";
      unknown.hidden = !nearProblem;
      unknown.textContent = nearProblem;

      var found = [];
      single.forEach(function (pitch, index) {
        if (ageOf(pitch) < from || ageOf(pitch) > to) return;
        if (gender && pitch.gender !== gender) return;
        if (looking && pitch.lookingFor.indexOf(looking) === -1 && pitch.lookingFor.indexOf("everyone") === -1) return;
        var miles = place && places[pitch.town] ? milesBetween(place.at, places[pitch.town]) : null;
        // A town we cannot place stays in the list, at the end, rather than vanishing.
        if (place && limit && miles !== null && miles > limit) return;
        found.push({ pitch: pitch, miles: miles, order: index });
      });

      var byDistance = sortBy === "nearest" && place;
      found.sort(function (a, b) {
        if (byDistance) return (a.miles === null ? 1e9 : a.miles) - (b.miles === null ? 1e9 : b.miles);
        if (sortBy === "youngest") return ageOf(a.pitch) - ageOf(b.pitch);
        if (sortBy === "oldest") return ageOf(b.pitch) - ageOf(a.pitch);
        return b.order - a.order; // pitches.js lists the oldest first
      });

      if (sortBy === "newest") found = newestMixed(found);
      var shown = found.slice(0, showing);
      list.textContent = "";
      shown.forEach(function (item) { list.appendChild(listCard(item.pitch, item.miles === null ? undefined : item.miles)); });
      var summary = "Showing " + shown.length + " of " + plural(found.length, "pitch", "pitches");
      if (byDistance) summary += ", nearest to " + place.name + " first";
      else if (sortBy === "nearest") summary += ". Add a postcode to sort by distance";
      count.textContent = summary;
      empty.hidden = found.length > 0;
      more.hidden = found.length <= showing;
    }

    function filtered() { showing = PAGE_SIZE; draw(); }

    /* Works out where "Near" is. A postcode is looked up with postcodes.io.
       Only the first half is ever sent, so nobody's exact address leaves the page. */
    function lookUpNear() {
      var typed = near.value.trim();
      var mine = ++lookupNumber;
      var postcode = typed.toUpperCase().replace(/\s+/g, "").match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})?$/);
      place = null;
      nearProblem = "";
      if (!typed) { filtered(); return; }
      if (!postcode) {
        place = findPlace(typed);
        if (!place) nearProblem = "Type a postcode, such as B18 or B18 6NF. The first half is enough.";
        else sortControl.set("nearest");
        filtered();
        return;
      }
      fetch("https://api.postcodes.io/outcodes/" + encodeURIComponent(postcode[1]))
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
          if (mine !== lookupNumber) return; // they have typed something newer
          if (data && data.result && typeof data.result.latitude === "number") {
            place = { name: postcode[1], at: [data.result.latitude, data.result.longitude] };
            sortControl.set("nearest");
          } else {
            nearProblem = "We could not find the postcode “" + typed + "”. Check it and try again.";
          }
          filtered();
        })
        .catch(function () {
          if (mine !== lookupNumber) return;
          nearProblem = "We could not look up that postcode just now. Check your connection and try again.";
          filtered();
        });
    }

    var SORTS = [{ value: "newest", label: "Newest" }, { value: "nearest", label: "Nearest" }, { value: "youngest", label: "Youngest" }, { value: "oldest", label: "Oldest" }];
    var sortControl = dropdown(byId("sort"), SORTS, function (value) { sortBy = value; filtered(); });

    document.querySelectorAll('.browse-filters input[type="radio"]').forEach(function (radio) { radio.addEventListener("change", filtered); });
    [ageFrom, ageTo, within].forEach(function (input) { input.addEventListener("input", filtered); });
    near.addEventListener("input", function () {
      window.clearTimeout(lookupTimer);
      lookupTimer = window.setTimeout(lookUpNear, 400);
    });
    more.addEventListener("click", function () { showing += PAGE_SIZE; draw(); });
    document.querySelectorAll("[data-clear-filters]").forEach(function (button) {
      button.addEventListener("click", function () {
        ageFrom.value = "";
        ageTo.value = "";
        near.value = "";
        place = null;
        nearProblem = "";
        lookupNumber++;
        within.value = "3";
        document.querySelectorAll('.browse-filters input[value=""]').forEach(function (radio) { radio.checked = true; });
        sortBy = "newest";
        sortControl.reset();
        filtered();
      });
    });
    draw();
  }

  // ---------------------------------------------------------------
  // Profile
  // ---------------------------------------------------------------

  var THUMBS = 5;

  /* The big dark viewer, with Prev and Next on the slide and a strip of thumbnails beside it. */
  function slideViewer(pitch) {
    var current = 1;
    var counter = el("span", { class: "viewer-count", "aria-live": "polite" });
    var image = el("img", { class: "viewer-img", src: slideSrc(pitch, 1), alt: "" });
    var prev = el("button", { type: "button", class: "viewer-btn", "aria-label": "Previous slide" }, [icon("prev"), document.createTextNode("Prev")]);
    var nextButton = el("button", { type: "button", class: "viewer-btn", "aria-label": "Next slide" }, [document.createTextNode("Next"), icon("next")]);
    var strip = el("div", { class: "viewer-thumbs" });

    function go(slide) { current = Math.min(pitch.slides, Math.max(1, slide)); paint(); }

    function paintThumbs() {
      strip.textContent = "";
      var first = Math.max(1, Math.min(current - 2, pitch.slides - THUMBS + 1));
      for (var n = first; n < first + THUMBS && n <= pitch.slides; n++) {
        (function (slide) {
          var thumb = el("button", { type: "button", class: "viewer-thumb" + (slide === current ? " current" : ""), "aria-label": "Show slide " + slide }, [
            el("img", { src: slideSrc(pitch, slide, true), alt: "", loading: "lazy" })
          ]);
          if (slide === current) thumb.setAttribute("aria-current", "true");
          thumb.addEventListener("click", function () { go(slide); });
          strip.appendChild(thumb);
        })(n);
      }
      var hidden = pitch.slides - Math.min(THUMBS, pitch.slides);
      if (hidden > 0) strip.appendChild(el("span", { class: "small viewer-more", text: "+" + hidden + " more" }));
    }

    function paint() {
      image.src = slideSrc(pitch, current);
      image.alt = "Slide " + current + " of the pitch for " + pitch.name;
      counter.textContent = "Slide " + current + " of " + pitch.slides;
      prev.disabled = current === 1;
      nextButton.disabled = current === pitch.slides;
      paintThumbs();
      if (current < pitch.slides) new Image().src = slideSrc(pitch, current + 1);
    }
    prev.addEventListener("click", function () { go(current - 1); });
    nextButton.addEventListener("click", function () { go(current + 1); });

    // Full screen: the slides fill the whole screen, mostly for phones where the stage is small.
    var expand = el("button", { type: "button", class: "viewer-full-btn", "aria-label": "Show the slides full screen" }, [icon("expand"), el("span", { text: "Full screen" })]);
    var full = null;
    function openFull() {
      full = fullScreenSlides(pitch, current, function (slide) { go(slide); }, function () { full = null; expand.focus(); });
    }
    expand.addEventListener("click", openFull);
    image.addEventListener("click", openFull);
    image.style.cursor = "zoom-in";
    var innerPaint = paint;
    paint = function () { innerPaint(); if (full) full.show(current); };

    paint();
    return [
      el("div", { class: "viewer-stage" }, [image, expand, el("div", { class: "viewer-nav" }, [prev, nextButton, counter])]),
      strip
    ];
  }

  /* The slides over the whole screen, with a close button, arrows, swipes and the keyboard.
     Where the browser allows it (Android, desktop), it also goes properly full screen and
     turns to landscape. iPhones do not allow that for pages, so they get a hint to turn the phone. */
  function fullScreenSlides(pitch, start, onChange, onClose) {
    var current = start;
    var image = el("img", { class: "slide-full-img", alt: "" });
    var counter = el("span", { class: "slide-full-count", "aria-live": "polite" });
    var close = el("button", { type: "button", class: "slide-full-close", "aria-label": "Close full screen" }, [icon("close")]);
    var prev = el("button", { type: "button", class: "slide-full-arrow prev", "aria-label": "Previous slide" }, [icon("prev")]);
    var next = el("button", { type: "button", class: "slide-full-arrow next", "aria-label": "Next slide" }, [icon("next")]);
    var hint = el("p", { class: "slide-full-hint", text: "Turn your phone sideways for a bigger view" });
    var layer = el("div", { class: "slide-full", role: "dialog", "aria-modal": "true", "aria-label": "Slides for " + pitch.name + ", full screen" },
      [image, close, prev, next, el("div", { class: "slide-full-bar" }, [counter]), hint]);
    var opener = document.activeElement;

    function show(slide) {
      current = Math.min(pitch.slides, Math.max(1, slide));
      image.src = slideSrc(pitch, current);
      image.alt = "Slide " + current + " of the pitch for " + pitch.name;
      counter.textContent = current + " of " + pitch.slides;
      prev.disabled = current === 1;
      next.disabled = current === pitch.slides;
      if (current < pitch.slides) new Image().src = slideSrc(pitch, current + 1);
    }
    function go(slide) { show(slide); onChange(current); }

    function shut() {
      document.removeEventListener("keydown", keys);
      document.documentElement.classList.remove("slide-full-open");
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      layer.remove();
      onClose();
      if (opener && opener.focus) opener.focus();
    }
    function keys(event) {
      if (event.key === "Escape") shut();
      else if (event.key === "ArrowLeft") go(current - 1);
      else if (event.key === "ArrowRight") go(current + 1);
      else if (event.key === "Tab") {
        // Keep the keyboard inside the full-screen view.
        var stops = Array.prototype.filter.call(layer.querySelectorAll("button"), function (b) { return !b.disabled; });
        var at = stops.indexOf(document.activeElement);
        event.preventDefault();
        stops[(at + (event.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
      }
    }

    close.addEventListener("click", shut);
    prev.addEventListener("click", function () { go(current - 1); });
    next.addEventListener("click", function () { go(current + 1); });
    // Leaving full screen with the browser's own control closes the view too.
    document.addEventListener("fullscreenchange", function left() {
      if (!document.fullscreenElement) { document.removeEventListener("fullscreenchange", left); if (layer.isConnected) shut(); }
    });

    var startX = null;
    layer.addEventListener("touchstart", function (event) { startX = event.touches.length === 1 ? event.touches[0].clientX : null; }, { passive: true });
    layer.addEventListener("touchend", function (event) {
      if (startX === null) return;
      var moved = event.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(moved) > 40) go(current + (moved < 0 ? 1 : -1));
    });

    show(start);
    document.body.appendChild(layer);
    document.documentElement.classList.add("slide-full-open");
    document.addEventListener("keydown", keys);
    close.focus();
    if (layer.requestFullscreen) {
      layer.requestFullscreen().then(function () {
        if (screen.orientation && screen.orientation.lock) return screen.orientation.lock("landscape");
      }).catch(function () { /* not allowed here: the layer still fills the window */ });
    }
    return { show: show };
  }

  var TILTS = [-2, 1.5, -1, 2, -1.5, 1];

  /* A review with a picture is a Polaroid; one without is a grey note with a pin. */
  function reviewCard(review, pitch, index) {
    var words = [
      el("blockquote", { class: "script", text: "\u201C" + review.text + "\u201D" }),
      el("figcaption", { text: review.name + " \u00B7 " + review.how })
    ];
    var card = review.photo
      ? el("figure", { class: "polaroid" }, [el("img", { class: review.photoShape === "wide" ? "wide" : "", src: review.photo, alt: review.name + "'s picture with " + pitch.name, loading: "lazy" })].concat(words))
      : el("figure", { class: "note" }, [el("span", { class: "pin", "aria-hidden": "true" })].concat(words));
    card.style.setProperty("--tilt", TILTS[index % TILTS.length] + "deg");
    return card;
  }

  /* Deals the reviews into three columns, each into whichever column is shortest so far.
     A Polaroid counts as three notes tall. */
  function pinboard(host, pitch) {
    var columns = [0, 1, 2].map(function () { return el("div", { class: "pinboard-col" }); });
    var heights = [0, 0, 0];
    pitch.reviews.forEach(function (review, index) {
      var shortest = heights.indexOf(Math.min.apply(null, heights));
      columns[shortest].appendChild(reviewCard(review, pitch, index));
      heights[shortest] += review.photo ? 3 : 1;
    });
    columns.forEach(function (column) { if (column.children.length) host.appendChild(column); });
  }

  /* The button bar sticks to the top of the screen; once it is stuck it gets a shadow so it stands off what scrolls under it. */
  function stickyShadow(bar) {
    if (!bar || !window.IntersectionObserver) return;
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("is-stuck", entries[0].intersectionRatio < 1 && entries[0].boundingClientRect.top <= 0);
    }, { rootMargin: "-1px 0px 0px 0px", threshold: [1] }).observe(bar);
  }

  /* "Have you met" with the name in a black block, as on the posters. */
  function profileTitle(pitch, title) {
    title = title || byId("title");
    title.textContent = "Have you met ";
    title.appendChild(el("span", { class: "name-block", text: pitch.name }));
    title.appendChild(document.createTextNode("?"));
  }

  function renderProfile() {
    var pitch = findPitch();
    fillNames(pitch);
    document.title = "Have you met " + pitch.name + "?";
    profileTitle(pitch);

    var media = byId("media");
    if (pitch.slides) {
      slideViewer(pitch).forEach(function (part) { media.appendChild(part); });
    } else {
      // No slides yet: show where the pitch video or slides will go.
      media.classList.add("no-thumbs");
      media.appendChild(el("div", { class: "viewer-stage viewer-empty", text: pitch.mediaType === "slides" ? "\u25B6  Pitch slides" : "\u25B6  Video of the pitch" }));
    }

    byId("meta").textContent = [ageOf(pitch), GENDER[pitch.gender], pitch.town, lookingForText(pitch), plural(pitch.reviews.length, "friend review", "friend reviews")].join(" \u00B7 ");
    // Always they and their, never he or she.
    byId("why-title").textContent = "Why " + pitch.pitcher + " thinks they\u2019re a catch";
    byId("reviews-title").textContent = "What their friends say";

    addIcons();
    shareLink(byId("share-link"), "Have you met " + pitch.name + "?");
    if (pitch.taken) byId("share-link").hidden = true;

    writeUp(byId("why"), pitch.why);

    // The photos go in a row of three under the write-up.
    var photos = byId("photos");
    (pitch.photos.length ? pitch.photos : [null, null, null]).forEach(function (src) {
      photos.appendChild(src ? el("img", { src: sized(src, 800, 1000), alt: "Photo of " + pitch.name, loading: "lazy" }) : el("div", { class: "placeholder", text: "Photo" }));
    });
    stickyShadow(document.querySelector(".profile-bar"));

    var reviews = byId("reviews");
    if (!pitch.reviews.length) {
      reviews.appendChild(el("p", { class: "meta", text: pitch.taken ? "No reviews." : "No reviews yet. Know " + pitch.name + "? Be the first." }));
    }
    pinboard(reviews, pitch);

    if (pitch.taken) {
      byId("taken-banner").hidden = false;
      byId("single-actions").hidden = true;
      byId("is-this-you").textContent = "Is this you? Put your profile back, or remove it";
      var back = document.querySelector(".back");
      back.textContent = "Taken";
      back.setAttribute("href", "taken.html");
    }
  }

  // ---------------------------------------------------------------
  // Taken, events
  // ---------------------------------------------------------------

  function renderTaken() {
    var list = byId("taken-list");
    var taken = pitches.filter(function (p) { return p.taken; });
    byId("no-taken").hidden = taken.length > 0;
    taken.forEach(function (pitch) {
      list.appendChild(el("article", { class: "card" }, [
        cover(pitch),
        el("h2", {}, [document.createTextNode(pitch.name + ", " + ageOf(pitch) + " "), el("span", { class: "tag dark", text: "Taken" })]),
        el("p", { class: "meta", text: "Pitched by " + pitch.pitcher }),
        iconLink({ class: "btn secondary block", href: withId("profile.html", pitch.id) }, "eye", "See their pitch")
      ]));
    });
  }

  /* The Events page: one row per night, with the date as big type on the left. */
  function renderEvents() {
    var list = byId("event-list");
    var coming = upcomingEvents();
    coming.forEach(function (event) {
      var date = parseDate(event.date);
      var page = withId("event.html", event.id);
      var tickets = event.link
        ? el("a", { class: "btn secondary btn-sm", href: event.link, target: "_blank", rel: "noopener", text: "Tickets" })
        : el("a", { class: "btn secondary btn-sm", href: page, text: "Details" });
      list.appendChild(el("li", { class: "event-row" }, [
        el("p", { class: "event-when" }, [
          el("span", { class: "event-day" }, [document.createTextNode(String(date.getDate())), el("sup", { text: ordinal(date.getDate()) })]),
          el("span", { class: "event-month", text: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase() }),
          el("span", { class: "event-weekday", text: date.toLocaleDateString("en-GB", { weekday: "long" }) })
        ]),
        el("div", { class: "event-what" }, [
          el("h3", {}, [el("a", { href: page, text: event.name })]),
          el("p", { text: [event.place || event.venue.split(",")[0], "Doors " + event.doors, event.pitches && "pitches " + event.pitches].filter(Boolean).join(" \u00b7 ") })
        ]),
        event.price ? el("p", { class: "event-price", text: event.price }) : null,
        tickets
      ]));
    });
    byId("no-events").hidden = coming.length > 0;
  }

  function ordinal(day) {
    if (day % 100 >= 11 && day % 100 <= 13) return "th";
    return { 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th";
  }

  function renderEvent() {
    var event = findEvent(params.get("id")) || events[0];
    if (!event) return;
    document.title = event.name;
    byId("event-name").textContent = event.name;
    var about = byId("event-about");
    [].concat(event.about).forEach(function (text) { about.appendChild(el("p", { text: text })); });
    if (event.pitcherInfo && event.pitcherInfo.length) {
      var info = byId("event-pitcher-info");
      event.pitcherInfo.forEach(function (text) { info.appendChild(el("li", { text: text })); });
      byId("event-pitchers").hidden = false;
    }
    if (event.photo) {
      var photo = el("img", { class: "media-img event-photo", src: event.photo, alt: event.photoAlt || "" });
      if (event.photoPosition) photo.style.objectPosition = event.photoPosition;
      byId("event-photo").replaceWith(photo);
    }
    byId("event-date").textContent = formatDate(event.date);
    byId("event-times").textContent = eventTimes(event);
    byId("event-venue").textContent = event.venue;
    byId("event-tags").textContent = event.tags.join(" · ");
    byId("event-organiser").textContent = "Run by " + event.organiser;
    if (event.contact) byId("event-contact").setAttribute("href", "mailto:" + event.contact);

    // Tickets, to pitch or to watch, are booked on the organiser's own website.
    var tickets = byId("event-tickets");
    if (event.link) tickets.setAttribute("href", event.link);
    var past = parseDate(event.date) < startOfToday();
    byId("event-past").hidden = !past;
    tickets.hidden = past || !event.link;
    shareLink(byId("event-share"), event.name);
  }

  // ---------------------------------------------------------------
  // Thanks: one page, several wordings
  // ---------------------------------------------------------------

  function renderThanks() {
    var name = params.get("name") || "them";
    var copy = {
      apply: { title: "Sent. Good luck!", body: "We read every application first, then pass it on. If they like your date idea, they will get in touch by email.", emails: "applying" },
      pitch: { title: "Pitch sent", body: "Next we email your friend for a quick selfie, so we can check the photos are really them. Then a real person checks the pitch. We will email you when it is live.", emails: "pitching" },
      review: { title: "Thanks, your review is in", body: name + " decides whether it goes on the profile. We will email you either way.", emails: "reviewing" },
      event: { title: "Event sent", body: "A real person will check it, usually within two days. Then we email you the link to your event page and a link to send to your presenters.", button: ["See all events", "events.html", "calendar"], emails: "events" },
      contact: { title: "Message sent", body: "A real person will get back to you, usually within two days." },
      change: { title: "Request sent", body: "We will check your selfie, make the change within two days and email you when it is done.", emails: "changing" },
      selfie: { title: "Selfie sent. Thank you!", body: "We will check it against your photos, delete it, and put your profile live. Your friend gets the link to share.", emails: "pitching" }
    };
    if (params.get("type") === "pitch" || params.get("type") === "apply") { renderSent(params.get("type")); return; }
    var chosen = copy[params.get("type")] || copy.apply;
    byId("title").textContent = chosen.title;
    byId("body").textContent = chosen.body;
    if (chosen.button) {
      byId("next").textContent = chosen.button[0];
      byId("next").setAttribute("data-icon", chosen.button[2]); // drawn by addIcons() once the page is set up
      byId("next").setAttribute("href", chosen.button[1]);
    }
    var link = byId("emails-link");
    if (chosen.emails) link.setAttribute("href", "emails.html#" + chosen.emails);
    else link.hidden = true;
  }

  /* The Sent page after a pitch: what happens next, in order, with the friend's name in it. */
  /* The Sent page after a pitch or a date application: what happens next, in order, with names in it. */
  function renderSent(type) {
    var name = (params.get("name") || "").trim();
    var id = params.get("id");
    // No pronouns: the name, or a plain description when there is no name.
    var who = name || (type === "apply" ? "They" : "Your friend");
    var friend = name || "your friend";
    var person = name || "the person you applied to";
    var copy = {
      pitch: {
        title: (name ? name + "\u2019s" : "Your friend\u2019s") + " pitch is in.",
        lead: "You\u2019ve done the hard bit. Real people check every pitch, so it can take a little while. We\u2019ll email you when it\u2019s live.",
        steps: [["Pitch sent", "Just now"], ["A real person reads it", "Not a robot. Someone with a cup of tea."],
          [who + " says yes", "We email " + friend + " your pitch to approve, and ask for a quick selfie to check the photos match."],
          ["It goes live", "You get the link. Share it with " + (name ? name + "\u2019s" : "your friend\u2019s") + " other friends to collect reviews and photos."]],
        actions: [["Watch more pitches", "pitches.html", "eye"], ["Pitch someone else", "pitch-your-friend.html", "megaphone"]]
      },
      apply: {
        title: "Your application is in.",
        lead: "Fingers crossed. Real people read every application first, so it can take a little while.",
        steps: [["Application sent", "Just now"], ["A real person reads it", "Not a robot. Someone with a cup of tea."],
          ["We pass it to " + person, "If it checks out, we send it straight on. Your email stays private until " + person + " replies."],
          [who + " gets in touch", "If " + person + " likes your date idea, you get an email. If not, no news is the polite kind."]],
        actions: [["Watch more pitches", "pitches.html", "eye"], id ? ["Back to " + (name ? name + "\u2019s" : "their") + " pitch", withId("profile.html", id), "prev"] : null]
      }
    }[type];
    byId("thanks-generic").hidden = true;
    byId("sent").hidden = false;
    byId("sent-title").textContent = copy.title;
    byId("sent-lead").textContent = copy.lead;
    copy.steps.forEach(function (step, index) {
      byId("sent-steps").appendChild(el("li", { class: index === 0 ? "done" : index === 1 ? "current" : "" }, [el("strong", { text: step[0] }), el("span", { text: step[1] })]));
    });
    copy.actions.forEach(function (action, index) {
      if (action) byId("sent-actions").appendChild(el("a", { class: "btn" + (index ? " secondary" : ""), href: action[1], "data-icon": action[2], text: action[0] }));
    });
    document.title = (type === "apply" ? "Application sent" : "Pitch sent") + " | Have you met Gannon?";
  }

  // ---------------------------------------------------------------
  // Forms: simple checks, then sent to the owner's Google Apps Script
  // (apps-script/Code.gs), then on to the thanks page.
  // ---------------------------------------------------------------

  /* The web app address from Deploy > Manage deployments in Apps Script.
     Left empty, forms skip sending and go straight to the thanks page. */
  var FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbx832KqZaneoYzKWhbMlJ7XEV6Du8-lDXE60ZWCLNAr7GqgFCfxxu1dIjAqbOnZ9_-xtQ/exec";
  var PHOTO_MAX_SIDE = 1600;
  var MAX_PHOTOS = 3; // per box, as the forms say; well under the 12 files the Apps Script takes
  // Slides and videos go straight to Drive in parts (uploadToDrive), so they skip the
  // 50 MB limit on posts to Apps Script. Code.gs has the same limit.
  var MAX_UPLOAD_MB = 500;
  var CHUNK_BYTES = 8 * 1024 * 1024; // Drive wants parts in steps of 256 KB
  var RECEIPT_FIELDS = ["email", "your-email", "reviewer-email", "contact-email", "org-email"];

  /* The words the person saw next to a box, so the email reads like the form. */
  function labelFor(input) {
    var label = input.id && document.querySelector('label[for="' + input.id + '"]');
    var group = input.closest("fieldset, section, .field");
    var heading = group && group.querySelector("legend, h2, label");
    var text = (label || heading || input).textContent || input.name;
    return text.replace(/\s+/g, " ").trim();
  }

  function collectFields(form) {
    var fields = [];
    var seen = {};
    form.querySelectorAll("input[name], textarea[name]").forEach(function (input) {
      // Skip only questions that do not apply (a hidden .field). The whole form is hidden while
      // the preview shows, and steps hide each other, so a wider check would drop every answer.
      if (input.type === "file" || input.name === SPAM_TRAP || seen[input.name] || input.closest(".field[hidden]")) return;
      var value;
      if (input.type === "checkbox" || input.type === "radio") {
        seen[input.name] = true;
        value = Array.prototype.filter.call(form.querySelectorAll('input[name="' + input.name + '"]'), function (box) { return box.checked; })
          .map(function (box) { return box.closest("label").textContent.trim(); }).join(", ");
        fields.push({ label: input.closest("fieldset") ? labelFor(input) : "Ticked", value: value || "Not ticked" });
        return;
      }
      if (input.value.trim()) fields.push({ label: labelFor(input), value: input.value.trim() });
    });
    var pitch = knownPitch();
    if (pitch) fields.unshift({ label: "Profile", value: pitch.name + " (" + new URL("profile.html?id=" + pitch.id, window.location.href).href + ")" });
    else if (params.get("id") || params.get("name")) fields.unshift({ label: "Profile (not on the site yet)", value: [params.get("name"), params.get("id")].filter(Boolean).join(", ") });
    var event = findEvent(params.get("event"));
    if (event) fields.unshift({ label: "Event", value: event.name });
    return fields;
  }

  /* Shrinks a photo before sending. Redrawing it also strips hidden details such as where it was taken. */
  function shrinkPhoto(file) {
    return createImageBitmap(file).catch(function () {
      var error = new Error("unreadable-photo");
      error.photo = file.name;
      throw error;
    }).then(function (image) {
      var scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(image.width, image.height));
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.85);
    }).then(function (url) {
      return { name: file.name.replace(/\.[^.]+$/, "") + ".jpg", mimeType: "image/jpeg", data: url.split(",")[1] };
    });
  }

  function readWhole(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve({ name: file.name, mimeType: file.type || "application/octet-stream", data: String(reader.result).split(",")[1] });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function collectFiles(form) {
    var jobs = [];
    form.querySelectorAll("input[type=file]").forEach(function (input) {
      // Photos are shrunk first. Slides or a video are already in Drive, so only their Drive id is sent.
      var isPhotoBox = /^image\//.test(input.accept);
      Array.prototype.forEach.call(input.files, function (file) {
        if (!isPhotoBox && input.upload && input.upload.file === file) {
          jobs.push(input.upload.promise.then(function (driveId) {
            return { field: input.name, name: file.name, mimeType: file.type || "application/octet-stream", driveId: driveId };
          }));
          return;
        }
        jobs.push((isPhotoBox ? shrinkPhoto(file) : readWhole(file)).then(function (photo) { photo.field = input.name; return photo; }));
      });
    });
    return Promise.all(jobs);
  }

  /* Opens a Drive upload through Apps Script, then sends the file to it in parts.
     Resolves with the file's Drive id. */
  function uploadToDrive(file, onProgress) {
    return postToForms({ action: "upload", name: file.name, mimeType: file.type || "application/octet-stream", size: file.size, origin: window.location.origin })
      .then(function (result) {
        if (!result.ok) throw new Error(result.error || "not-started");
        return sendChunk(result.url, file, 0, onProgress, 0);
      });
  }

  function sendChunk(url, file, start, onProgress, tries) {
    var end = Math.min(file.size, start + CHUNK_BYTES);
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      xhr.setRequestHeader("Content-Range", "bytes " + start + "-" + (end - 1) + "/" + file.size);
      xhr.upload.onprogress = function (event) { onProgress(start + event.loaded, file.size); };
      xhr.onload = function () {
        if (xhr.status === 200 || xhr.status === 201) {
          try { resolve({ id: JSON.parse(xhr.responseText).id }); } catch (error) { reject(error); }
        } else if (xhr.status === 308) {
          resolve({ id: null });
        } else {
          reject(new Error("upload-" + xhr.status));
        }
      };
      xhr.onerror = function () { reject(new Error("upload-network")); };
      xhr.send(file.slice(start, end));
    }).then(function (result) {
      onProgress(end, file.size);
      return result.id || sendChunk(url, file, end, onProgress, 0);
    }, function (error) {
      // A dropped connection on a phone is common, so each part gets a few more goes.
      if (tries >= 3) throw error;
      return new Promise(function (wait) { window.setTimeout(wait, 2000 * (tries + 1)); })
        .then(function () { return sendChunk(url, file, start, onProgress, tries + 1); });
    });
  }

  /* Answers by box name. A group of tick boxes gives a list of the ticked values. */
  function formValues(form) {
    var values = {};
    form.querySelectorAll("input[name], textarea[name]").forEach(function (input) {
      if (input.type === "file" || input.name === SPAM_TRAP) return;
      if (input.type === "checkbox" && form.querySelectorAll('input[name="' + input.name + '"]').length > 1) {
        values[input.name] = values[input.name] || [];
        if (input.checked) values[input.name].push(input.value);
      } else if (input.type === "radio" || input.type === "checkbox") {
        if (input.checked) values[input.name] = input.value;
      } else {
        values[input.name] = input.value.trim();
      }
    });
    return values;
  }

  function replyAddress(form) {
    for (var i = 0; i < RECEIPT_FIELDS.length; i++) {
      var input = form.querySelector('input[name="' + RECEIPT_FIELDS[i] + '"]');
      if (input && input.value.trim()) return input.value.trim();
    }
    return "";
  }

  /* Where the photos go in Drive: one folder per pitched person ("Gannon, 42, Birmingham"),
     with a plainly named folder inside for each form ("Amelia wants to date Gannon"). */
  function driveNames(form) {
    var value = function (name) { var input = form.elements[name]; return input && input.value ? input.value.trim() : ""; };
    var pitch = knownPitch();
    var person = pitch ? pitch.name + ", " + ageOf(pitch) + ", " + pitch.town : (params.get("name") || "");
    var who = pitch ? pitch.name : (params.get("name") || params.get("id") || "someone");
    switch (form.getAttribute("data-thanks")) {
      case "apply": return { folder: person, title: value("name") + " wants to date " + who };
      case "review": return { folder: person, title: value("reviewer-name") + " reviewed " + who };
      case "change": return { folder: person, title: who + " asked for a change" };
      case "selfie": return { folder: person, title: "Selfie from " + who };
      case "pitch":
        var born = Number(value("friend-born"));
        var age = born ? new Date().getFullYear() - born : "";
        return { folder: [value("friend-name"), age, value("friend-town")].filter(Boolean).join(", "), title: value("your-name") + " pitched " + value("friend-name") };
      case "event": return { folder: "Events", title: value("event-name") };
      default: return { folder: "Messages", title: "Message from " + value("contact-name") };
    }
  }

  function goToThanks(form) {
    var next = "thanks.html?type=" + encodeURIComponent(form.getAttribute("data-thanks"));
    var pitch = knownPitch();
    if (pitch) {
      next += "&name=" + encodeURIComponent(pitch.name) + "&id=" + encodeURIComponent(pitch.id) + "&gender=" + encodeURIComponent(pitch.gender);
    }
    // A pitch names the friend on the Sent page, so it can say "Gannon's pitch is in".
    var friend = form.elements["friend-name"];
    var gender = form.querySelector('input[name="gender"]:checked');
    if (friend && friend.value.trim()) next += "&name=" + encodeURIComponent(friend.value.trim().slice(0, 40));
    if (gender) next += "&gender=" + encodeURIComponent(gender.value);
    window.location.href = next;
  }

  // ---------------------------------------------------------------
  // Tile loader: every loading state on the site (design file loading-animation.html).
  // The word is spelt in the wordmark's tiles. With real progress (an upload, a video
  // coming in parts) the tiles light up left to right as it goes and a bar shows MB and
  // per cent. Without it (sending a form, opening a pitch) every tile is lit and bounces,
  // with no bar or per cent, so nothing pretends to know how far it has got.
  // ---------------------------------------------------------------

  var TILE_COLOURS = [["--g-teal", "--g-white"], ["--g-yellow", "--g-blue"], ["--g-teal", "--g-white"], ["--g-orange", "--g-white"],
    ["--g-teal", "--g-white"], ["--g-yellow", "--g-blue"], ["--g-blue", "--g-white"]];
  var TILE_TILT = [-6, 4, -3, 5, -4, 3, -5];
  var LOADER_LINES = {
    pitch: ["Introducing your friend\u2026", "Checking for hats\u2026", "Admiring your slide transitions\u2026", "Counting the compliments\u2026",
      "Making sure their mum would approve\u2026", "Nearly there\u2026"],
    send: ["Folding it into a paper plane\u2026", "Licking the stamp\u2026", "Waving it off\u2026", "Nearly there\u2026"],
    open: ["Finding the pitch\u2026", "Dusting off the slides\u2026", "Straightening the photos\u2026", "Nearly there\u2026"],
    video: ["Fetching the pitch\u2026", "Rewinding the tape\u2026", "Finding the best seat\u2026", "Nearly there\u2026"]
  };

  /* opts: word ("SENDING"), lines (a LOADER_LINES list), measured (true when real progress will come). */
  function tileLoader(opts) {
    var word = opts.word.split("");
    var lines = opts.lines;
    var tiles = el("div", { class: "gl-tiles", "aria-hidden": "true" });
    tiles.style.setProperty("--n", String(word.length + 1));
    var tileEls = word.map(function (letter, index) {
      var colour = TILE_COLOURS[index % TILE_COLOURS.length];
      var tile = el("span", { class: "gl-tile" + (opts.measured ? "" : " is-on"), text: letter });
      tile.style.setProperty("--bg", "var(" + colour[0] + ")");
      tile.style.setProperty("--fg", "var(" + colour[1] + ")");
      tile.style.transform = "rotate(" + TILE_TILT[index % TILE_TILT.length] + "deg)";
      tile.style.animationDelay = index * 110 + "ms";
      tiles.appendChild(tile);
      return tile;
    });
    var mark = el("span", { class: "gl-mark", text: "\u2026" });
    tiles.appendChild(mark);
    var message = el("p", { class: "gl-msg", "aria-hidden": "true" });
    var status = el("p", { class: "visually-hidden", role: "status", "aria-live": "polite", text: opts.label || "" });
    var fill = el("div", { class: "gl-fill" });
    var size = el("span");
    var percent = el("span");
    var track = el("div", { class: "gl-track", hidden: "" }, [el("div", { class: "gl-bar" }, [fill]), el("div", { class: "gl-meta" }, [size, percent])]);
    var note = el("p", { class: "gl-note", hidden: "" });
    var box = el("div", { class: "gl-loader" }, [tiles, message, track, note, status]);
    var shown = "";
    var rotate = null;
    var announced = -1;

    function say(text) {
      if (text === shown) return;
      shown = text;
      message.textContent = text;
      message.style.animation = "none";
      void message.offsetWidth; // restarts the fade-in
      message.style.animation = "";
    }

    // Without real progress the lines take turns, then stay on the last one.
    if (opts.measured) say(lines[0]);
    else {
      var at = 0;
      say(lines[0]);
      rotate = window.setInterval(function () {
        at = Math.min(lines.length - 1, at + 1);
        say(lines[at]);
        if (at === lines.length - 1) window.clearInterval(rotate);
      }, 2600);
    }

    return {
      el: box,
      progress: function (loaded, total, sizeText) {
        if (!total) return;
        var pct = Math.min(99, Math.floor(loaded / total * 100));
        var lit = Math.round(pct / 100 * tileEls.length);
        tileEls.forEach(function (tile, index) { tile.classList.toggle("is-on", index < lit); });
        track.hidden = false;
        fill.style.width = pct + "%";
        size.textContent = sizeText || megabytes(loaded) + " of " + megabytes(total) + " MB";
        percent.textContent = pct + "%";
        say(lines[Math.min(lines.length - 1, Math.floor(pct / 100 * lines.length))]);
        // Screen readers hear every quarter, not every per cent.
        var quarter = Math.floor(pct / 25);
        if (quarter !== announced) { announced = quarter; status.textContent = (opts.label ? opts.label + ", " : "") + pct + "%"; }
      },
      note: function (text) { note.hidden = !text; note.textContent = text || ""; },
      done: function (text, sizeText) {
        window.clearInterval(rotate);
        box.classList.add("is-done");
        tileEls.forEach(function (tile, index) { tile.classList.add("is-on"); tile.style.animationDelay = index * 60 + "ms"; });
        mark.textContent = "\u2713";
        say(text);
        status.textContent = text;
        note.hidden = true;
        if (!track.hidden) { fill.style.width = "100%"; percent.textContent = "Done"; if (sizeText) size.textContent = sizeText; }
      },
      remove: function () { window.clearInterval(rotate); box.remove(); }
    };
  }

  // Progress while a form sends. Following the loader research (agent repo,
  // docs/loader-system/research): nothing extra for quick sends, then after
  // SLOW_SEND_MS a card of real steps only, and honest
  // notes for long waits. Every line matches something that has happened.
  var SLOW_SEND_MS = 4000;
  var KEEP_OPEN_MS = 15000;
  var LONG_WAIT_MS = 90000;
  var SENDING_WHAT = { pitch: "your pitch", apply: "your application", review: "your review", event: "your event",
    contact: "your message", change: "your request", selfie: "your selfie" };

  function megabytes(bytes) { return (bytes / 1048576).toFixed(1); }

  /* The SENDING tiles in a card over the page, shown once a send passes SLOW_SEND_MS. */
  function sendTracker(type) {
    var loader = tileLoader({ word: "SENDING", lines: type === "pitch" ? LOADER_LINES.pitch : LOADER_LINES.send, label: "Sending " + (SENDING_WHAT[type] || "your answers") });
    var card = el("div", { class: "send-progress", hidden: "" }, [loader.el]);
    document.body.appendChild(card);
    var timers = [
      window.setTimeout(function () { card.hidden = false; }, SLOW_SEND_MS),
      window.setTimeout(function () { loader.note("Keep this page open until it finishes."); }, KEEP_OPEN_MS),
      window.setTimeout(function () { loader.note("This is taking longer than usual. You don't need to refresh."); }, LONG_WAIT_MS)
    ];
    var warnOnLeave = function (event) { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warnOnLeave);
    function stop() { timers.forEach(window.clearTimeout); window.removeEventListener("beforeunload", warnOnLeave); }
    return {
      /* Shows the finished tiles for a moment if the card was up, then carries on. */
      finish: function (then) {
        stop();
        if (card.hidden) { then(); return; }
        loader.done(type === "pitch" ? "Sent. They sound great." : "Sent.");
        window.setTimeout(then, 900);
      },
      remove: function () { stop(); card.remove(); }
    };
  }

  function sendForm(form, sendButton) {
    if (!FORM_ENDPOINT) { goToThanks(form); return; }
    var button = sendButton || form.querySelector("button[type=submit]");
    var buttonText = button.textContent;
    // The preview's buttons sit outside the form, so old messages are cleared everywhere.
    document.querySelectorAll(".form-error").forEach(function (old) { old.textContent = ""; });
    var problem = button.parentNode.querySelector(".form-error") || form.querySelector(".form-error") || el("p", { class: "form-error", role: "alert" });
    button.parentNode.insertBefore(problem, button);
    // The preview has a Send button at the top and the bottom; both stop while one is sending.
    var sendButtons = Array.prototype.slice.call(document.querySelectorAll("[data-preview-send]")).concat([button]);
    sendButtons.forEach(function (each) { each.disabled = true; });
    button.textContent = "Sending...";
    var tracker = sendTracker(form.getAttribute("data-thanks"));

    collectFiles(form).then(function (files) {
      var body = JSON.stringify({
        type: form.getAttribute("data-thanks"),
        fields: collectFields(form),
        files: files,
        replyTo: replyAddress(form),
        values: formValues(form),
        drive: driveNames(form),
        website: form.elements[SPAM_TRAP] ? form.elements[SPAM_TRAP].value : ""
      });
      // Plain fetch with no progress listener: listening for upload progress makes the browser
      // ask Apps Script for permission first (a CORS preflight), which it never answers.
      return fetch(FORM_ENDPOINT, { method: "POST", body: body }).then(function (response) { return response.json(); });
    }).then(function (result) {
      if (!result.ok) throw new Error(result.error || "not-sent");
      tracker.finish(function () { goToThanks(form); });
    }).catch(function (error) {
      tracker.remove();
      sendButtons.forEach(function (each) { each.disabled = false; });
      button.textContent = buttonText;
      if (error && error.photo) {
        problem.textContent = "We could not read the photo \u201C" + error.photo + "\u201D. Swap it for a JPG or PNG, then send again. iPhone HEIC photos often need converting first.";
        return;
      }
      problem.textContent = "We could not send that. Your answers are still here, so check your connection and try again. If it keeps happening, email us instead. The address is on the Contact us page.";
    });
  }

  /* A box people never see. Bots fill in every box, so a filled one is ignored.
     Not called "website" or anything else a browser's autofill would fill in for a real person. */
  var SPAM_TRAP = "leave-this-empty";
  function addSpamTrap(form) {
    var trap = el("div", { class: "visually-hidden", "aria-hidden": "true" }, [
      el("label", { for: SPAM_TRAP, text: "Leave this empty" }),
      el("input", { type: "text", id: SPAM_TRAP, name: SPAM_TRAP, tabindex: "-1", autocomplete: "off" })
    ]);
    form.appendChild(trap);
  }

  function countWords(text) { return (text.trim().match(/\S+/g) || []).length; }

  /* A box that takes an upload or a link, such as the pitch's slides or video. Either will do. */
  function eitherProblem(field, needed) {
    var file = field.querySelector("input[type=file]").files[0];
    var linkInput = field.querySelector("input[type=url]");
    tidyLink(linkInput);
    var link = linkInput.value.trim();
    if (link) return linkProblem(link);
    if (file && file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      return "That file is " + Math.ceil(file.size / 1024 / 1024) + " MB. Upload one under " + MAX_UPLOAD_MB + " MB, or put it on YouTube or Google Drive and paste the link.";
    }
    var upload = field.querySelector("input[type=file]").upload;
    if (file && upload && upload.failed) {
      return "The upload did not finish. Check your connection and pick the file again, or paste a link instead.";
    }
    return file ? "" : needed;
  }

  /* "www.youtube.com/..." is what people paste, so the https:// is added for them. */
  function tidyLink(input) {
    var text = input.value.trim();
    if (text && !/^https?:\/\//i.test(text) && /^[\w-]+(\.[\w-]+)+(\/|$)/.test(text)) input.value = "https://" + text;
  }

  function linkProblem(text) {
    try {
      var url = new URL(text);
      if (/^https?:$/.test(url.protocol) && url.hostname.indexOf(".") !== -1) return "";
    } catch (error) { /* not a link */ }
    return "That does not look like a link. It should start with https://";
  }

  /* An upload nobody can read wastes their time, so the type is checked when it is picked. */
  function clearFile(input) {
    input.value = "";
    input.dispatchEvent(new Event("change"));
  }

  function fieldProblem(field) {
    var input = field.querySelector("input:not([type=checkbox]):not([type=radio]), textarea");
    var boxes = field.querySelectorAll("input[type=checkbox], input[type=radio]");
    var needed = field.getAttribute("data-required-message") || "Fill this in to carry on.";

    if (boxes.length) {
      return Array.prototype.some.call(boxes, function (box) { return box.checked; }) ? "" : needed;
    }
    if (!input) return "";
    if (field.hasAttribute("data-either")) return eitherProblem(field, needed);
    if (input.type === "file") {
      if (!input.files.length) return needed;
      return input.files.length > MAX_PHOTOS ? "You added " + input.files.length + " photos. Pick up to " + MAX_PHOTOS + "." : "";
    }
    if (!input.value.trim()) return needed;
    if (input.type === "url") { tidyLink(input); return linkProblem(input.value.trim()); }
    if (input.type === "email" && !/^\S+@\S+\.\S+$/.test(input.value.trim())) {
      return "Check the email address. It should look like name@email.com.";
    }
    if (input.type === "number") {
      var value = Number(input.value);
      if ((input.min && value < Number(input.min)) || (input.max && value > Number(input.max)) || Math.floor(value) !== value) {
        return field.getAttribute("data-range-message") || "Check this number.";
      }
    }
    if (input.type === "date" && input.min && input.value < input.min) return "Pick a date from " + formatDate(input.min) + " onwards.";
    var minWords = Number(input.getAttribute("data-min-words") || 0);
    var words = countWords(input.value);
    if (minWords && words < minWords) {
      return "Write at least " + minWords + " words. You have " + plural(words, "word", "words") + " so far.";
    }
    return "";
  }

  /* A box that takes several photos shows them as thumbnails the person can reorder or remove.
     The input's own file list is rebuilt after every change, so checking, preview and sending
     all see the photos in the order shown. The first photo is the one on their card. */
  function setUpPhotoList(input) {
    var upload = input.closest(".upload");
    var label = upload.querySelector("[data-upload-text]");
    var empty = label.textContent;
    // data-slots names each photo, as "Title|Note;Title|Note". Then every slot shows, empty ones as buttons.
    var slots = (input.getAttribute("data-slots") || "").split(";").filter(Boolean).map(function (slot) { return slot.split("|"); });
    var list = el("ul", { class: slots.length ? "photo-list photo-slots" : "photo-list", hidden: "" });
    upload.parentNode.insertBefore(list, upload);
    var files = [];
    var urls = [];
    var dragged = null;

    function sync(focusIndex, focusAction) {
      var transfer = new DataTransfer();
      files.forEach(function (file) { transfer.items.add(file); });
      input.files = transfer.files;
      urls.forEach(function (url) { URL.revokeObjectURL(url); });
      urls = files.map(function (file) { return URL.createObjectURL(file); });
      list.textContent = "";
      files.forEach(function (file, index) { list.appendChild(photoItem(index)); });
      for (var slot = files.length; slot < slots.length; slot++) list.appendChild(emptySlot(slot));
      list.hidden = !files.length && !slots.length;
      upload.classList.toggle("has-photos", files.length > 0);
      upload.hidden = slots.length > 0 || files.length >= MAX_PHOTOS;
      label.textContent = files.length ? "+ Add another photo" : empty;
      if (focusIndex !== undefined) {
        var target = list.children[Math.min(focusIndex, files.length - 1)];
        var button = target && (target.querySelector('[data-action="' + focusAction + '"]:not([disabled])') || target.querySelector("button:not([disabled])"));
        (button || input).focus();
      }
    }

    function move(from, to) {
      if (to < 0 || to >= files.length || from === to) return;
      files.splice(to, 0, files.splice(from, 1)[0]);
    }

    function photoButton(action, iconName, text, index, disabled) {
      var button = el("button", { type: "button", class: "photo-btn", "data-action": action, "aria-label": text + ", photo " + (index + 1) }, [icon(iconName)]);
      if (disabled) button.disabled = true;
      button.addEventListener("click", function () {
        if (action === "remove") files.splice(index, 1);
        else move(index, action === "left" ? index - 1 : index + 1);
        sync(action === "remove" ? index : (action === "left" ? index - 1 : index + 1), action);
      });
      return button;
    }

    function emptySlot(index) {
      var first = index === files.length;
      var button = el("button", { type: "button", class: "photo-slot" + (index === 0 ? " is-needed" : ""), "aria-describedby": input.getAttribute("aria-describedby") }, [
        el("span", { class: "slot-plus", text: "+", "aria-hidden": "true" }),
        el("strong", { text: slots[index][0] }),
        el("span", { class: "slot-note", text: slots[index][1] || "" })
      ]);
      button.setAttribute("aria-label", "Add photo: " + slots[index][0] + (slots[index][1] ? ". " + slots[index][1] : ""));
      if (!first) button.tabIndex = -1;
      button.addEventListener("click", function () { input.click(); });
      return el("li", {}, [button]);
    }

    function photoItem(index) {
      var item = el("li", { class: "photo-item", draggable: "true" }, [
        el("img", { src: urls[index], alt: "Photo " + (index + 1) }),
        slots[index] ? el("span", { class: "photo-tag", text: slots[index][0] }) : (index === 0 ? el("span", { class: "photo-tag", text: "Main photo" }) : null),
        el("div", { class: "photo-tools" }, [
          photoButton("left", "prev", "Move earlier", index, index === 0),
          photoButton("right", "next", "Move later", index, index === files.length - 1),
          photoButton("remove", "close", "Remove", index, false)
        ])
      ]);
      item.addEventListener("dragstart", function (event) { dragged = index; event.dataTransfer.effectAllowed = "move"; item.classList.add("is-dragging"); });
      item.addEventListener("dragend", function () { item.classList.remove("is-dragging"); });
      item.addEventListener("dragover", function (event) { if (dragged !== null) event.preventDefault(); });
      item.addEventListener("drop", function (event) {
        event.preventDefault();
        if (dragged === null) return;
        move(dragged, index);
        dragged = null;
        sync();
      });
      return item;
    }

    input.addEventListener("change", function () {
      files = files.concat(Array.prototype.slice.call(input.files)).slice(0, MAX_PHOTOS);
      sync();
    });
    if (slots.length) sync();
  }

  /* "Upload a file" or "Paste a link": two buttons that swap which panel shows.
 */
  function setUpSegments(group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll("[data-panel]"));
    function pick(chosen) {
      buttons.forEach(function (button) {
        var on = button === chosen;
        button.setAttribute("aria-pressed", on ? "true" : "false");
        byId(button.getAttribute("data-panel")).hidden = !on;
      });
    }
    buttons.forEach(function (button) { button.addEventListener("click", function () { pick(button); }); });
    // Found by what each panel holds, not by button order, so the order can change.
    var panelWith = function (selector) {
      return buttons.find(function (button) { return byId(button.getAttribute("data-panel")).querySelector(selector); });
    };
    var linkButton = panelWith("input[type=url]");
    var fileButton = panelWith("input[type=file]");
    var link = byId(linkButton.getAttribute("data-panel")).querySelector("input[type=url]");
    var file = fileButton && byId(fileButton.getAttribute("data-panel")).querySelector("input[type=file]");
    link.addEventListener("input", function () {
      if (!link.value.trim()) return;
      pick(linkButton);
      if (file && file.files.length) clearFile(file);
    });
    if (file) file.addEventListener("change", function () { if (file.files.length) { link.value = ""; pick(fileButton); } });
  }

  /* Under the link box: once a working link is pasted, the LOADING tiles show while a small
     preview of the video or slides loads, then the finished tiles and the preview itself.
     Links that can't be previewed (Drive, Canva) just get the finished tiles. */
  function setUpLinkPreview(input) {
    var area = el("div", { class: "link-preview" });
    input.parentNode.insertBefore(area, input.nextSibling); // straight under the box, above the tip
    var timer = null;
    var shown = "";
    function clear() { area.textContent = ""; shown = ""; }
    function check() {
      tidyLink(input);
      var link = input.value.trim();
      if (link === shown) return;
      if (!link || linkProblem(link)) { clear(); return; }
      shown = link;
      area.textContent = "";
      var loader = tileLoader({ word: "LOADING", lines: LOADER_LINES.pitch, label: "Loading a preview of your link" });
      area.appendChild(loader.el);
      var started = Date.now();
      // Long enough to see what happened, even when the preview is quick.
      var finish = function (text, frame) {
        window.setTimeout(function () {
          if (shown !== link) return;
          loader.done(text);
          if (frame) frame.classList.add("is-ready");
        }, Math.max(0, 1200 - (Date.now() - started)));
      };
      var embed = embedFor(link);
      if (!embed) { finish("Link added. We check it opens before the pitch goes live."); return; }
      var frame = el("iframe", { class: "link-preview-frame", src: embed, title: "Preview of your pitch", allowfullscreen: "", loading: "eager" });
      frame.addEventListener("load", function () { finish("Got it. They sound great.", frame); });
      area.appendChild(frame);
    }
    input.addEventListener("input", function () { window.clearTimeout(timer); timer = window.setTimeout(check, 600); });
    input.addEventListener("change", check);
    input.addEventListener("blur", check);
    if (input.value.trim()) check();
  }

  function acceptsFile(input, file) {
    var name = file.name.toLowerCase();
    return (input.accept || "").split(",").some(function (rule) {
      rule = rule.trim().toLowerCase();
      if (!rule) return false;
      if (rule.charAt(0) === ".") return name.slice(-rule.length) === rule;
      return rule.slice(-2) === "/*" ? file.type.indexOf(rule.slice(0, -1)) === 0 : file.type === rule;
    });
  }

  /* Lets people drop a file on the upload box as well as click it. */
  function setUpDropzone(zone) {
    var input = zone.querySelector("input[type=file]");
    zone.addEventListener("dragover", function (event) { event.preventDefault(); zone.classList.add("is-over"); });
    zone.addEventListener("dragleave", function () { zone.classList.remove("is-over"); });
    zone.addEventListener("drop", function (event) {
      event.preventDefault();
      zone.classList.remove("is-over");
      if (!event.dataTransfer.files.length) return;
      if (!acceptsFile(input, event.dataTransfer.files[0])) {
        var error = zone.closest(".field").querySelector(".error");
        if (error) error.textContent = "That type of file will not work here. Use PowerPoint, PDF or a video.";
        return;
      }
      var transfer = new DataTransfer();
      transfer.items.add(event.dataTransfer.files[0]);
      input.files = transfer.files;
      input.dispatchEvent(new Event("change"));
    });
  }

  /* Slides or a video start uploading to Drive as soon as they are picked. The drop box
     turns into the LOADING tiles with the real MB and per cent, and stays as a
     finished card until the file is removed or changed. */
  function startUpload(input, label, remove) {
    var file = input.files[0];
    var zone = input.closest(".upload");
    if (input.upload) input.upload.cancelled = true;
    if (input.loader) input.loader.remove();
    input.upload = null;
    input.loader = null;
    zone.classList.remove("is-loading");
    remove.textContent = "Remove file";
    if (!file || !FORM_ENDPOINT || file.size > MAX_UPLOAD_MB * 1024 * 1024) return;
    var upload = { file: file, done: false, failed: false, cancelled: false };
    var loader = tileLoader({ word: "LOADING", lines: LOADER_LINES.pitch, measured: true, label: "Uploading " + file.name });
    zone.parentNode.insertBefore(loader.el, zone);
    zone.classList.add("is-loading");
    remove.textContent = "Cancel";
    loader.progress(0, file.size);
    upload.promise = uploadToDrive(file, function (sent, total) {
      if (!upload.cancelled) loader.progress(sent, total);
    }).then(function (driveId) {
      upload.done = true;
      if (!upload.cancelled) {
        loader.done("Got it. They sound great.", file.name + " \u00B7 " + megabytes(file.size) + " MB");
        remove.textContent = "Remove file";
        var field = input.closest("[data-check]");
        if (field && field.classList.contains("invalid")) {
          var problem = fieldProblem(field);
          field.classList.toggle("invalid", Boolean(problem));
          field.querySelector(".error").textContent = problem;
        }
      }
      return driveId;
    }, function (error) {
      upload.failed = true;
      if (!upload.cancelled) {
        loader.remove();
        input.loader = null;
        zone.classList.remove("is-loading");
        remove.textContent = "Remove file";
        label.textContent = "We could not upload " + file.name + ". Click to try again.";
      }
      throw error;
    });
    upload.promise.catch(function () { /* shown in the box; sending checks it again */ });
    input.upload = upload;
    input.loader = loader;
  }

  function setUpForm() {
    var form = document.querySelector("form[data-thanks]");
    if (!form) return;
    addSpamTrap(form);

    form.querySelectorAll("input[type=file]").forEach(function (input) {
      if (input.multiple) { setUpPhotoList(input); return; }
      var label = input.closest(".upload").querySelector("[data-upload-text]");
      var empty = label.textContent;
      var isPhotoBox = /^image\//.test(input.accept);
      var remove = el("button", { type: "button", class: "link-btn upload-remove", text: "Remove file", hidden: "" });
      remove.addEventListener("click", function () { clearFile(input); input.focus(); });
      input.closest(".upload").parentNode.appendChild(remove);
      input.addEventListener("change", function () {
        var added = isPhotoBox ? plural(input.files.length, "photo", "photos") : input.files.length && input.files[0].name;
        label.textContent = input.files.length ? added + " added. Click to change." : empty;
        remove.hidden = !input.files.length;
        if (!isPhotoBox) startUpload(input, label, remove);
      });
    });

    form.querySelectorAll("[data-char-count]").forEach(function (counter) {
      var input = counter.closest(".field").querySelector("input, textarea");
      var max = input.getAttribute("maxlength");
      input.addEventListener("input", function () { counter.textContent = input.value.length + " / " + max; });
    });
    form.querySelectorAll(".seg").forEach(setUpSegments);
    form.querySelectorAll("#pitch-link").forEach(setUpLinkPreview);
    form.querySelectorAll(".dropzone").forEach(setUpDropzone);

    form.querySelectorAll("textarea[data-min-words]").forEach(function (area) {
      var counter = area.closest(".field").querySelector("[data-count]");
      if (!counter) return;
      var min = Number(area.getAttribute("data-min-words"));
      var bar = area.closest(".field").querySelector("[data-word-bar]");
      area.addEventListener("input", function () {
        var words = countWords(area.value);
        counter.textContent = bar ? words + " / " + min + " words minimum" : plural(words, "word", "words");
        if (bar) {
          bar.style.width = Math.min(100, words / min * 100) + "%";
          bar.classList.toggle("is-done", words >= min);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var first = checkFields(form);
      if (first) {
        // On a form split into steps, the problem may be on an earlier step.
        var step = first.closest(".form-step");
        if (step && step.hidden && form.showStep) form.showStep(step);
        pointTo(first);
        return;
      }
      if (form.hasAttribute("data-preview")) showPreview(form);
      else sendForm(form);
    });
  }

  /* Checks every question in a form or one step of it, shows the errors, and returns the first field with a problem. */
  function checkFields(container) {
    var first = null;
    container.querySelectorAll("[data-check]").forEach(function (field) {
      if (field.hidden) return; // a question that does not apply, such as the ticket price for a free night
      var problem = fieldProblem(field);
      field.classList.toggle("invalid", Boolean(problem));
      field.querySelector(".error").textContent = problem;
      if (problem && !first) first = field;
    });
    return first;
  }

  function pointTo(field) {
    field.scrollIntoView({ behavior: "smooth", block: "center" });
    var target = field.querySelector("input, textarea");
    if (target) target.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------
  // Pitch form in steps, with the explainer video first
  // ---------------------------------------------------------------

  /* Shows one step at a time. Next only checks the step you are on. */
  function setUpSteps(form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    if (!steps.length) return;
    var progress = byId("step-progress");
    steps.forEach(function (step, index) {
      progress.appendChild(el("li", {}, [
        el("span", { class: "step-num", text: String(index + 1) }),
        el("span", { class: "step-text" }, [
          el("span", { class: "step-name", text: step.getAttribute("data-step-title") }),
          step.getAttribute("data-step-sub") ? el("span", { class: "step-sub", text: step.getAttribute("data-step-sub") }) : null
        ])
      ]));
      step.querySelectorAll("[data-step-next]").forEach(function (button) {
        button.addEventListener("click", function () {
          var first = checkFields(step);
          if (first) pointTo(first);
          else show(index + 1);
        });
      });
      step.querySelectorAll("[data-step-back]").forEach(function (button) {
        button.addEventListener("click", function () {
          if (index === 0) form.dispatchEvent(new CustomEvent("back-to-intro"));
          else show(index - 1);
        });
      });
    });

    function show(index) {
      form.currentStep = index;
      form.setAttribute("data-step", String(index));
      var count = byId("step-count");
      if (count) count.textContent = "Step " + (index + 1) + " of " + steps.length + (index === 0 ? " \u00B7 about 10 minutes" : "");
      steps.forEach(function (step, i) { step.hidden = i !== index; });
      Array.prototype.forEach.call(progress.children, function (item, i) {
        item.classList.toggle("done", i < index);
        if (i === index) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      window.scrollTo(0, 0);
      var heading = steps[index].querySelector("h2");
      if (heading) heading.focus({ preventScroll: true });
    }
    form.showStep = function (step) { show(typeof step === "number" ? step : steps.indexOf(step)); };
    form.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" || !event.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=file])")) return;
      var next = steps[form.currentStep] && !form.classList.contains("all-steps") && steps[form.currentStep].querySelector("[data-step-next]");
      if (next) { event.preventDefault(); next.click(); }
    });
    // Back from the preview: every step on one long page, so any answer is easy to change.
    form.showAll = function () {
      form.classList.add("all-steps");
      steps.forEach(function (step) { step.hidden = false; });
    };
  }

  /* The video first, then the form. */
  function setUpPitchIntro(form) {
    var intro = byId("pitch-intro");
    if (!intro || !form) return;
    setUpSteps(form);
    var start = function (step) {
      var video = intro.querySelector("video");
      if (video) video.pause();
      intro.hidden = true;
      form.hidden = false;
      form.closest(".narrow").classList.add("writing");
      form.showStep(step || 0);
    };
    byId("write-pitch").addEventListener("click", function () { start(0); });
    form.addEventListener("back-to-intro", function () {
      form.hidden = true;
      intro.hidden = false;
      form.closest(".narrow").classList.remove("writing");
      window.scrollTo(0, 0);
      byId("write-pitch").focus({ preventScroll: true });
    });
  }

  // ---------------------------------------------------------------
  // Pitch preview: the profile as it will look, before it is sent
  // ---------------------------------------------------------------

  var previewPhotos = [];

  /* Turns a YouTube, Google Slides or Canva link into its embed address.
     Only the ID is taken from what they typed, so nothing else reaches the page. */
  function embedFor(link) {
    var url;
    try { url = new URL(link); } catch (error) { return ""; }
    var host = url.hostname.replace(/^www\./, "");
    var path = url.pathname;
    var id = "";
    if (host === "youtu.be") id = path.slice(1);
    else if (host === "youtube.com" || host === "m.youtube.com") id = url.searchParams.get("v") || (path.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1] || "";
    if (/^[\w-]{6,20}$/.test(id)) return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id);
    var slides = host === "docs.google.com" && path.match(/^\/presentation\/d\/(e\/)?([\w-]+)/);
    if (slides) return "https://docs.google.com/presentation/d/" + (slides[1] || "") + encodeURIComponent(slides[2]) + "/embed";
    var canva = host === "canva.com" && path.match(/^\/design\/([\w-]+)\/([\w-]+)\/view/);
    if (canva) return "https://www.canva.com/design/" + encodeURIComponent(canva[1]) + "/" + encodeURIComponent(canva[2]) + "/view?embed";
    return "";
  }

  /* Builds a pitch from the form, in the same shape as the ones in pitches.js. */
  /* A pitch as the profile page draws it, from the form's answers by box name. */
  function pitchFromValues(values, photos) {
    var text = function (name) { return String(values[name] || "").trim(); };
    var list = function (name) { return [].concat(values[name] || []); };
    return {
      id: "preview",
      name: text("friend-name"),
      born: Number(text("friend-born")),
      gender: list("gender")[0] || "non-binary",
      town: text("friend-town"),
      lookingFor: list("looking-for"),
      why: text("why").split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean),
      quote: text("quote"),
      pitcher: text("your-name"),
      photos: photos,
      reviews: []
    };
  }

  function pitchFromForm(form) {
    previewPhotos.forEach(function (url) { URL.revokeObjectURL(url); });
    previewPhotos = Array.prototype.slice.call(byId("friend-photos").files, 0, MAX_PHOTOS).map(function (file) { return URL.createObjectURL(file); });
    return pitchFromValues(formValues(form), previewPhotos);
  }

  /* An uploaded video plays in the preview. Uploaded slides are named, since a browser
     cannot show PowerPoint; we turn them into slide images before the profile goes live. */
  var previewUpload = "";
  // ---------------------------------------------------------------
  // Slides in the preview. A PDF is drawn straight from the file. PowerPoint
  // goes to the form handler, which has Google turn the uploaded copy into a
  // PDF. Each page becomes a picture in the same viewer the profiles use.
  // ---------------------------------------------------------------

  var PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  var MAX_PREVIEW_SLIDES = 30;
  var pdfLibrary = null;

  function loadPdfLibrary() {
    if (!pdfLibrary) {
      pdfLibrary = new Promise(function (resolve, reject) {
        var script = el("script", { src: PDFJS + "pdf.min.js" });
        script.onload = function () {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
          resolve(window.pdfjsLib);
        };
        script.onerror = function () { pdfLibrary = null; reject(new Error("pdf-library")); };
        document.head.appendChild(script);
      });
    }
    return pdfLibrary;
  }

  function pdfToSlides(bytes) {
    return loadPdfLibrary().then(function (pdfjs) { return pdfjs.getDocument({ data: bytes }).promise; }).then(function (pdf) {
      var count = Math.min(pdf.numPages, MAX_PREVIEW_SLIDES);
      var urls = [];
      var next = function (number) {
        if (number > count) return urls;
        return pdf.getPage(number).then(function (page) {
          var plain = page.getViewport({ scale: 1 });
          var viewport = page.getViewport({ scale: 1600 / plain.width });
          var canvas = el("canvas");
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          return page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise.then(function () {
            urls.push(canvas.toDataURL("image/jpeg", 0.85));
            return next(number + 1);
          });
        });
      };
      return next(1);
    });
  }

  function deckAsPdf(input) {
    var file = input.files[0];
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      return file.arrayBuffer().then(function (buffer) { return new Uint8Array(buffer); });
    }
    if (!input.upload) return Promise.reject(new Error("cannot-preview"));
    return input.upload.promise.then(function (driveId) {
      return postToForms({ action: "slides", driveId: driveId });
    }).then(function (result) {
      if (!result.ok) throw new Error(result.error);
      return Uint8Array.from(atob(result.data), function (c) { return c.charCodeAt(0); });
    });
  }

  function previewSlides(media, pitch, input) {
    var file = input.files[0];
    var loader = tileLoader({ word: "LOADING", lines: LOADER_LINES.pitch, label: "Loading a preview of your slides" });
    media.appendChild(el("div", { class: "viewer-stage viewer-loading" }, [loader.el]));
    // Drawn once per file: going back to Edit and previewing again uses the same pictures.
    var drawn = input.slidePreview && input.slidePreview.file === file ? input.slidePreview.promise : null;
    if (!drawn) {
      drawn = deckAsPdf(input).then(pdfToSlides);
      input.slidePreview = { file: file, promise: drawn };
      drawn.catch(function () { input.slidePreview = null; });
    }
    drawn.then(function (urls) {
      if (!media.isConnected || !urls.length) throw new Error("gone");
      media.textContent = "";
      media.classList.remove("no-thumbs");
      slideViewer({ id: "preview", name: pitch.name, slides: urls.length, slideUrls: urls }).forEach(function (part) { media.appendChild(part); });
      addIcons(media);
    }).catch(function () {
      if (!media.isConnected) return;
      media.textContent = "";
      media.appendChild(viewerMessage("Your slides, " + file.name + ", are added. We can't show them here, but we check them before the pitch goes live."));
    });
  }

  function previewMedia(form, pitch) {
    if (previewUpload) URL.revokeObjectURL(previewUpload);
    previewUpload = "";
    var file = byId("pitch-file") && byId("pitch-file").files[0];
    if (file && /^video\//.test(file.type)) {
      previewUpload = URL.createObjectURL(file);
      return el("video", { class: "viewer-stage", src: previewUpload, controls: "", playsinline: "" });
    }
    if (file) return el("div", { class: "viewer-stage viewer-empty", text: "Your slides: " + file.name });
    var link = value(form, "pitch-link");
    var embed = embedFor(link);
    if (embed) return el("iframe", { class: "viewer-stage", src: embed, title: "The pitch for " + pitch.name, allowfullscreen: "", loading: "lazy" });
    return el("div", { class: "viewer-stage viewer-empty", text: link ? "Your link is added. We check it opens before the pitch goes live." : "▶  Your slides or video" });
  }

  function showPreview(form) {
    var pitch = pitchFromForm(form);
    profileTitle(pitch, byId("pv-title"));

    var media = byId("pv-media");
    media.textContent = "";
    media.classList.add("no-thumbs");
    var deck = byId("pitch-file") && byId("pitch-file").files[0];
    if (deck && !/^video\//.test(deck.type)) previewSlides(media, pitch, byId("pitch-file"));
    else media.appendChild(previewMedia(form, pitch));

    byId("pv-meta").textContent = [ageOf(pitch), GENDER[pitch.gender], pitch.town, lookingForText(pitch)].join(" \u00B7 ");
    byId("pv-why-title").textContent = "Why " + pitch.pitcher + " thinks they\u2019re a catch";
    byId("pv-reviews-title").textContent = "What their friends say";

    byId("pv-why").textContent = "";
    writeUp(byId("pv-why"), pitch.why);

    var photos = byId("pv-photos");
    photos.textContent = "";
    pitch.photos.forEach(function (src) { photos.appendChild(el("img", { src: src, alt: "Photo of " + pitch.name })); });

    var card = byId("pv-card");
    card.textContent = "";
    var front = polaroid(pitch, 0);
    front.removeAttribute("href");
    card.appendChild(front);

    form.closest(".narrow").hidden = true;
    byId("pitch-preview").hidden = false;
    window.scrollTo(0, 0);
    byId("preview-title").focus({ preventScroll: true });
  }

  function value(form, name) { var input = form.elements[name]; return input && input.value ? input.value.trim() : ""; }

  function setUpPreview() {
    var form = document.querySelector("form[data-preview]");
    if (!form) return;
    document.querySelectorAll("[data-preview-edit]").forEach(function (button) {
      button.addEventListener("click", function () {
        byId("pitch-preview").hidden = true;
        byId("pv-media").textContent = ""; // stops a playing video or YouTube embed
        form.closest(".narrow").hidden = false;
        if (form.showAll) form.showAll();
        window.scrollTo(0, 0);
      });
    });
    document.querySelectorAll("[data-preview-send]").forEach(function (button) {
      button.addEventListener("click", function () { sendForm(form, button); });
    });
  }

  function isoDate(day) {
    return day.getFullYear() + "-" + String(day.getMonth() + 1).padStart(2, "0") + "-" + String(day.getDate()).padStart(2, "0");
  }

  /* Shows a follow-up question only when a radio group has a given answer, and clears its error when it hides. */
  function showWhen(groupName, value, field) {
    document.querySelectorAll('input[name="' + groupName + '"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        field.hidden = radio.value !== value;
        if (field.hidden) { field.classList.remove("invalid"); field.querySelector(".error").textContent = ""; }
      });
    });
  }

  /* Opened from a presenter link: say which night the pitch is for. */
  function setUpPitchForm() {
    var year = byId("friend-born");
    if (year) year.max = new Date().getFullYear() - 18;
    var goLive = byId("go-live-field");
    if (goLive) {
      var tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      byId("go-live-date").min = isoDate(tomorrow);
      showWhen("go-live", "after", goLive);
    }
    var friend = byId("friend-name");
    if (friend && params.get("name")) friend.value = params.get("name").slice(0, 40);
    var event = findEvent(params.get("event"));
    var banner = byId("event-banner");
    if (!event || !banner) return;
    byId("event-banner-title").textContent = "You are pitching at " + event.name;
    byId("event-banner-detail").textContent = formatDate(event.date) + ". Your friend's profile goes live once it is approved, or after the date you choose.";
    banner.hidden = false;
  }

  /* Add your event: the price box only shows for a ticketed night, and the date cannot be in the past. */
  function setUpEventForm() {
    var price = byId("price-field");
    var date = byId("event-date");
    if (!price || !date) return;
    date.min = isoDate(new Date());
    showWhen("price", "ticketed", price);
  }

  /* Contact us can arrive with a reason already picked. */
  function setUpContact() {
    var reason = params.get("reason");
    var box = reason && document.querySelector('input[name="reason"][value="' + reason.replace(/[^a-z-]/g, "") + '"]');
    if (box) box.checked = true;
    // Asking for a night nearby: no profile to name, and the question becomes "where".
    var adapt = function () {
      var picked = document.querySelector('input[name="reason"]:checked');
      var nearby = picked && picked.value === "event-near-me";
      byId("which-field").hidden = nearby;
      byId("what-label").textContent = nearby ? "Where would you like one?" : "Tell us what happened";
      byId("what-hint").textContent = nearby ? "Your town or city, and a venue if you know a good one." : "As much detail as you can.";
    };
    document.querySelectorAll('input[name="reason"]').forEach(function (radio) { radio.addEventListener("change", adapt); });
    adapt();
  }

  // ---------------------------------------------------------------
  // Private pitch page: private.html?id=... asks for an email, and the
  // emailed link (&key=...) opens the pitch. Nothing on the site links here.
  // ---------------------------------------------------------------

  var PRIVATE_KEY_STORE = "private-pitch-keys";

  function postToForms(body) {
    return fetch(FORM_ENDPOINT, { method: "POST", body: JSON.stringify(body) }).then(function (response) { return response.json(); });
  }

  /* The key is moved out of the address bar, so copying the address never shares it.
     It is kept for this tab only, so a reload still works. */
  function privateKey(id) {
    var keys = {};
    try { keys = JSON.parse(sessionStorage.getItem(PRIVATE_KEY_STORE) || "{}"); } catch (error) { keys = {}; }
    if (params.get("key")) {
      keys[id] = params.get("key");
      try { sessionStorage.setItem(PRIVATE_KEY_STORE, JSON.stringify(keys)); } catch (error) { /* private browsing: the key just is not kept */ }
      history.replaceState(null, "", withId("private.html", id));
    }
    return keys[id] || "";
  }

  function fileUrl(file) {
    if (file.url) return file.url;
    var bytes = atob(file.data);
    var array = new Uint8Array(bytes.length);
    for (var i = 0; i < bytes.length; i++) array[i] = bytes.charCodeAt(i);
    return URL.createObjectURL(new Blob([array], { type: file.mimeType }));
  }

  function viewerMessage(text, children) {
    return el("div", { class: "viewer-stage viewer-empty" }, [el("p", { text: text })].concat(children || []));
  }

  /* Fetches the slides or video part by part and joins them into one file. */
  function fetchDeck(request, onPart) {
    var chunks = [];
    function next(part) {
      return postToForms(Object.assign({}, request, { part: part })).then(function (result) {
        if (!result.ok) throw new Error(result.error);
        var bytes = atob(result.data);
        var array = new Uint8Array(bytes.length);
        for (var i = 0; i < bytes.length; i++) array[i] = bytes.charCodeAt(i);
        chunks.push(array);
        var parts = result.parts || 1;
        onPart(part + 1, parts);
        if (part + 1 < parts) return next(part + 1);
        return { name: result.name, mimeType: result.mimeType, url: URL.createObjectURL(new Blob(chunks, { type: result.mimeType })) };
      });
    }
    return next(0);
  }

  function deckMedia(pitch, deck) {
    if (/^video\//.test(deck.mimeType)) return el("video", { class: "viewer-stage", src: fileUrl(deck), controls: "", playsinline: "" });
    if (deck.mimeType === "application/pdf") {
      // Phones show a blank box or one page for a PDF inside a page, so they get a button.
      if (window.matchMedia("(pointer: coarse)").matches) {
        return viewerMessage("The pitch is a set of slides.", [el("a", { class: "btn", href: fileUrl(deck), target: "_blank", rel: "noopener", "data-icon": "arrow", text: "Open the slides" })]);
      }
      return el("iframe", { class: "viewer-stage", src: fileUrl(deck), title: "The pitch for " + pitch.name });
    }
    return viewerMessage("These slides can\u2019t be shown here, so download them to watch.", [
      el("a", { class: "btn", href: fileUrl(deck), download: deck.name, "data-icon": "arrow", text: "Download the slides" })
    ]);
  }

  function isSlideDeck(deck) {
    return deck.mimeType === "application/pdf" || /powerpoint|presentationml/.test(deck.mimeType) || /\.(pdf|pptx?)$/i.test(deck.name || "");
  }

  /* PowerPoint and PDF decks show as slides, like a profile: the form handler sends a PDF
     (converting PowerPoint the first time), and each page is drawn as a picture. */
  function loadPrivateSlides(host, pitch, request) {
    var loader = tileLoader({ word: "LOADING", lines: LOADER_LINES.video, label: "Loading the slides" });
    var loading = el("div", { class: "viewer-stage viewer-loading" }, [loader.el]);
    host.appendChild(loading);
    var slow = window.setTimeout(function () { loader.note("Big decks can take a minute. You don't need to refresh."); }, 15000);
    postToForms(request).then(function (result) {
      if (!result.ok) throw new Error(result.error);
      return pdfToSlides(Uint8Array.from(atob(result.data), function (c) { return c.charCodeAt(0); }));
    }).then(function (urls) {
      if (!urls.length) throw new Error("empty");
      host.textContent = "";
      host.classList.remove("no-thumbs");
      slideViewer({ id: "private", name: pitch.name, slides: urls.length, slideUrls: urls }).forEach(function (part) { host.appendChild(part); });
      addIcons(host);
    }).catch(function () {
      // Fall back to the file itself, as a download.
      host.textContent = "";
      loadDeck(host, pitch, { action: "file", id: request.id, key: request.key, index: request.index });
    }).then(function () { window.clearTimeout(slow); });
  }

  /* The slides or video come in their own request, so the words and photos show first. */
  function loadDeck(host, pitch, request) {
    var loader = tileLoader({ word: "LOADING", lines: LOADER_LINES.video, measured: true, label: "Loading the pitch video or slides" });
    var loading = el("div", { class: "viewer-stage viewer-loading" }, [loader.el]);
    host.appendChild(loading);
    var slow = window.setTimeout(function () { loader.note("Big videos can take a minute. You don't need to refresh."); }, 15000);
    fetchDeck(request, function (done, parts) {
      loader.progress(done, parts, "Part " + Math.min(parts, done + 1) + " of " + parts);
    }).then(function (result) {
      host.replaceChild(deckMedia(pitch, result), loading);
      addIcons(host);
    }).catch(function () {
      host.replaceChild(viewerMessage("We could not load the video or slides here. Refresh the page to try again."), loading);
    }).then(function () { window.clearTimeout(slow); });
  }

  function linkMedia(pitch, link) {
    var embed = embedFor(link);
    if (embed) return el("iframe", { class: "viewer-stage", src: embed, title: "The pitch for " + pitch.name, allowfullscreen: "", loading: "lazy" });
    if (/^https:\/\//.test(link)) return viewerMessage("", [el("a", { class: "btn", href: link, target: "_blank", rel: "noopener noreferrer", text: "Open the pitch" })]);
    return viewerMessage("No slides or video");
  }

  function showPrivatePitch(result, id, key) {
    var photos = (result.photos || []).map(fileUrl);
    var pitch = pitchFromValues(result.values, photos);
    var name = pitch.name || "your friend";
    document.title = "Have you met " + name + "?";
    profileTitle(pitch);
    if (result.deck && isSlideDeck(result.deck)) loadPrivateSlides(byId("media"), pitch, { action: "private-slides", id: id, key: key, index: result.deck.index });
    else if (result.deck) loadDeck(byId("media"), pitch, { action: "file", id: id, key: key, index: result.deck.index });
    else byId("media").appendChild(linkMedia(pitch, String(result.values["pitch-link"] || "")));
    byId("meta").textContent = [pitch.born ? ageOf(pitch) : "", GENDER[pitch.gender], pitch.town, pitch.lookingFor.length ? lookingForText(pitch) : ""].filter(Boolean).join(" \u00B7 ");
    byId("why-title").textContent = "Why " + (pitch.pitcher || "their friend") + " thinks they\u2019re a catch";
    if (pitch.quote) { byId("quote").hidden = false; byId("quote").textContent = "\u201C" + pitch.quote + "\u201D"; }
    writeUp(byId("why"), pitch.why);
    photos.forEach(function (src) { byId("photos").appendChild(el("img", { src: src, alt: "Photo of " + name })); });
    byId("pitch").hidden = false;
    addIcons(byId("pitch"));
  }

  function showGate(id, lead) {
    var gate = byId("gate");
    var form = byId("gate-form");
    var error = byId("gate-error");
    if (lead) byId("gate-lead").textContent = lead;
    gate.hidden = false;
    if (!id) { form.hidden = true; byId("gate-lead").textContent = "This link is not complete. Open it again from the email you were sent."; return; }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = byId("gate-email").value.trim();
      error.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = "Enter your email, like name@email.com."; return; }
      var button = form.querySelector("button");
      button.disabled = true;
      postToForms({ action: "link", id: id, email: email }).then(function (result) {
        if (!result.ok) throw new Error(result.error);
        form.hidden = true;
        byId("gate-sent").hidden = false;
      }).catch(function () {
        button.disabled = false;
        error.textContent = "We could not send that. Check your connection and try again.";
      });
    });
  }

  function renderPrivate() {
    var id = /^[0-9a-f]{32}$/.test(params.get("id") || "") ? params.get("id") : "";
    var key = id && privateKey(id);
    if (!key) { showGate(id); return; }
    var loading = byId("loading");
    var opener = tileLoader({ word: "OPENING", lines: LOADER_LINES.open, label: "Opening the pitch" });
    loading.appendChild(opener.el);
    loading.hidden = false;
    var slow = window.setTimeout(function () { opener.note("Still opening. You don't need to refresh."); }, 15000);
    postToForms({ action: "view", id: id, key: key }).then(function (result) {
      window.clearTimeout(slow);
      loading.hidden = true;
      if (!result.ok) {
        showGate(id, result.error === "missing" ? "This pitch has been removed." : "That link has run out or does not work. Enter your email and we will send you a new one.");
        if (result.error === "missing") byId("gate-form").hidden = true;
        return;
      }
      showPrivatePitch(result, id, key);
    }).catch(function () {
      // A dropped connection, not a bad link: the key is still good, so offer another go.
      window.clearTimeout(slow);
      loading.hidden = true;
      byId("pitch").hidden = true;
      byId("gate").hidden = false;
      byId("gate-form").hidden = true;
      byId("gate").querySelector("h1").textContent = "We could not open the pitch";
      byId("gate-lead").textContent = "Check your connection, then refresh the page to try again. Your link still works.";
    });
  }

  // ---------------------------------------------------------------

  /* The selfie is asked for before the profile is on the site, so the page may only have a name. */
  function setUpSelfieCheck() {
    var pitch = knownPitch();
    if (pitch) { fillNames(pitch); return; }
    var name = (params.get("name") || "").trim().slice(0, 40);
    var title = document.querySelector("h1");
    title.textContent = name ? "One selfie, " + name + ", and you are live" : "One selfie and you are live";
    document.querySelectorAll("[data-pitch-link]").forEach(function (link) { link.hidden = true; });
  }

  var page = document.body.getAttribute("data-page");
  // A profile page with no profile, or one that has been removed, goes to the list.
  if (["profile", "review", "apply", "is-this-you"].indexOf(page) !== -1 && !knownPitch()) {
    window.location.replace("pitches.html");
    return;
  }
  renderChrome();
  if (page === "landing") renderLanding();
  if (page === "home") { renderHome(); setUpFilterToggle(); }
  if (page === "profile") renderProfile();
  if (page === "taken") renderTaken();
  if (page === "events") renderEvents();
  if (page === "event") renderEvent();
  if (page === "thanks") renderThanks();
  if (page === "private") renderPrivate();
  if (page === "pitch-form") setUpPitchForm();
  if (page === "contact") setUpContact();
  if (page === "add-event") setUpEventForm();
  if (["review", "apply", "is-this-you"].indexOf(page) !== -1) fillNames(findPitch());
  if (page === "selfie-check") setUpSelfieCheck();
  addIcons();
  setUpForm();
  setUpPreview();
  setUpPitchIntro(document.querySelector("form.pitch-form"));
})();
