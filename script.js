(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Envelope opener -> monogram splash -> site
  var opener = document.getElementById('opener');
  var splash = document.getElementById('splash');
  function enter() {
    opener.classList.add('open');
    setTimeout(function () { opener.classList.add('gone'); }, reduce ? 0 : 1400);
    setTimeout(function () {
      splash.classList.add('fade');
      document.body.classList.remove('locked');
    }, reduce ? 0 : 2400);
    setTimeout(function () { splash.classList.add('gone'); }, reduce ? 0 : 3400);
  }
  opener.addEventListener('click', enter);

  // Mobile menu
  var menuBtn = document.getElementById('menuBtn');
  var links = document.getElementById('navlinks');
  menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // Scroll reveal
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Read the full story
  document.querySelectorAll('.more-btn').forEach(function (btn) {
    var more = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      if (open) {
        more.style.maxHeight = more.scrollHeight + 'px';
        more.classList.remove('open');
        requestAnimationFrame(function () { more.style.maxHeight = '0px'; });
        btn.closest('.pov').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      } else {
        more.style.maxHeight = more.scrollHeight + 'px';
        setTimeout(function () { more.classList.add('open'); more.style.maxHeight = ''; }, 950);
      }
      btn.setAttribute('aria-expanded', String(!open));
      btn.textContent = open ? 'Read the full story' : 'Show less';
    });
  });

  // Film strip arrows
  var strip = document.getElementById('strip');
  document.querySelectorAll('.arrow').forEach(function (a) {
    a.addEventListener('click', function () {
      var dir = a.classList.contains('next') ? 1 : -1;
      strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // Add to calendar (.ics download)
  document.querySelectorAll('.cal').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.dataset;
      var esc = function (s) { return s.replace(/([,;])/g, '\\$1'); };
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meet the Adegokes//EN', 'BEGIN:VEVENT',
        'UID:' + d.start + '@adegoke-wedding', 'DTSTAMP:' + d.start, 'DTSTART:' + d.start, 'DTEND:' + d.end,
        'SUMMARY:' + esc(d.title), 'LOCATION:' + esc(d.loc), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = d.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.ics';
      document.body.appendChild(a); a.click(); a.remove();
    });
  });

  // Copy account number
  var copyBtn = document.getElementById('copyBtn');
  var copied = document.getElementById('copied');
  copyBtn.addEventListener('click', function () {
    var num = document.getElementById('acctNo').textContent.trim();
    var done = function () { copied.textContent = 'Account number copied. Thank you!'; setTimeout(function () { copied.textContent = ''; }, 3500); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var t = document.createElement('textarea'); t.value = num; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) { copied.textContent = 'Press and hold the number to copy.'; }
      t.remove();
    }
  });
})();
