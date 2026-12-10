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
  var source = document.querySelector('#news > .news');
  var more = document.querySelector('#news > .news-more');
  if (!source || !more) return;

  var recent = document.createElement('div');
  recent.className = 'news-timeline';
  var older = document.getElementById('news-archive');
  var toggle = more.querySelector('.news-toggle');
  var counts = { ko: 0, en: 0 };

  function appendToQuarter(timeline, entry) {
    var time = entry.querySelector('time');
    var date = time && /^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?$/.exec(time.dateTime);
    var quarter = date && Math.ceil(Number(date[2]) / 3);
    var period = date ? date[1] + '-Q' + quarter : 'other';
    var group = timeline.querySelector('[data-period="' + period + '"]');

    if (!group) {
      group = document.createElement('div');
      group.className = 'news-quarter';
      group.dataset.period = period;

      var heading = document.createElement('h3');
      var korean = document.createElement('span');
      var english = document.createElement('span');
      korean.className = 'ko';
      english.className = 'en';
      korean.textContent = date ? date[1] + '년 ' + quarter + '분기' : '기타 소식';
      english.textContent = date ? date[1] + ' Q' + quarter : 'Other news';
      heading.append(korean, english);

      var list = document.createElement('ol');
      list.className = 'news';
      list.setAttribute('role', 'list');
      group.append(heading, list);
      timeline.appendChild(group);
    }

    if (time) time.textContent = time.textContent.replace(/^\[(.*)\]$/, '$1');
    group.querySelector('.news').appendChild(entry);
  }

  Array.from(source.children).forEach(function (entry) {
    var lang = entry.classList.contains('ko') ? 'ko' : 'en';
    counts[lang] += 1;
    appendToQuarter(counts[lang] > 5 ? older : recent, entry);
  });
  source.replaceWith(recent);
  more.hidden = older.children.length === 0;

  toggle.addEventListener('click', function () {
    var expanded = older.hidden;
    older.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));

    if (expanded) {
      // The control moves below the archive, so keyboard reading starts at its first heading.
      var firstHeading = Array.from(older.querySelectorAll('h3')).find(function (heading) {
        return heading.getClientRects().length > 0;
      });
      if (firstHeading) {
        firstHeading.tabIndex = -1;
        firstHeading.focus({ preventScroll: true });
      }
    } else {
      toggle.focus({ preventScroll: true });
      toggle.scrollIntoView({ block: 'nearest' });
    }
  });
})();
