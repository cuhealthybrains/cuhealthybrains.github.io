# AI for Cognitive Health

Spoken Language Biomarkers for Screening and Monitoring

The website name is separate from the full research title in [Project funding](about.html#funding).

This English-language research site uses static HTML, CSS and classic JavaScript. It includes the project’s fonts, illustrations, photographs, presentation and locally available papers.

## Open the site

Unpack the complete folder before opening [index.html](index.html). Keep `assets`, `data` and `events` beside it. No installation, build step or server is required. External research, video, GitHub and university links need an internet connection.

Use **Themes** in the header to try Professional, Academic, Startup or Healthy. A `theme` query parameter such as `index.html?theme=academic` selects a specific layout. The site stores the selected theme in this browser when possible. Search and filtering run locally.

## Navigation

Use **Research** for publications and papers with public code. **Applications & outreach** links to screening app research and community activities. **Events & awards** includes [media coverage](events.html?category=Media) and the full event archive. The homepage also links directly to the publication library.

Keep the four menu groups in sync with the footer and the [site map](sitemap.html). The search dialog uses the menu headings to label its page results. The **Papers with public code** menu link opens its own view of the archive. Select **View all publications** to return to the full list.

## In the media

The homepage cards use the three most recent Media entries marked `featured: true` in `data/events.js`. Use `publisher`, `format`, `date` and an image with descriptive `alt` text. Optional fields include `publisherZh`, `journalist`, `cardTitle` and a space-separated `keywords` string for multilingual search. Keep the English summary in `text` and the original Chinese headline in `chineseTitle`. Use a month when no exact day is available.

The [July 2024 Nature partner feature](https://www.nature.com/articles/d42473-024-00225-w) includes the [original PDF](assets/media/nature-speech-ai.pdf) and separate left and right page images. The local edition opens the PDF in a new tab for viewing or saving. The hosted edition offers a direct download. The optional `pressPdf` field in `data/events.js` records the [publisher PDF](https://www.nature.com/articles/d42473-024-00225-w.pdf), credit, file size, thumbnails and full-size images.

Both articles use locally drawn SVG illustrations. Their publisher links need an internet connection. Update the HTML copies in the homepage, archive, site map and event pages when changing this content. Keep all media out of the academic paper count.

## Edit content

| Area | Where to edit |
| --- | --- |
| Introduction and research | [Home](index.html), [research achievements](research.html) and [community study](technology.html) |
| Investigators and advisory board | [Team data](data/team.js). Keep names separate from titles. Use `authorNames` only for verified byline variants. |
| Publications | [Paper data](data/publications.js). Preserve the `id` used in links. Check existing DOIs and titles before adding a paper. Keep one entry per work. |
| Code and community trials | [Transfer data](data/transfer.js). The `paperUrl` value must match the URL of the corresponding publication. |
| Events | [Event data](data/events.js) and the corresponding page in [events](events/). See below. |
| Awards | [Award data](data/awards.js). Keep the original `id` for links. Use `startDate` for the date and `date` for the visible wording. |
| Contact | [Contact page](contact.html), [contact card](assets/helen-meng.vcf), project metadata in `index.html`, shared footers and team data. |

The HTML includes readable copies of the lists, profiles and reports for visitors without scripts. When a record changes, update its HTML copy as well as its data file. Keep introductory text, dates, counts and related links in sync across the homepage and section pages. The header and footer are repeated in each document. Links inside `events/` start with `../` when they point back to the main folder.

### Add an event

1. Copy a similar entry in `data/events.js` and choose a unique, permanent lowercase `slug`. Keep dated events in newest-first order. Use `YYYY-MM` if only the month is known. Leave an unknown date empty. Mark a Media record as `featured` to include it in the homepage selection. Use `postDate` when a report date differs from the activity date.
2. Choose an existing category. For `Community study`, use the format `Pilot` or `Showcase`. Include the Traditional Chinese title when supplied.
3. Place approved images in `assets/events/`. Give each image an accurate description at the same position in `alt`. Smaller `preview`, `stage` and `strip` files are optional. Remove copied paths that do not belong to the new event.
4. Copy a similar HTML page in `events/`. Match its file name and `data-event` to the slug. Update its title, description, sharing metadata, article, image links and neighbouring event links.
5. Add the entry to the static [events list](events.html), [site map](sitemap.html) and [XML site map](sitemap.xml). Check the homepage and Community study if relevant.

## Before publishing

- Open a nested event, a researcher, a filtered publication search and a gallery. Test the keyboard, narrow screens and a second theme.
- Check that paths match the exact case of the files. Upload the complete static folder and retain the font licences. Configure the host to serve WebP, WOFF2, PDF, vCard and MP4 files with their usual media types.
- The canonical URLs, sharing metadata, project data and XML site map use `https://williamcuse.github.io/tbr-website/`. Replace that base address throughout the HTML and XML when moving to another domain. Retain its trailing slash.
- Confirm permissions for photographs, presentation materials and paper copies before a new public release.
