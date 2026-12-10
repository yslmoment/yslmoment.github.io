(function () {
  var nav = document.querySelector('body.home .site-nav');
  if (!nav) return;

  var toggle = nav.querySelector('.menu-toggle');
  var menu = nav.querySelector('#primary-menu');
  if (!toggle || !menu) return;

  var desktop = window.matchMedia('(min-width: 761px)');

  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.hidden = false;
  nav.classList.add('nav-ready');
  setOpen(false);

  toggle.addEventListener('click', function (event) {
    var open = !menu.classList.contains('is-open');
    setOpen(open);
    // Keyboard activation enters links that precede the toggle in DOM order.
    if (open && event.detail === 0) {
      var firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
      event.preventDefault();
    }
  });

  document.addEventListener('click', function (event) {
    if (!nav.contains(event.target)) setOpen(false);
  });

  function resetMenu(event) {
    var focused = document.activeElement;
    setOpen(false);
    if (event.matches && focused === toggle) {
      var firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus();
    } else if (!event.matches && menu.contains(focused)) {
      toggle.focus();
    }
  }

  if (desktop.addEventListener) {
    desktop.addEventListener('change', resetMenu);
  } else {
    desktop.addListener(resetMenu);
  }
})();

(function () {
  var awards = document.getElementById('awards');
  var dialog = document.getElementById('award-photo-dialog');
  if (!awards || !dialog || typeof dialog.showModal !== 'function') return;

  var image = document.createElement('img');
  dialog.querySelector('.award-photo-dialog-content').appendChild(image);

  awards.querySelectorAll('.award-photo').forEach(function (photo) {
    photo.setAttribute('aria-haspopup', 'dialog');
    photo.addEventListener('click', function (event) {
      event.preventDefault();
      image.src = photo.href;
      image.alt = photo.querySelector('img').alt;
      dialog.setAttribute('aria-label', document.documentElement.lang === 'ko' ? '수상 사진' : 'Award photo');
      photo.focus({ preventScroll: true });
      dialog.showModal();
    });
  });

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
})();

(function () {
  var recent = document.querySelector('#news > .news-timeline');
  var more = document.querySelector('#news > .news-more');
  if (!recent || !more) return;

  var older = document.getElementById('news-archive');
  var toggle = more.querySelector('.news-toggle');
  var counts = { ko: 0, en: 0 };

  Array.from(recent.children).forEach(function (entry) {
    var lang = entry.classList.contains('ko') ? 'ko' : 'en';
    counts[lang] += 1;
    if (counts[lang] > 5) older.appendChild(entry);
  });
  more.hidden = older.children.length === 0;

  toggle.addEventListener('click', function () {
    var expanded = older.hidden;
    older.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));

    if (expanded) {
      // Start keyboard reading at the first newly revealed entry.
      var currentLang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
      var firstEntry = older.querySelector('li.' + currentLang);
      if (firstEntry) {
        firstEntry.tabIndex = -1;
        firstEntry.focus({ preventScroll: true });
      }
    } else {
      toggle.focus({ preventScroll: true });
      toggle.scrollIntoView({ block: 'nearest' });
    }
  });
})();
