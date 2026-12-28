# Add a paper, news item, event or media story

Make a backup of [data/updates.js](data/updates.js). Open the file in a text editor such as Notepad or VS Code. Keep one master copy with all your previous additions.

1. Copy a record below into the matching list in `data/updates.js`. Put the newest first and separate records with a comma. Keep the square brackets and the `window.siteUpdates` line.
2. Replace every sample value. Save text as UTF-8, use plain double quotes and keep the .js extension. Within a text field, use `\n\n` for a paragraph break and `\"` for a quotation mark.
3. Copy any new photos to `assets/events/` and papers to `assets/papers/`. Use exact filenames with forward slashes. Work with approved local copies for offline use.
4. Double-click [index.html](index.html) or refresh an open page. Look for the new title in its archive, open it and check the pictures, links and filters. No server, HTML editing or export is needed.
5. To update a second edition, copy the complete master `data/updates.js` and the new assets into matching locations in that edition. Keep each edition’s original data files. A local edit does not publish changes to GitHub or update an existing ZIP.

## Paper

Paste this object inside `publications: [ ]`. Replace these fictional details and supply a working PDF path or publisher URL.

```js
{
  id: "sample-paper",
  title: "Sample paper for testing",
  authors: "Example Author",
  venue: "Example Journal",
  year: 2026,
  type: "Journal",
  url: "assets/papers/sample-paper.pdf",
  doi: ""
}
```

Use `Conference` or `Journal`. Give every paper a permanent lowercase ID with hyphens, even if it has no DOI. Include the DOI alone when available. Use the official byline and check for an existing entry. Duplicate IDs, titles and DOIs are skipped. For papers in the same year the first new entry is listed first.

## Software links

The Software filter automatically includes papers with a public repository. Keep the paper type as Conference or Journal. A paper with two repositories counts as one paper and two repositories.

Add one record per repository in [data/transfer.js](data/transfer.js). Copy the paper’s exact `url` into `paperUrl` and put the official GitHub page in `url`. Multiple repositories for one paper share its `paperUrl`. Keep one citation in the publications list.

By default the link reads “Source code”. Use the optional `label` field for a more specific description such as “CU-MARVEL code” or “Related code”. If a repository becomes inaccessible, set `unavailable` to `true` to offer an email enquiry. Check the links on the paper and update its copy in [publications.html](publications.html) for readers without JavaScript.

## News, events and media

Paste one object per story inside `events: [ ]`. Here is a fictional interview.

```js
{
  slug: "sample-interview",
  title: "Sample interview",
  category: "Media",
  format: "Magazine interview",
  publisher: "Example Magazine",
  date: "2026-11",
  text: "Replace this text with the story.",
  images: ["assets/events/sample-interview.webp"],
  alt: ["A microphone on a recording desk"],
  links: [],
  featured: true
}
```

- Give each story a short permanent `slug` using lowercase letters, numbers and hyphens. Never reuse another story’s slug. Keep `story` reserved for the shared page.
- Use `YYYY-MM-DD`, `YYYY-MM` or an empty string if undated. Keep `text` as plain text. Optional `chineseTitle`, `publisherZh` and `keywords` support Traditional Chinese.
- For a gallery, add multiple paths to `images` and matching descriptions to `alt` in the same order. With no photos, set both lists to `[]`. A featured media card needs a publisher, date and photo. The homepage shows the three most recent eligible features.
- To credit a photo in a gallery, see `photoCredits` in the `mos-shopping-showcase` record in [data/events.js](data/events.js). Use the exact local image path as the key. Give the source’s name and HTTPS profile link in `name` and `source`, and the original photo link and its text in `url` and `label`. When several photos share a source, list the other image paths in `also` as in the Fo Tan pilot entry. Photo numbers follow the gallery order.
- A source link looks like `{label: "Read the interview", url: "https://example.org/article"}` inside the `links` list. Use a full website address or an asset path. For a press PDF with page previews see the existing Nature record’s `pressPdf` field in [data/events.js](data/events.js).
- For a workshop, change `category` to `"Workshops & seminars"` and `format` to `"Workshop"`. Remove `publisher` and `featured` for a regular workshop. Other archive categories include `Talks & lectures`, `Conferences & symposia`, `Exhibitions & visits` and `Community study`. For a community report, choose the format `Pilot` or `Showcase`.
- Open the story from its archive. Copy its address from the hosted edition to share publicly. A local file link only works on your computer.

## Corrections and recovery

For a new entry, correct it in place in `data/updates.js`. Leave the ID or slug unchanged to preserve links. Existing publications and stories remain in [data/publications.js](data/publications.js) and [data/events.js](data/events.js). Keep differences between editions when correcting those original records.

If new entries disappear, restore the backup, then try one change at a time. Check for a missing comma, quote or bracket. The browser console shows file or record warnings. An invalid record is skipped. If the JavaScript file itself is unreadable the original archive still opens.

New records require JavaScript. The on-site views read the data when opened. Existing HTML copies for readers without JavaScript and link previews do not automatically refresh. New stories may show a generic preview when shared.
