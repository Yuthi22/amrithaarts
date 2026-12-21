# Amritha Arts and Development — landing page

A plain HTML + CSS + JavaScript landing page. No Node.js, no build step, no backend.

## Open it

Double-click **`index.html`**. It opens in your browser and everything works (menu, class
popups, gallery, photo viewer).

To view it at `http://localhost:5173` instead (optional), run this in PowerShell; Java is
already installed on this PC:

```powershell
& 'C:\Program Files\Java\jdk-24\bin\jwebserver.exe' -d C:\Amritha -b 127.0.0.1 -p 5173
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | All page content: text, sections, footer, popups |
| `assets/css/style.css` | All styling: colours, fonts, layout, mobile sizes |
| `assets/js/main.js` | Menu, popups, galleries and photo viewer |
| `assets/js/gallery-data.js` | Gallery settings: Google Sheet link, gallery categories, backup photo list |
| `assets/js/gallery.js` | Reads the photo list (Google Sheet) and understands Google Drive links |
| `gallery-check.html` | Checks every gallery photo link (not linked from the site) |
| `gallery-sheet-template.csv` | Starter rows to import into the Google Sheet |
| `assets/images/` | Website photos and gold decorations |
| `assets/fonts/` | Fonts (stored locally, so they work offline) |
| `images/`, `amritha.png` | Your original photos and design — untouched |
| `sitemap.xml` | List of the site's page and photos for Google and Bing |
| `robots.txt` | Tells search engines what to crawl and where the sitemap is |
| `react-version/` | Backup of the earlier React version (needs Node.js). Safe to delete if you don't need it. |

## Common edits

- **Text** — edit it directly in `index.html`.
- **WhatsApp number, LMS link, class popup text** — top of `assets/js/main.js`
  (`WHATSAPP_NUMBER`, `LMS_URL`, `CLASSES`). Every WhatsApp link and button on the page uses `WHATSAPP_NUMBER`
  automatically (the numbers written in `index.html` are only a fallback). Phone (`tel:`) links are in `index.html`.
  "Connect LMS" and both "View Classes" buttons go to `LMS_URL`; the hero "Explore Our Classes"
  button has its own `href` in `index.html`, so update both if the LMS address changes.
- **Floating WhatsApp / Contact Us buttons** (bottom-right of every screen) — the buttons are in the
  "FLOATING BUTTONS" block of `index.html`, just after the footer. The WhatsApp button's ready-made
  message is `WHATSAPP_CHAT_MESSAGE` at the top of `assets/js/main.js`; its "Chat with us" tooltip text is in
  `index.html`. The Contact Us popup is the `contact-dialog` block at the bottom of `index.html`.
- **Facebook / YouTube / Instagram** — in the footer of `index.html`, replace
  `<span class="is-disabled" ...>` with `<a href="YOUR-LINK" target="_blank" rel="noopener noreferrer" aria-label="Facebook">`
  (and the closing `</span>` with `</a>`).
- **Gallery photos** — no code editing: see [Gallery photos](#gallery-photos-google-drive--google-sheet) below.
- **Class timetable** — the poster under the class cards is `assets/images/class-timetable.webp`. To change it, save
  the new poster under the same name (about 1100px wide is plenty), then update the hidden text table right below it
  in `index.html` (the "Class timetable" block), which screen readers and Google read.
- **Hero slideshow** — the slides are in the `hero__slides` block at the top of `index.html`
  (slides 1–4: the cover photos `hero-cover-2, 3, 1, 4.jpg`, slide 5: procession, slide 6: `hero-stage.webp`).
  Slide 1 loads straight away; the others use `data-srcset` so they load after the rest of the page — when you
  reorder slides, move `src`/`srcset`/`fetchpriority="high"` and the `is-active` class to the new first slide.
  Each image stays fully on screen for 8 seconds, with a short fade between them (visitors can also swipe on phones).
  Change the timing with `HERO_INTERVAL` at the top of `assets/js/main.js` (8000 = 8 seconds).
  To add a photo slide, copy one of the cover-photo blocks. Use a web-sized copy of the photo — about 2400px wide
  (~400 KB) plus a 1200px `-sm` copy for phones — not the camera original. Those slides sit on the right and fade into
  cream behind the title; `--pos` / `--pos-mobile` on the image choose which part stays in view.
- **Sitemap** — after changing the page, set `<lastmod>` in `sitemap.xml` to that date. When you add or
  remove photos, add or remove their `<image:image>` line there too.
- **Colours** — the `:root` block near the top of `assets/css/style.css`.
- **After editing a `.css` or `.js` file** — increase the `?v=` number on its link in the `<head>` of
  `index.html` (e.g. `?v=3` → `?v=4`) so visitors' browsers load the new version instead of a cached one.
  `gallery-check.html` links `gallery-data.js` and `gallery.js` too — update the number there as well.

Still cut out of the `amritha.png` mockup: the Arts card photo (`journey-arts.webp`). Replace it with
a real photo by saving a new file under the same name (or update the file name in `index.html`).

## Gallery photos (Google Drive + Google Sheet)

The gallery section has two parts:

- **Events Gallery** — tabs for Wes Ceremony, Concert, Workshop and Events.
- **Everyday Gallery** — daily practice, classes, rehearsals and behind-the-scenes photos.

The photos are listed in a **Google Sheet**. The website reads the sheet each time the page opens, so adding,
changing or removing a row updates the website — no code editing and no re-uploading. Until a sheet is connected,
the website shows the photos listed in `assets/js/gallery-data.js` (also used as a backup if the sheet can't be reached).

Why a Google Sheet: GitHub Pages only serves files — it can't save anything sent to it, so an "admin page" on the
site itself could never keep new photos. A Google Sheet is free, saves changes permanently, works on a phone or
computer, and only people the owner invites can edit it. Each row holds either
one photo's link or the link of a whole Google Drive folder.

### One-time setup (about 5 minutes)

1. **Drive folder** — in Google Drive, create a folder such as "Amritha website photos". Share → General access →
   **Anyone with the link** → **Viewer**. Photos uploaded into this folder are then shared the same way.
2. **Sheet** — create a Google Sheet called "Amritha website gallery". File → Import → Upload
   `gallery-sheet-template.csv` → **Replace current sheet**. This adds the heading row
   (`Gallery`, `Photo link`, `Caption`, `Description (optional)`) and the photos the website shows today.
3. **Dropdown (recommended)** — select column A (below the heading) → Data → Data validation → Dropdown with
   `Wes Ceremony`, `Concert`, `Workshop`, `Events`, `Everyday`.
4. **Share the sheet** — Share → General access → **Anyone with the link** → **Viewer** (the website needs this to
   read it; nobody can edit without an invite). Add the people who manage photos as **Editors** by email.
5. **Connect it** — copy the sheet's link (the address bar or Share → Copy link) into `sheetUrl` at the top of
   `assets/js/gallery-data.js`. Raise the `?v=` number of `gallery-data.js` in `index.html` and `gallery-check.html`,
   then publish the site (see [Putting it online](#putting-it-online)).
6. **Check** — open `gallery-check.html` on the live site. It should say "Reading photos from the Google Sheet".

### Adding a photo

1. Upload the photo into the shared Drive folder.
2. Right-click the photo (on a phone: ⋮) → Share → **Copy link**.
3. In the sheet's next empty row: choose the **Gallery**, paste the **Photo link**, and optionally type a **Caption**
   (shown on the photo) and a **Description** (read aloud by screen readers; the caption is used if empty).
4. Reload the website. Rows lower in the sheet (the newest) appear first in their gallery.

`Gallery` must be `Wes Ceremony`, `Concert`, `Workshop`, `Events` or `Everyday` (`Common` also works).

- **Change** a photo or caption — edit its row.
- **Remove** a photo — delete its row (right-click the row number → Delete row). The file stays in Drive.
- **Order** — move rows up or down; the bottom row of each gallery is shown first.
- **Check the links** — open `gallery-check.html` (e.g. `https://yuthi22.github.io/amrithaarts/gallery-check.html`).
  It lists rows that were skipped and why, and every photo that doesn't load.

