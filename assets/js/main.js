/* Amritha Arts and Development — landing page behaviour.
   Plain JavaScript: no frameworks, no build step, nothing to install. */
;(function () {
  'use strict'

  /* ==================================================================
     Settings you can edit
     ================================================================== */

  /**
   * WhatsApp number in international format, digits only. Every WhatsApp link and button on the
   * page uses this number (the numbers written in index.html are only a fallback).
   */
  var WHATSAPP_NUMBER = '94717770071'

  /** Message filled in when a visitor taps the floating WhatsApp button. */
  var WHATSAPP_CHAT_MESSAGE = 'Hello! I’m interested in your services. Could you please provide more information?'

  /** Paste the student LMS address here. While empty, "Connect LMS" shows a "coming soon" notice. */
  var LMS_URL = 'https://lms.amrithaarts.lk'

  /** How long each hero image stays fully on screen, in milliseconds (8000 = 8 seconds). */
  var HERO_INTERVAL = 8000

  /** Length of the fade between hero images (matches the 1.1s in style.css). */
  var HERO_FADE = 1100

  /** Text shown in the "View Classes" popup. */
  var CLASSES = {
    eastern: {
      title: 'Eastern',
      image: 'assets/images/class-eastern.jpg',
      imagePosition: '60% 20%',
      imageAlt: 'Eastern dancer in a red and gold costume performing a graceful pose',
      medium: 'Sinhala & English',
      ages: '3 – 18',
      agesNote: 'After A/L, Adults & Teachers',
      intro:
        'Discover the grace, rhythm and storytelling of Eastern dance. Students build a strong foundation in Sri Lankan traditional dance through theory, practical training and exam-focused paper classes.',
      modules: {
        theory: {
          summary:
            'Understand the history, principles and terminology behind Eastern dance and the cultural background of each form.',
          points: ['History & cultural background', 'Rhythm, terminology and principles', 'Knowledge behind each dance form'],
        },
        practical: {
          summary:
            'Guided practice in posture, footwork, hand gestures and expression, progressing to complete dance items and stage performance.',
          points: ['Posture, footwork & hand gestures', 'Complete dance items', 'Rehearsals & stage performance'],
        },
        paper: {
          summary: 'Focused written-paper practice and revision that prepares students confidently for their examinations.',
          points: ['Past-paper practice', 'Model answers & revision', 'Exam preparation'],
        },
      },
    },
    ballet: {
      title: 'Ballet',
      image: 'assets/images/class-ballet.jpg',
      imagePosition: '10% 20%',
      imageAlt: 'Ballerina in a white tutu performing an arabesque',
      medium: 'Sinhala & English',
      ages: '3 – 18',
      agesNote: 'After A/L, Adults & Teachers',
      intro:
        'Develop poise, strength and musicality through classical ballet. Lessons combine technique, theory and written practice in a supportive, encouraging environment.',
      modules: {
        theory: {
          summary: 'Learn ballet history, French terminology and the principles behind correct technique.',
          points: ['Ballet history & terminology', 'Technique principles', 'Music and rhythm awareness'],
        },
        practical: {
          summary: 'Barre and centre work that builds posture, flexibility and control, leading to choreographed pieces.',
          points: ['Barre & centre work', 'Turns, jumps & flexibility', 'Choreography & performance'],
        },
        paper: {
          summary: 'Structured written-paper practice and revision for ballet theory examinations.',
          points: ['Past-paper practice', 'Model answers & revision', 'Exam preparation'],
        },
      },
    },
  }

  /* ==================================================================
     Helpers
     ================================================================== */

  var TABS = ['theory', 'practical', 'paper']
  // In page order: the menu highlights the last of these whose top has scrolled past
  var SECTIONS = ['home', 'classes', 'about', 'gallery', 'contact']
  var root = document.documentElement

  function $(selector, scope) {
    return (scope || document).querySelector(selector)
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector))
  }

  function whatsappLink(message) {
    var base = 'https://wa.me/' + WHATSAPP_NUMBER
    return message ? base + '?text=' + encodeURIComponent(message) : base
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    })
  }

  function icon(name, strokeWidth) {
    var style = strokeWidth ? ' style="--sw: ' + strokeWidth + '"' : ''
    return '<svg class="icon"' + style + ' viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><use href="#i-' + name + '" /></svg>'
  }

  function restartAnimation(el) {
    el.style.animation = 'none'
    void el.offsetWidth
    el.style.animation = ''
  }

  /* ==================================================================
     WhatsApp links: point every wa.me link at WHATSAPP_NUMBER, keeping its
     message. The floating button (data-whatsapp-chat) gets WHATSAPP_CHAT_MESSAGE.
     ================================================================== */

  $$('a[href^="https://wa.me/"]').forEach(function (link) {
    var message = link.hasAttribute('data-whatsapp-chat')
      ? WHATSAPP_CHAT_MESSAGE
      : new URL(link.href).searchParams.get('text')
    link.href = whatsappLink(message)
  })

  /* ==================================================================
     Header: solid background after scrolling + highlight current section
     ================================================================== */

  var header = $('.site-header')
  var navLinks = $$('.main-nav a, .mobile-menu nav a')
  var activeSection = ''

  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 24)
  }

  function updateActiveSection() {
    var current = SECTIONS[0]
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) {
      current = SECTIONS[SECTIONS.length - 1]
    } else {
      var line = 120 + window.innerHeight * 0.25
      SECTIONS.forEach(function (id) {
        var el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      })
    }
    if (current === activeSection) return
    activeSection = current
    navLinks.forEach(function (link) {
      var on = link.getAttribute('href') === '#' + current
      link.classList.toggle('is-active', on)
      if (on) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }

  var scrollQueued = false
  window.addEventListener(
    'scroll',
    function () {
      if (scrollQueued) return
      scrollQueued = true
      requestAnimationFrame(function () {
        scrollQueued = false
        updateHeader()
        updateActiveSection()
      })
    },
    { passive: true },
  )
  window.addEventListener('resize', updateActiveSection)
  updateHeader()
  updateActiveSection()

  /* ==================================================================
     Hero slideshow
     ================================================================== */

  var heroSlides = $$('.hero__slide')
  var heroPause = $('.hero__pause')
  var heroIndex = 0
  var heroTimer = null
  var heroPaused = false

  // Photos of the later slides (data-srcset) start downloading once the rest of the page has loaded
  window.addEventListener('load', function () {
    $$('.hero img[data-srcset]').forEach(function (img) {
      img.srcset = img.getAttribute('data-srcset')
      img.removeAttribute('data-srcset')
    })
  })

  function showHeroSlide(i) {
    var next = (i + heroSlides.length) % heroSlides.length
    if (next === heroIndex) return
    var prev = heroSlides[heroIndex]

    heroSlides.forEach(function (slide) {
      slide.classList.remove('was-active')
    })
    // Keep the old image visible underneath while the new one fades in
    prev.classList.remove('is-active')
    prev.classList.add('was-active')
    prev.setAttribute('aria-hidden', 'true')
    heroSlides[next].classList.add('is-active')
    heroSlides[next].removeAttribute('aria-hidden')

    heroIndex = next
    setTimeout(function () {
      prev.classList.remove('was-active')
    }, 1200)
  }

  // Each image stays fully visible for HERO_INTERVAL. After a change, the count
  // starts once the new image has finished fading in (afterFade = true).
  function scheduleHero(afterFade) {
    clearTimeout(heroTimer)
    if (heroPaused || document.hidden || heroSlides.length < 2) return
    heroTimer = setTimeout(function () {
      showHeroSlide(heroIndex + 1)
      scheduleHero(true)
    }, HERO_INTERVAL + (afterFade === true ? HERO_FADE : 0))
  }

  function setHeroPaused(paused) {
    heroPaused = paused
    heroPause.setAttribute('aria-pressed', String(paused))
    heroPause.textContent = paused ? 'Play slideshow' : 'Pause slideshow'
    scheduleHero()
  }

  if (heroSlides.length > 1) {
    var hero = $('.hero')

    // Hidden button for keyboard users (appears when they press Tab)
    heroPause.addEventListener('click', function () {
      setHeroPaused(!heroPaused)
    })

    // Stop while the browser tab is in the background
    document.addEventListener('visibilitychange', function () {
      scheduleHero()
    })

    // Swipe left / right on touch screens
    var heroTouch = null
    hero.addEventListener(
      'touchstart',
      function (e) {
        heroTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      },
      { passive: true },
    )
    hero.addEventListener(
      'touchend',
      function (e) {
        if (!heroTouch) return
        var dx = e.changedTouches[0].clientX - heroTouch.x
        var dy = e.changedTouches[0].clientY - heroTouch.y
        heroTouch = null
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          showHeroSlide(heroIndex + (dx < 0 ? 1 : -1))
          scheduleHero(true)
        }
      },
      { passive: true },
    )

    // Start the first 8 seconds only once the first image has actually loaded
    var firstHeroImage = heroSlides[0].querySelector('img')
    var startHero = function () {
      setHeroPaused(heroPaused)
    }
    if (firstHeroImage && !firstHeroImage.complete) {
      firstHeroImage.addEventListener('load', startHero, { once: true })
      firstHeroImage.addEventListener('error', startHero, { once: true })
    } else {
      startHero()
    }
  }

  /* ==================================================================
     Principal bio: See More / See Less
     ================================================================== */

  var bio = $('.principal__bio')
  var bioText = $('#principal-bio-text')
  var bioToggle = $('.principal__toggle')

  if (bio && bioText && bioToggle) {
    // Hide the button if the whole bio already fits in the preview
    var checkBioLength = function () {
      if (bio.classList.contains('is-expanded')) return
      bio.classList.remove('is-short')
      bio.classList.toggle('is-short', bioText.scrollHeight <= bioText.clientHeight + 4)
    }

    bioToggle.addEventListener('click', function () {
      var open = !bio.classList.contains('is-expanded')
      if (open) {
        // Animate up to the full height, then let it size itself freely
        bioText.style.maxHeight = bioText.scrollHeight + 'px'
        bio.classList.add('is-expanded')
        var done = function (e) {
          if (e.propertyName !== 'max-height') return
          bioText.removeEventListener('transitionend', done)
          if (bio.classList.contains('is-expanded')) bioText.style.maxHeight = 'none'
        }
        bioText.addEventListener('transitionend', done)
      } else {
        // Animate from the current height back down to the preview
        bioText.style.maxHeight = bioText.scrollHeight + 'px'
        void bioText.offsetHeight
        bio.classList.remove('is-expanded')
        bioText.style.maxHeight = ''
        // Keep the button in view after the text folds up
        var top = bio.getBoundingClientRect().top
        if (top < 90) window.scrollTo({ top: window.scrollY + top - 110, behavior: 'smooth' })
      }
      bioToggle.setAttribute('aria-expanded', String(open))
      bioToggle.textContent = open ? 'See Less' : 'See More'
    })

    checkBioLength()
    window.addEventListener('resize', checkBioLength)
  }

  /* ==================================================================
     Mobile menu
     ================================================================== */

  var menu = $('#mobile-menu')
  var menuToggle = $('.menu-toggle')

  function isMenuOpen() {
    return menu.classList.contains('is-open')
  }

  function setMenu(open, restoreFocus) {
    menu.classList.toggle('is-open', open)
    if (open) menu.removeAttribute('inert')
    else menu.setAttribute('inert', '')
    menuToggle.setAttribute('aria-expanded', String(open))
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    root.classList.toggle('is-locked', open)
    if (open) $('.mobile-menu__close', menu).focus()
    else if (restoreFocus) menuToggle.focus()
  }

  menuToggle.addEventListener('click', function () {
    setMenu(!isMenuOpen())
  })

  $$('[data-close-menu]', menu).forEach(function (el) {
    el.addEventListener('click', function () {
      setMenu(false, true)
    })
  })

  // Links close the menu, then the browser scrolls to the section
  $$('a[href^="#"]', menu).forEach(function (link) {
    link.addEventListener('click', function () {
      setMenu(false)
    })
  })

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMenuOpen()) setMenu(false, true)
  })

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024 && isMenuOpen()) setMenu(false)
  })

  /* ==================================================================
     Fade sections in as they scroll into view
     ================================================================== */

  if ('IntersectionObserver' in window) {
    root.classList.add('reveal-ready')
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    )
    $$('[data-reveal]').forEach(function (el) {
      revealObserver.observe(el)
    })
  }

  /* ==================================================================
     Popups (native <dialog>: Escape closes, focus is kept inside)
     ================================================================== */

  function openDialog(dialog) {
    if (!dialog.open) dialog.showModal()
  }

  $$('dialog.modal').forEach(function (dialog) {
    // A click on the dialog element itself is a click on the dark backdrop
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close()
    })
    $$('[data-close]', dialog).forEach(function (button) {
      button.addEventListener('click', function () {
        dialog.close()
      })
    })
  })

  /* ---------- Class details ---------- */

  var classDialog = $('#class-dialog')
  var classPanel = $('#class-panel')
  var tabButtons = $$('.class-tab', classDialog)
  var currentClass = 'eastern'
  var currentTab = 'theory'

  function field(name) {
    return $('[data-field="' + name + '"]', classDialog)
  }

  function showTab(tab, moveFocus) {
    var info = CLASSES[currentClass]
    var module = info.modules[tab]
    currentTab = tab

    tabButtons.forEach(function (button) {
      var on = button.getAttribute('data-tab') === tab
      button.classList.toggle('is-active', on)
      button.setAttribute('aria-selected', String(on))
      button.tabIndex = on ? 0 : -1
      if (on && moveFocus) button.focus()
    })

    classPanel.setAttribute('aria-labelledby', 'tab-' + tab)
    field('summary').textContent = module.summary
    field('points').innerHTML = module.points
      .map(function (point) {
        return '<li>' + icon('check', 2.2) + ' ' + escapeHtml(point) + '</li>'
      })
      .join('')
    restartAnimation(classPanel)

    field('whatsapp').href = whatsappLink(
      'Hello Amritha Arts and Development, I would like to know more about the ' + info.title + ' ' + tab + ' classes.',
    )
  }

  function openClass(id, tab) {
    var info = CLASSES[id]
    if (!info) return
    currentClass = id
    field('image').src = info.image
    field('image').alt = info.imageAlt
    field('image').style.objectPosition = info.imagePosition || ''
    field('title').textContent = info.title
    field('intro').textContent = info.intro
    field('medium').textContent = info.medium
    field('ages').textContent = info.ages
    field('agesNote').textContent = info.agesNote
    showTab(tab || 'theory', false)
    classDialog.scrollTop = 0
    openDialog(classDialog)
    if (tab && tab !== 'theory') $('#tab-' + tab).focus()
  }

  tabButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      showTab(button.getAttribute('data-tab'))
    })
  })

  $('.class-tabs', classDialog).addEventListener('keydown', function (e) {
    var i = TABS.indexOf(currentTab)
    var next = null
    if (e.key === 'ArrowRight') next = TABS[(i + 1) % TABS.length]
    if (e.key === 'ArrowLeft') next = TABS[(i - 1 + TABS.length) % TABS.length]
    if (e.key === 'Home') next = TABS[0]
    if (e.key === 'End') next = TABS[TABS.length - 1]
    if (next) {
      e.preventDefault()
      showTab(next, true)
    }
  })

  /* ---------- Photo viewer ---------- */

  var gallery = window.AmrithaGallery
  var lightbox = $('#lightbox')
  var lbFigure = $('.lightbox__figure', lightbox)
  var lbImage = $('img', lbFigure)
  var lbCaption = $('.lightbox__caption', lightbox)
  var lbCount = $('.lightbox__count', lightbox)
  var lbStrip = $('.lightbox__strip', lightbox)
  var lbPhotos = []
  var stripButtons = []
  var photoIndex = 0

  /** Load a photo into an <img>. `holder` gets is-loaded, or is-broken if the photo can't be shown. */
  function showImage(img, photo, size, holder) {
    holder.classList.remove('is-loaded', 'is-broken')
    img.style.objectPosition = photo.position || ''
    gallery.loadImage(img, photo, size, function (ok) {
      holder.classList.add(ok ? 'is-loaded' : 'is-broken')
    })
  }

  // The viewer shows one list at a time: the gallery (or event category) it was opened from
  function setViewerPhotos(list) {
    lbPhotos = list
    lightbox.classList.toggle('is-single', list.length < 2)
    lbStrip.innerHTML = list
      .map(function (photo, i) {
        return (
          '<li><button type="button" class="lightbox__thumb" data-index="' + i + '" aria-label="Show photo ' + (i + 1) +
          (photo.caption ? ': ' + escapeHtml(photo.caption) : '') + '"><img alt="" loading="lazy" /></button></li>'
        )
      })
      .join('')
    stripButtons = $$('.lightbox__thumb', lbStrip)
    stripButtons.forEach(function (button, i) {
      showImage($('img', button), list[i], 'thumb', button)
    })
  }

  function showPhoto(i) {
    if (!lbPhotos.length) return
    photoIndex = (i + lbPhotos.length) % lbPhotos.length
    var photo = lbPhotos[photoIndex]
    lbImage.alt = photo.alt
    showImage(lbImage, photo, 'full', lbFigure)
    lbCaption.textContent = photo.caption
    lbCount.textContent = lbPhotos.length > 1 ? photoIndex + 1 + ' / ' + lbPhotos.length : ''
    restartAnimation(lbFigure)

    stripButtons.forEach(function (button, n) {
      var on = n === photoIndex
      button.classList.toggle('is-active', on)
      if (on) {
        button.setAttribute('aria-current', 'true')
        lbStrip.scrollTo({ left: button.offsetLeft - lbStrip.clientWidth / 2 + button.offsetWidth / 2, behavior: 'smooth' })
      } else {
        button.removeAttribute('aria-current')
      }
    })
  }

  function openViewer(list, i) {
    setViewerPhotos(list)
    showPhoto(i)
    openDialog(lightbox)
  }

  function stepPhoto(step) {
    if (lbPhotos.length > 1) showPhoto(photoIndex + step)
  }

  $$('[data-step]', lightbox).forEach(function (button) {
    button.addEventListener('click', function () {
      stepPhoto(Number(button.getAttribute('data-step')))
    })
  })

  lbStrip.addEventListener('click', function (e) {
    var button = e.target.closest('[data-index]')
    if (button) showPhoto(Number(button.getAttribute('data-index')))
  })

  lightbox.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') stepPhoto(1)
    if (e.key === 'ArrowLeft') stepPhoto(-1)
  })

  // Swipe left / right on touch screens
  var swipeStartX = null
  var stage = $('.lightbox__stage', lightbox)
  stage.addEventListener('pointerdown', function (e) {
    swipeStartX = e.clientX
  })
  stage.addEventListener('pointerup', function (e) {
    if (swipeStartX === null) return
    var dx = e.clientX - swipeStartX
    swipeStartX = null
    if (Math.abs(dx) > 50) stepPhoto(dx < 0 ? 1 : -1)
  })

  /* ==================================================================
     Photo galleries: Events (one tab per category) and Everyday.
     The photo list comes from gallery.js (Google Sheet or gallery-data.js).
     ================================================================== */

  /** Photos shown at first, and added by each "Show more photos" click. */
  var PAGE_SIZE = 8
  var LOTUS = '<svg class="icon lotus" viewBox="0 0 48 32" aria-hidden="true"><use href="#i-lotus" /></svg>'

  /**
   * A reusable photo grid inside `panel`. show(photos, emptyTitle, emptyText) fills it;
   * clicking a photo opens the viewer with this grid's photos.
   */
  function createPhotoGrid(panel) {
    panel.innerHTML =
      '<ul class="photo-grid"></ul>' +
      '<div class="photo-gallery__empty" hidden>' + LOTUS + '<h3></h3><p></p></div>' +
      '<div class="photo-gallery__more" hidden><button type="button" class="btn btn-outline">Show more photos</button></div>'

    var grid = $('.photo-grid', panel)
    var empty = $('.photo-gallery__empty', panel)
    var more = $('.photo-gallery__more', panel)
    var list = []
    var shown = 0

    function card(photo, i) {
      return (
        '<li style="--i: ' + (i % PAGE_SIZE) + '"><button type="button" class="photo-card" data-index="' + i + '" aria-label="View photo: ' +
        escapeHtml(photo.caption || photo.alt) + '"><img alt="' + escapeHtml(photo.alt) + '" loading="lazy" decoding="async" />' +
        '<span class="photo-card__fallback">' + LOTUS + 'Photo unavailable</span>' +
        (photo.caption ? '<span class="photo-card__caption">' + escapeHtml(photo.caption) + '</span>' : '') +
        '<span class="photo-card__zoom" aria-hidden="true">' + icon('expand', 1.8) + '</span></button></li>'
      )
    }

    function showMore() {
      var start = shown
      shown = Math.min(list.length, shown + PAGE_SIZE)
      grid.insertAdjacentHTML('beforeend', list.slice(start, shown).map(function (photo, n) {
        return card(photo, start + n)
      }).join(''))
      $$('.photo-card', grid).slice(start).forEach(function (button) {
        showImage($('img', button), list[Number(button.getAttribute('data-index'))], 'thumb', button)
      })
      more.hidden = shown >= list.length
    }

    grid.addEventListener('click', function (e) {
      var button = e.target.closest('.photo-card[data-index]')
      if (button) openViewer(list, Number(button.getAttribute('data-index')))
    })
    $('button', more).addEventListener('click', showMore)

    return {
      loading: function () {
        grid.innerHTML = new Array(5).join('<li><span class="photo-card photo-card--skeleton"></span></li>')
      },
      show: function (photos, emptyTitle, emptyText) {
        list = photos
        shown = 0
        grid.innerHTML = ''
        empty.hidden = photos.length > 0
        $('h3', empty).textContent = emptyTitle
        $('p', empty).textContent = emptyText
        more.hidden = true
        showMore()
      },
    }
  }

  function photosIn(photos, galleryIds) {
    return photos.filter(function (photo) {
      return galleryIds.indexOf(photo.gallery) !== -1
    })
  }

  function idsInGroup(group) {
    return gallery.galleries
      .filter(function (item) {
        return item.group === group
      })
      .map(function (item) {
        return item.id
      })
  }

  /* ---------- Events gallery: category tabs ---------- */

  var eventsRoot = $('#events-gallery')
  var eventsTabs = $('.photo-gallery__tabs', eventsRoot)
  var eventsPanel = $('.photo-gallery__panel', eventsRoot)
  var eventsGrid = createPhotoGrid(eventsPanel)
  var categories = gallery.galleries.filter(function (item) {
    return item.group === 'events'
  })
  var eventPhotos = {}
  var currentCategory = ''
  var switchTimer = null

  eventsTabs.innerHTML = categories
    .map(function (item) {
      return (
        '<button type="button" role="tab" class="class-tab gallery-tab" id="events-tab-' + item.id + '" data-category="' + item.id +
        '" aria-controls="events-panel" aria-selected="false" tabindex="-1">' + escapeHtml(item.name) + '<span class="gallery-tab__count"></span></button>'
      )
    })
    .join('')
  var categoryTabs = $$('.gallery-tab', eventsTabs)

  function showCategory(id, moveFocus, animate) {
    var item = categories.filter(function (c) {
      return c.id === id
    })[0]
    if (!item || (id === currentCategory && animate)) return
    currentCategory = id

    categoryTabs.forEach(function (tab) {
      var on = tab.getAttribute('data-category') === id
      tab.classList.toggle('is-active', on)
      tab.setAttribute('aria-selected', String(on))
      tab.tabIndex = on ? 0 : -1
      if (on && moveFocus) tab.focus()
    })
    eventsPanel.setAttribute('aria-labelledby', 'events-tab-' + id)

    function fill() {
      eventsGrid.show(eventPhotos[id] || [], 'Photos coming soon', item.name + ' photos will appear here soon. Please check back later.')
      eventsPanel.classList.remove('is-leaving')
    }
    clearTimeout(switchTimer)
    if (animate) {
      // Fade the old photos out, then bring the new ones in
      eventsPanel.classList.add('is-leaving')
      switchTimer = setTimeout(fill, 200)
    } else {
      fill()
    }
  }

  eventsTabs.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-category]')
    if (tab) showCategory(tab.getAttribute('data-category'), false, true)
  })

  eventsTabs.addEventListener('keydown', function (e) {
    var i = categoryTabs.indexOf(document.activeElement)
    var next = null
    if (e.key === 'ArrowRight') next = categoryTabs[(i + 1) % categoryTabs.length]
    if (e.key === 'ArrowLeft') next = categoryTabs[(i - 1 + categoryTabs.length) % categoryTabs.length]
    if (e.key === 'Home') next = categoryTabs[0]
    if (e.key === 'End') next = categoryTabs[categoryTabs.length - 1]
    if (next) {
      e.preventDefault()
      showCategory(next.getAttribute('data-category'), true, true)
    }
  })

  /* ---------- Everyday gallery ---------- */

  var everydayGrid = createPhotoGrid($('.photo-gallery__panel', $('#everyday-gallery')))

  /* ---------- Fill both galleries once the photo list has loaded ---------- */

  eventsGrid.loading()
  everydayGrid.loading()

  gallery.load().then(function (data) {
    categories.forEach(function (item, n) {
      eventPhotos[item.id] = photosIn(data.photos, [item.id])
      $('.gallery-tab__count', categoryTabs[n]).textContent = eventPhotos[item.id].length || ''
    })
    // Open on the first category that has photos
    var first = categories.filter(function (item) {
      return eventPhotos[item.id].length
    })[0] || categories[0]
    if (first) showCategory(first.id, false, false)

    everydayGrid.show(
      photosIn(data.photos, idsInGroup('everyday')),
      'Photos coming soon',
      'Everyday moments from our classes and rehearsals will appear here soon.',
    )
  })

  /* ---------- Connect LMS ---------- */

  var lmsDialog = $('#lms-dialog')

  function connectLms() {
    if (isMenuOpen()) setMenu(false)
    if (LMS_URL) window.location.href = LMS_URL
    else openDialog(lmsDialog)
  }

  /* ---------- Contact Us ---------- */

  var contactDialog = $('#contact-dialog')

  /* ---------- Buttons that open popups ---------- */

  // A photo button on the page (e.g. the achievement photo) opens its own image in the viewer;
  // data-open-photo holds the caption
  function openSinglePhoto(button) {
    var img = $('img', button)
    openViewer([{ src: img.getAttribute('src'), alt: img.alt, caption: button.getAttribute('data-open-photo') }], 0)
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-open-class], [data-open-photo], [data-open-lms], [data-open-contact]')
    if (!trigger) return
    if (trigger.hasAttribute('data-open-class')) openClass(trigger.getAttribute('data-open-class'), trigger.getAttribute('data-tab'))
    else if (trigger.hasAttribute('data-open-photo')) openSinglePhoto(trigger)
    else if (trigger.hasAttribute('data-open-contact')) openDialog(contactDialog)
    else connectLms()
  })

  /* ---------- Footer year ---------- */

  $$('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear()
  })
})()
