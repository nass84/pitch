# Have you met Gannon?

A site where friends pitch their single friends, and people apply to take them on a date. It goes with the in-person Pitch Your Pals nights. Plain HTML, CSS and JS, to be hosted on GitHub Pages.

This is the grey test version: no colour and no log in. Every form checks its fields, sends them to the owner's Google Apps Script (emails plus photos in Drive), then shows a thanks page. Until the script is deployed, forms skip sending. See `apps-script/SETUP-EMAILS.md`.

## Pages

- `index.html`: the front page. It first asks who the visitor is looking for and a first name, then shows "Have you met <name>?"
- `pitches.html`: the pitches, with filters
- `profile.html?id=gannon`: one profile, with the pitch, reviews and "Apply to date"
- `apply.html?id=gannon`, `review.html?id=gannon`, `pitch-your-friend.html`: the three main forms
- `is-this-you.html?id=gannon`: move a profile to Taken, or remove it
- `selfie-check.html?id=gannon`: where the person pitched adds their selfie
- `taken.html`: people who have met someone
- `events.html`, `event.html?id=valentines-birmingham`, `add-event.html`: Pitch Your Pals nights
- `how-it-works.html`, `privacy.html`, `contact.html`
- `thanks.html?type=...`: one confirmation page for every form
- `emails.html`: test version only, a gallery of the emails each flow triggers

## Changing things

- Profiles and events live in `pitches.js`. Add or edit them there by hand.
- Past events drop off the site on their own, and ages are worked out from the year of birth.
- Each profile and event page makes its own share link and QR code.
- Searching by distance looks postcodes up with postcodes.io, sending only the first half.
- A pitch's slides go in `pitches/<id>/` as `slide-01.png`, `slide-02.png` and so on.
- Colours, fonts and corner sizes are all in the first block of `styles.css`.
- Photos and slides show in grey while testing. Set `--media-filter` to `none` for colour.

## Run it locally

```bash
python3 -m http.server 8734
```

Then open http://localhost:8734.
