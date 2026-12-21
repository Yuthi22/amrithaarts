/* Amritha Arts and Development — gallery settings and photos.
   This file only holds data: the page layout lives in index.html / main.js.
   See README.md → "Gallery photos" for the step-by-step guide. */
;(function () {
  'use strict'

  // On this PC (localhost) the site uses its own copy of gallery-folder.php
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)

  window.AMRITHA_GALLERY = {
    /**
     * Link to the Google Sheet that lists the gallery photos (the normal link from the
     * sheet's Share button). While empty, the site shows the `photos` listed below.
     * The sheet must be shared as "Anyone with the link — Viewer".
     */
    sheetUrl: 'https://docs.google.com/spreadsheets/d/12h-yLR-8FnlFXMxYKkjxzAfnoyVGUTgJJxLtObpROwk/edit?usp=sharing',

    /**
     * Address of gallery-folder.php on the Hostinger site (README → "Whole folders"). It lets a
     * row hold a link to a shared Drive folder, and every photo in that folder is shown.
     * The full address is used so the GitHub Pages copy, which can't run PHP, works too.
     */
    folderListUrl: isLocal ? 'gallery-folder.php' : 'https://amrithaarts.lk/gallery-folder.php',

    /**
     * Optional backup for folderListUrl: a Google Drive API key. When filled in, folders are
     * read with the key instead of gallery-folder.php. Normally left empty.
     */
    driveApiKey: '',

    /** true: rows added at the bottom of the sheet appear first on the website. */
    newestFirst: true,

    /**
     * The galleries. `name` is what goes in the sheet's "Gallery" column (capital letters
     * don't matter; `aliases` are also accepted). Galleries with group 'events' become the
     * tabs of the Events Gallery, in this order; 'everyday' is the Everyday Gallery.
     */
    galleries: [
      { id: 'wes-ceremony', name: 'Wes Ceremony', group: 'events', aliases: ['Wes', 'Ves Ceremony', 'Ves'] },
      { id: 'concert', name: 'Concert', group: 'events', aliases: ['Concerts'] },
      { id: 'workshop', name: 'Workshop', group: 'events', aliases: ['Workshops'] },
      { id: 'events', name: 'Events', group: 'events', aliases: ['Event'] },
      { id: 'everyday', name: 'Everyday', group: 'everyday', aliases: ['Common', 'Common Gallery', 'Day to day', 'Daily'] },
    ],

    /**
     * Photos used when no sheet is set (or the sheet can't be reached), in display order.
     * `image` is a Google Drive share link or a file in this website's folder.
     * `position` (optional) chooses which part of the photo stays visible in the square tile.
     */
    photos: [
      { gallery: 'Concert', image: 'assets/images/gallery-stage-trio.jpg', caption: 'Traditional dance on stage', alt: 'Three dancers in traditional costume and silver headdresses performing on a dark stage', position: '62% 50%' },
      { gallery: 'Concert', image: 'assets/images/gallery-solo.jpg', caption: 'Solo performance', alt: 'A solo dancer seated on stage under a spotlight', position: '50% 70%' },
      { gallery: 'Concert', image: 'assets/images/gallery-stage-duo.jpg', caption: 'On stage', alt: 'Two dancers in traditional costume performing on stage', position: '52% 50%' },
      { gallery: 'Events', image: 'assets/images/slgt-runner-up.webp', caption: 'Sri Lanka’s Got Talent – Runners Up', alt: 'Three Kandyan dancers on the Sri Lanka’s Got Talent stage' },
      { gallery: 'Events', image: 'assets/images/hero-procession.jpg', caption: 'Tradition in motion', alt: 'Dancers in traditional costume walking together in procession' },
      { gallery: 'Everyday', image: 'assets/images/gallery-practice.jpg', caption: 'Practice session', alt: 'Students in white practising a dance pose together outdoors' },
      { gallery: 'Everyday', image: 'assets/images/gallery-circle.jpg', caption: 'Learning together', alt: 'Students in white gathered in a circle around their teacher' },
      { gallery: 'Everyday', image: 'assets/images/gallery-ballet-barre.jpg', caption: 'Ballet class', alt: 'Young ballet students in pink practising at the barre', position: '60% 50%' },
      { gallery: 'Everyday', image: 'assets/images/gallery-music.jpg', caption: 'Music & tradition', alt: 'A musician in traditional jewellery playing a stringed instrument', position: '50% 15%' },
    ],
  }
})()
