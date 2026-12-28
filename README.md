# AI for Cognitive Health

Add papers, news, events and media in [data/updates.js](data/updates.js). See the [editing guide](UPDATING.md) for examples, photo paths and recovery steps.

Spoken Language Biomarkers for Screening and Monitoring

The website name is separate from the full research title in [Project funding](about.html#funding).

This English-language research site uses static HTML, CSS and classic JavaScript. It includes the project’s fonts, illustrations, photographs, presentation and locally available papers.

## Open the site

Unpack the complete folder before opening [index.html](index.html). Keep `assets`, `data` and `events` beside it. No installation, build step or server is required. External research, video, GitHub and university links need an internet connection.

The site opens in Professional with the theme picker hidden. Saved preferences and old theme links have no effect while the picker is off. To restore all four themes, set `enableThemePicker` to `true` in [theme.js](theme.js) and reload. Set it back to `false` to lock Professional again. Search and filtering run locally.

## Move the site

Extract this edition’s ZIP into the folder you publish. Keep its files together, with `index.html` at the top of that folder. On GitHub Pages, publish the branch and folder containing that file. The same files work at a domain root or under a new repository name. No site address, build command or custom workflow is required.

The browser resolves local files from their relative paths. [Page URLs](page-urls.js) uses the current address for search and sharing when served over HTTP or HTTPS. Some sharing services skip JavaScript and may omit a preview. The site can be copied without an XML sitemap tied to one address.

## Navigation

Under **Research**, visitors can follow **How it works**, **Research achievements** and **Publications**. **Applications & outreach** links to screening app research and the Community study overview, with direct links to screening pilots and community showcases. **Events & awards** includes [media coverage](events.html?category=Media) and the full event archive. The homepage also links directly to the publication library.

Keep the four menu groups in sync with the footer and the [site map](sitemap.html). The search dialog uses the menu headings to label its page results.

## In the media

The homepage cards use the three most recent Media entries marked `featured: true` across the archive and new additions. Use `publisher`, `format`, `date` and an image with descriptive `alt` text. Optional fields include `publisherZh`, `journalist`, `cardTitle` and a space-separated `keywords` string for multilingual search. Keep the English summary in `text` and the original Chinese headline in `chineseTitle`. Use a month when no exact day is available.

The [July 2024 Nature partner feature](https://www.nature.com/articles/d42473-024-00225-w) includes the [original PDF](assets/media/nature-speech-ai.pdf) and separate left and right page images. The local edition opens the PDF in a new tab for viewing or saving. The hosted edition offers a direct download. The optional `pressPdf` field in `data/events.js` records the [publisher PDF](https://www.nature.com/articles/d42473-024-00225-w.pdf), credit, file size, thumbnails and full-size images.

Both articles use locally drawn SVG illustrations. Their publisher links need an internet connection. Keep all media out of the academic paper count.

## Edit content

| Area | Where to edit |
| --- | --- |
| Introduction and research | [Home](index.html), [research achievements](research.html) and [community study](technology.html) |
| Investigators and advisory board | [Team data](data/team.js). Keep names separate from titles. Use `authorNames` only for verified byline variants. |
| Publications | [New additions](data/updates.js) and [original papers](data/publications.js). Preserve the `id` used in links. Check existing DOIs and titles before adding a paper. Keep one entry per work. |
| Research software | [Transfer data](data/transfer.js). Match `paperUrl` to the publication URL. See [software links](UPDATING.md#software-links) for variants and labels. |
| Events | [New additions](data/updates.js) and [original stories](data/events.js). Keep existing slugs stable. |
| Awards | [Award data](data/awards.js). Keep the original `id` for links. Use `startDate` for the date and `date` for the visible wording. |
| Contact | [Contact page](contact.html), [contact card](assets/helen-meng.vcf), project metadata in `index.html`, shared footers and team data. |

Existing HTML copies remain available without scripts. New records require JavaScript. The [editing guide](UPDATING.md) explains how to use the shared story page and test changes locally.

## Before publishing

- Open a nested event, a researcher, a filtered publication search and a gallery. Test the keyboard and narrow screens. A link such as `index.html?theme=academic` should still open in Professional while the picker is off.
- Check that paths match the exact case of the files. Upload the complete static folder and retain the font licences. Configure the host to serve WebP, WOFF2, PDF, vCard and MP4 files with their usual media types.
- Confirm permissions for photographs, presentation materials and paper copies before a new public release.
