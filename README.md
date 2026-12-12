# BLCC WEB DESIGN 4 - Symphony of Praise line-ups

Bread of Life Christian Church St John. Static HTML, CSS and JavaScript. No server and no build step.

## Open it

Unzip, open the folder, and **double-click `index.html`**. It opens in your browser as a normal local website. Keep the folder together.

## How the test version behaves

- **Saving:** line-ups are saved in your browser only (local storage), so you can add, edit and add notes and see them stay. They are not shared with other people or other browsers yet. That comes with Firebase.
- **Reset:** the footer link "Reset sample line-ups" puts the sample data back.
- **Current line-up:** the line-up with the latest date.
- **Recent line-ups:** the 3 line-ups before the current one. Never more than 3.
- **Notes:** always visible on the current line-up and on the line-up page. On the 3 recent cards they appear when you hover over (or tab to) the card. On touch screens, where there is no hover, they are shown on the card.
- **Add line-up:** for Material and for YouTube, choose Link, Text or Not available. A link must start with http:// or https://.
- **Edit line-up:** use "Edit line-up" on the home page or the line-up page. One line-up per date; a date that is already used is refused.
- **Notes editing:** on the line-up page, "Add a note" or "Edit note". Notes can also be set in the Add or Edit form (up to 500 characters).

## Placeholders to replace

- Logo: `assets/logo-placeholder.svg` (keep the file name).
- Footer address, contact, about text, "Loremipsum" affiliates, Facebook and Messenger links.
- Mission and Vision text (Lorem ipsum).
- Song list and Hymns pages (sample rows).

## Files

- `index.html`, `lineup.html`, `add-lineup.html`, `songs.html`, `hymns.html`
- `css/styles.css` - all styling, colors at the top.
- `js/app.js` - menu, line-up pages, form, notes. The section marked "Store" is the only part that changes when Firebase is added.
- `assets/fonts` - Instrument Serif and Figtree (SIL Open Font License), bundled so it works offline.