### Which links work

- ✓ A link to **one photo**: `https://drive.google.com/file/d/FILE-ID/view?usp=sharing` (also `…/open?id=…`,
  `…/uc?id=…`). The photo must be shared as **Anyone with the link**.
- ✓ A photo already in this website's folder, e.g. `assets/images/gallery-practice.jpg`, or a normal image address.
- ✓ A link to a **whole folder** (`https://drive.google.com/drive/folders/FOLDER-ID`), once
  `gallery-folder.php` is on the Hostinger site (see [Whole folders](#whole-folders) below).
- ✗ Google Photos links, or photos whose sharing is **Restricted**. Google Photos rows are skipped; a photo that
  can't load shows "Photo unavailable".

### Whole folders

One row can show **every photo in a Google Drive folder**: put the folder's link in `Photo link`, choose the
`Gallery`, and optionally add a `Caption` / `Description` (used for every photo in that folder — e.g. "Annual Concert
2026"). Photos are shown in file-name order. To add more later, just upload them into the same folder: no new row
needed. Share the folder as **Anyone with the link — Viewer**; photos inside sub-folders are not included.

A visitor's browser isn't allowed to look inside a Drive folder, so `gallery-folder.php` on the Hostinger site does it:
it reads the folder's public page and gives the gallery the list of photos. No Google key or account is needed.

**Setup (once)**

1. In Hostinger's File Manager, upload `gallery-folder.php` to `public_html`, next to `index.html`.
2. In Google Drive, make one folder per gallery: `Wes Ceremony`, `Concert`, `Workshop`, `Events`, `Everyday`. Share each
   (or the folder they are in) as **Anyone with the link — Viewer**, and add the people who manage photos as Editors.
3. In the Google Sheet, add one row per gallery with that folder's link. Delete the old single-photo rows if those
   photos are now in the folders, otherwise they appear twice.
4. Open `gallery-check.html`: folder rows list each photo "from folder: …", or say exactly what to fix.

**Testing on this PC** — run `php -S localhost:5180` in this folder (needs PHP, e.g. from XAMPP) and open
http://localhost:5180. The site then uses the local `gallery-folder.php`, so nothing has to be on Hostinger.

**Day to day** — add or delete photos in the Drive folder. The website follows after about 30 seconds and a refresh (`FRESH_SECONDS`
in `gallery-folder.php`). To use another folder, change the link in the sheet.

`gallery-folder.php` keeps its last lists in a `gallery-cache` folder that it creates itself; it can be deleted at any
time. If Google can't be reached, the last list is used for up to 7 days. GitHub Pages can't run PHP, so that copy of the
site gets its lists from amrithaarts.lk (`folderListUrl` in `assets/js/gallery-data.js`).

**If it ever stops working** — the folder page isn't an official Google service and could change. The backup is the
official Google Drive API with a free key, which replaces the PHP file as soon as `driveApiKey` is filled in:

1. Open https://console.cloud.google.com/ and accept the terms if asked. No billing account is needed.
2. Click the project picker at the top → **New project** → name it `Amritha website` → **Create**, then select it.
3. **APIs & Services → Library**, search **Google Drive API**, open it and click **Enable**.
4. **APIs & Services → Credentials → Create credentials → API key**. Copy the key (it starts with `AIza`).
5. Click the new key to edit it:
   - **Application restrictions → Websites**, add: `https://yuthi22.github.io/*`, `https://amrithaarts.lk/*`,
     `https://www.amrithaarts.lk/*` and, for testing on this PC, `http://localhost:5173/*`.
   - **API restrictions → Restrict key → Google Drive API**. Click **Save**.
6. Paste the key into `driveApiKey` near the top of `assets/js/gallery-data.js`, raise the `?v=` number of
   `gallery-data.js` in `index.html` and `gallery-check.html`, and publish the site.
7. Open `gallery-check.html`: folder rows list each photo "from folder: …", or say exactly what to fix.

Because of the website restrictions, the key is safe to have in the website's code: it only works on these
addresses and only for the Drive API.

### Good to know

- Google Drive isn't built to be an image host, and it sometimes slows down or refuses when a page asks for many
  photos at once. The site loads 8 photos per gallery at a time (more with "Show more photos"), only when they
  scroll into view, and tries a second Drive address before giving up. If the galleries grow to hundreds of
  photos, a dedicated image host such as Cloudinary is more reliable — the `Photo link` column accepts normal
  image addresses too.
- To rename, add or reorder the event categories, edit `galleries` in `assets/js/gallery-data.js`.

## Putting it online

The site is plain files with no build step, and works on any static host. The one exception is `gallery-folder.php`
(photos from Drive folders), which needs PHP and runs on Hostinger.

**GitHub Pages** (https://yuthi22.github.io/amrithaarts/) publishes the `main` branch of
https://github.com/Yuthi22/amrithaarts. To update it, commit the changed files and push to `main`
(or on github.com: **Add file → Upload files** into the repository). The new version is live a minute or two later
(progress shows in the repository's **Actions** tab). Photos added through the Google Sheet don't need this.

**amrithaarts.lk (Hostinger)** — upload the changed files to `public_html` in Hostinger's File Manager:
`index.html`, `gallery-check.html`, `gallery-folder.php` and the `assets/` folder.
