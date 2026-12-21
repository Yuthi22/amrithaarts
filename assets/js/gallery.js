/* Amritha Arts and Development — gallery data: reads the photo list (Google Sheet or
   gallery-data.js), understands Google Drive links and loads the images.
   Used by main.js (the website) and gallery-check.html (the link checker). */
;(function () {
  'use strict'

  var config = window.AMRITHA_GALLERY || { galleries: [], photos: [] }

  /* ==================================================================
     Google Drive links
     ================================================================== */

  var DRIVE_ID = /^[-\w]{20,}$/

  /** File ID from a Google Drive share link (or a bare ID); '' if it isn't one. */
  function driveFileId(link) {
    var text = String(link || '').trim()
    if (DRIVE_ID.test(text)) return text
    var match =
      text.match(/^https?:\/\/(?:drive|docs)\.google\.com\/(?:a\/[^/]+\/)?file\/d\/([-\w]{20,})/i) ||
      text.match(/^https?:\/\/(?:drive|docs|drive\.usercontent)\.google\.com\/[^#]*[?&]id=([-\w]{20,})/i) ||
      text.match(/^https?:\/\/lh3\.googleusercontent\.com\/d\/([-\w]{20,})/i)
    return match ? match[1] : ''
  }

  /** Folder ID from a Google Drive folder link; '' if it isn't one. */
  function driveFolderId(link) {
    var match = String(link || '')
      .trim()
      .match(/^https?:\/\/drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?folders\/|[^#]*[?&]folderid=)([-\w]{10,})/i)
    return match ? match[1] : ''
  }

  function isDriveFolder(link) {
    return driveFolderId(link) !== ''
  }

  /**
   * Image addresses to try, in order. Google Drive sometimes refuses a request, so a
   * Drive photo has a second address to fall back on before it counts as broken.
   */
  function imageSources(photo, size) {
    if (!photo.driveId) return [photo.src]
    var width = size === 'full' ? 2000 : 800
    return [
      'https://drive.google.com/thumbnail?id=' + photo.driveId + '&sz=w' + width,
      'https://lh3.googleusercontent.com/d/' + photo.driveId + '=w' + width,
    ]
  }

  /**
   * Load a photo into an <img>, trying each address in turn.
   * done(true) once it shows, done(false) if every address failed.
   */
  function loadImage(img, photo, size, done) {
    var sources = imageSources(photo, size)
    var attempt = 0
    var token = {}
    img._galleryLoad = token

    img.onload = function () {
      if (img._galleryLoad !== token) return
      if (done) done(true)
    }
    img.onerror = function () {
      if (img._galleryLoad !== token) return
      attempt += 1
      if (attempt < sources.length) {
        // A short pause gives Drive a moment when it is busy
        setTimeout(function () {
          if (img._galleryLoad === token) img.src = sources[attempt]
        }, 400)
      } else {
        img.removeAttribute('src')
        if (done) done(false)
      }
    }
    if (photo.driveId) img.referrerPolicy = 'no-referrer'
    img.src = sources[0]
  }

  /* ==================================================================
     Galleries and photos
     ================================================================== */

  function simplify(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  }

  function findGallery(name) {
    var key = simplify(name)
    if (!key) return null
    for (var i = 0; i < config.galleries.length; i++) {
      var gallery = config.galleries[i]
      var names = [gallery.name, gallery.id].concat(gallery.aliases || [])
      for (var n = 0; n < names.length; n++) {
        var candidate = simplify(names[n])
        if (key === candidate || key === candidate + 'gallery') return gallery
      }
    }
    return null
  }

  var galleryNames = config.galleries
    .map(function (gallery) {
      return gallery.name
    })
    .join(', ')

  // Crop positions from gallery-data.js, so those photos keep them when listed in the sheet
  var knownPositions = {}
  ;(config.photos || []).forEach(function (photo) {
    if (photo.position) knownPositions[photo.image] = photo.position
  })

  /**
   * Turn one entry ({ gallery, image, caption, alt, position }) into a photo, a folder
   * whose photos still have to be listed, or an explanation of what is wrong with it.
   */
  function toPhoto(entry, row) {
    var link = String(entry.image || '').trim()
    var gallery = findGallery(entry.gallery)
    var folderId = driveFolderId(link)
    var problem = null

    if (!link) problem = 'No photo link.'
    else if (!gallery) problem = 'Unknown gallery “' + String(entry.gallery || '').trim() + '”. Use one of: ' + galleryNames + '.'
    else if (folderId && !config.driveApiKey && !config.folderListUrl) problem = 'Folder links aren’t switched on: set folderListUrl in gallery-data.js (see README → Whole folders).'
    else if (/^https?:\/\/(?:photos\.app\.goo\.gl|photos\.google\.com)/i.test(link)) problem = 'Google Photos links can’t be shown. Upload the photo to Google Drive and use its Drive link.'

    if (!problem && folderId) {
      var albumCaption = String(entry.caption || '').trim()
      return {
        folder: {
          id: folderId,
          gallery: gallery,
          caption: albumCaption,
          alt: String(entry.alt || '').trim() || albumCaption || gallery.name + ' — Amritha Arts and Development',
          link: link,
          row: row,
        },
      }
    }

    var driveId = problem ? '' : driveFileId(link)
    if (!problem && !driveId && /^https?:\/\/(?:drive|docs)\.google\.com\//i.test(link)) {
      problem = 'This Google link isn’t a photo link. In Google Drive, use Share → Copy link on the photo itself.'
    }
    if (!problem && !driveId && !/^https?:\/\//i.test(link) && !/^[\w./ -]+\.(?:jpe?g|png|webp|gif|avif)$/i.test(link)) {
      problem = 'Not a Google Drive photo link.'
    }

    if (problem) return { problem: { row: row, link: link, gallery: entry.gallery || '', reason: problem } }

    var caption = String(entry.caption || '').trim()
    return {
      photo: {
        gallery: gallery.id,
        driveId: driveId,
        src: driveId ? '' : link,
        link: link,
        caption: caption,
        alt: String(entry.alt || '').trim() || caption || gallery.name + ' — Amritha Arts and Development',
        position: entry.position || knownPositions[link] || '',
        row: row,
      },
    }
  }

  /* ==================================================================
     Whole Google Drive folders (folderListUrl or driveApiKey in gallery-data.js)
     ================================================================== */

  function driveError(status, body) {
    var message = (body && body.error && body.error.message) || ''
    if (status === 400 && /api key/i.test(message)) return 'The Google Drive key in gallery-data.js isn’t valid.'
    if (status === 403 && /referer|referrer/i.test(message)) return 'The Google Drive key doesn’t allow this website’s address. Add it under “Website restrictions” for the key in Google Cloud.'
    if (status === 403 && /has not been used|disabled|not enabled/i.test(message)) return 'The Google Drive API isn’t switched on for this key. Enable “Google Drive API” in Google Cloud.'
    if (status === 404) return 'Folder not found. Check the link and that the folder is shared as “Anyone with the link — Viewer”.'
    return 'Google Drive answered with error ' + status + (message ? ': ' + message : '.')
  }

  /** Every photo in a shared Drive folder, sorted by file name. */
  function listFolder(folderId) {
    return config.driveApiKey ? listWithKey(folderId) : listWithPhp(folderId)
  }

  /** Ask gallery-folder.php, which reads the folder's public page (no key needed). */
  function listWithPhp(folderId) {
    return fetch(config.folderListUrl + '?id=' + encodeURIComponent(folderId)).then(function (response) {
      return response
        .json()
        .catch(function () {
          return {}
        })
        .then(function (body) {
          if (body.error) throw new Error(body.error)
          if (!response.ok || !body.files) throw new Error('The folder reader isn’t working. Check that gallery-folder.php is uploaded at ' + config.folderListUrl + '.')
          return body.files
        })
    })
  }

  /** Ask the Google Drive API (needs driveApiKey). */
  function listWithKey(folderId) {
    var files = []
    function page(token) {
      var url =
        'https://www.googleapis.com/drive/v3/files' +
        '?q=' + encodeURIComponent("'" + folderId + "' in parents and mimeType contains 'image/' and trashed = false") +
        '&fields=' + encodeURIComponent('nextPageToken,files(id,name)') +
        '&orderBy=name_natural&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true' +
        '&key=' + encodeURIComponent(config.driveApiKey) +
        (token ? '&pageToken=' + encodeURIComponent(token) : '')
      return fetch(url).then(function (response) {
        return response
          .json()
          .catch(function () {
            return {}
          })
          .then(function (body) {
            if (!response.ok) throw new Error(driveError(response.status, body))
            files = files.concat(body.files || [])
            return body.nextPageToken && files.length < 5000 ? page(body.nextPageToken) : files
          })
      })
    }
    return page('')
  }

  /**
   * Entries → { photos, problems }, in entry order. Folder entries are replaced by the
   * photos inside them (each gets the row's gallery, caption and description).
   */
  function build(entries) {
    var problems = []
    var items = []
    entries.forEach(function (entry) {
      var item = toPhoto(entry, entry.row)
      if (item.problem) problems.push(item.problem)
      else items.push(item)
    })

    return Promise.all(
      items.map(function (item) {
        if (item.photo) return [item.photo]
        var folder = item.folder
        function fail(reason) {
          problems.push({ row: folder.row, link: folder.link, gallery: folder.gallery.name, reason: reason })
          return []
        }
        return listFolder(folder.id).then(
          function (files) {
            if (!files.length) {
              return fail('No photos found in this folder. Check it is shared as “Anyone with the link — Viewer” and that the photos are directly inside it (not in sub-folders).')
            }
            return files.map(function (file) {
              return {
                gallery: folder.gallery.id,
                driveId: file.id,
                src: '',
                link: 'https://drive.google.com/file/d/' + file.id + '/view',
                caption: folder.caption,
                alt: folder.alt,
                position: '',
                row: folder.row,
                fileName: file.name,
              }
            })
          },
          function (error) {
            return fail(error && error.message && error.message !== 'Failed to fetch' ? error.message : config.driveApiKey ? 'Google Drive could not be reached.' : 'The folder reader could not be reached. Check that gallery-folder.php is uploaded at ' + config.folderListUrl + '.')
          },
        )
      }),
    ).then(function (lists) {
      problems.sort(function (a, b) {
        return a.row - b.row
      })
      return { photos: [].concat.apply([], lists), problems: problems }
    })
  }

  /* ==================================================================
     Google Sheet
     ================================================================== */

  /** CSV address for a Google Sheets link; '' if the link isn't one. */
  function sheetCsvUrl(link) {
    var text = String(link || '').trim()
    if (/^https:\/\/docs\.google\.com\/spreadsheets\/.*[?&]output=csv/i.test(text)) return text // "Publish to web" CSV link
    var id = text.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([-\w]{20,})/i)
    if (!id) return ''
    var tab = text.match(/[#?&]gid=(\d+)/)
    return 'https://docs.google.com/spreadsheets/d/' + id[1] + '/gviz/tq?tqx=out:csv&headers=1' + (tab ? '&gid=' + tab[1] : '')
  }

  function parseCsv(text) {
    var rows = []
    var row = []
    var field = ''
    var quoted = false
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i)
      if (quoted) {
        if (c === '"' && text.charAt(i + 1) === '"') {
          field += '"'
          i++
        } else if (c === '"') {
          quoted = false
        } else {
          field += c
        }
      } else if (c === '"') {
        quoted = true
      } else if (c === ',') {
        row.push(field)
        field = ''
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && text.charAt(i + 1) === '\n') i++
        row.push(field)
        rows.push(row)
        row = []
        field = ''
      } else {
        field += c
      }
    }
    if (field || row.length) {
      row.push(field)
      rows.push(row)
    }
    return rows
  }

  /** Sheet rows → entries, matching columns by their heading. */
  function rowsToEntries(rows) {
    var head = (rows[0] || []).map(simplify)
    function column(test) {
      for (var i = 0; i < head.length; i++) if (test(head[i])) return i
      return -1
    }
    var cols = {
      alt: column(function (h) {
        return h.indexOf('alt') === 0 || h.indexOf('description') === 0
      }),
      gallery: column(function (h) {
        return h.indexOf('gallery') === 0 || h.indexOf('category') === 0
      }),
      caption: column(function (h) {
        return h.indexOf('caption') === 0 || h === 'title'
      }),
      image: column(function (h) {
        return /link|url|photo|image/.test(h)
      }),
    }
    if (cols.gallery < 0 || cols.image < 0) {
      var error = new Error('The sheet needs a “Gallery” column and a “Photo link” column in its first row.')
      error.isLayout = true
      throw error
    }

    var entries = []
    rows.slice(1).forEach(function (cells, i) {
      function cell(name) {
        return cols[name] < 0 ? '' : String(cells[cols[name]] || '').trim()
      }
      var entry = { gallery: cell('gallery'), image: cell('image'), caption: cell('caption'), alt: cell('alt'), row: i + 2 }
      if (entry.gallery || entry.image || entry.caption) entries.push(entry)
    })
    return entries
  }

  function fromLocal(note) {
    var entries = (config.photos || []).map(function (photo, i) {
      var entry = Object.create(photo)
      entry.row = i + 1
      return entry
    })
    return build(entries).then(function (result) {
      result.source = 'local'
      if (note) result.sheetError = note
      return result
    })
  }

  /**
   * Load the photo list. Resolves to { source: 'sheet' | 'local', photos, problems, sheetError? }.
   * If the sheet can't be read, the photos in gallery-data.js are used instead.
   */
  function load() {
    if (!config.sheetUrl) return fromLocal()
    var url = sheetCsvUrl(config.sheetUrl)
    if (!url) return fromLocal('The sheetUrl in gallery-data.js is not a Google Sheets link.')

    return fetch(url, { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('Google Sheets answered with error ' + response.status + '.')
        return response.text()
      })
      .then(function (text) {
        if (/^\s*</.test(text)) throw new Error('Google returned a web page instead of the sheet.')
        var entries = rowsToEntries(parseCsv(text))
        if (config.newestFirst) entries.reverse()
        return entries
      })
      .then(
        function (entries) {
          return build(entries).then(function (result) {
            result.source = 'sheet'
            return result
          })
        },
        function (error) {
          var reason = error && error.message && error.message !== 'Failed to fetch' ? error.message : 'The sheet could not be reached.'
          if (window.console) console.warn('Gallery: using the photos in gallery-data.js. ' + reason)
          return fromLocal(error && error.isLayout ? reason : reason + ' Check that the sheet is shared as “Anyone with the link — Viewer”.')
        },
      )
  }

  window.AmrithaGallery = {
    galleries: config.galleries,
    sheetUrl: config.sheetUrl,
    driveFileId: driveFileId,
    driveFolderId: driveFolderId,
    isDriveFolder: isDriveFolder,
    imageSources: imageSources,
    loadImage: loadImage,
    findGallery: findGallery,
    sheetCsvUrl: sheetCsvUrl,
    parseCsv: parseCsv,
    load: load,
  }
})()
