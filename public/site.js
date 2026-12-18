(function () {
  var root = document.documentElement
  var THEME = 'kcd.theme', MODE = 'kcd.mode'
  function current() {
    return { theme: root.dataset.palette || 'kiro', mode: root.dataset.mode || 'light' }
  }
  function apply(theme, mode) {
    root.dataset.theme = theme === 'emerald' ? mode : theme + '-' + mode
    root.dataset.mode = mode
    root.dataset.palette = theme
    try { localStorage.setItem(THEME, theme); localStorage.setItem(MODE, mode) } catch (e) {}
    var sel = document.getElementById('theme-select')
    if (sel) sel.value = theme
    liveValues()
  }
  function liveValues() {
    var cs = getComputedStyle(root)
    document.querySelectorAll('[data-live]').forEach(function (el) {
      el.textContent = cs.getPropertyValue(el.getAttribute('data-live')).trim()
    })
  }
  var sel = document.getElementById('theme-select')
  if (sel) {
    sel.value = current().theme
    sel.addEventListener('change', function () { apply(sel.value, current().mode) })
  }
  var mt = document.getElementById('mode-toggle')
  if (mt) mt.addEventListener('click', function () { apply(current().theme, current().mode === 'dark' ? 'light' : 'dark') })
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-apply-theme]')
    if (b) apply(b.getAttribute('data-apply-theme'), b.getAttribute('data-apply-mode'))
    var r = e.target.closest('[data-replay]')
    if (r) {
      var t = r.parentElement.querySelector('[data-anim-target]'), c = r.getAttribute('data-replay')
      t.classList.remove(c); void t.offsetWidth; t.classList.add(c)
    }
  })
  liveValues()

  // Mobile rail
  var rail = document.getElementById('rail'), rt = document.getElementById('rail-toggle')
  if (rt && rail) rt.addEventListener('click', function () {
    var open = rail.classList.toggle('hidden')
    rail.classList.toggle('fixed', !open); rail.classList.toggle('inset-y-0', !open); rail.classList.toggle('left-0', !open); rail.classList.toggle('z-40', !open)
    rail.classList.toggle('flex', !open)
    rt.setAttribute('aria-expanded', String(!open))
  })

  // TOC highlight
  var links = [].slice.call(document.querySelectorAll('a[data-toc]'))
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a })
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { links.forEach(function (a) { a.classList.remove('is-active') }); var a = map[en.target.id]; if (a) a.classList.add('is-active') }
      })
    }, { rootMargin: '-60px 0px -70% 0px' })
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h) })
  }

  // Search
  var modal = document.getElementById('search-modal'), input = document.getElementById('search-input'), list = document.getElementById('search-results')
  var index = null, sel_i = 0, shown = []
  function load(cb) {
    if (index) return cb()
    fetch('/search-index.json').then(function (r) { return r.json() }).then(function (j) { index = j; cb() })
  }
  function render() {
    var q = input.value.trim().toLowerCase()
    var terms = q.split(/\s+/).filter(Boolean)
    var res = []
    if (terms.length) {
      index.forEach(function (e) {
        var hay = (e.t + ' ' + e.h + ' ' + e.x).toLowerCase(), score = 0
        for (var i = 0; i < terms.length; i++) {
          if (hay.indexOf(terms[i]) < 0) { score = -1; break }
          score += e.t.toLowerCase().indexOf(terms[i]) >= 0 ? 6 : e.h.toLowerCase().indexOf(terms[i]) >= 0 ? 3 : 1
        }
        if (score > 0) res.push({ e: e, s: score })
      })
      res.sort(function (a, b) { return b.s - a.s })
    }
    shown = res.slice(0, 30).map(function (r) { return r.e })
    sel_i = 0
    list.innerHTML = shown.map(function (e, i) {
      var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] }) }
      return '<li><a href="' + e.u + '" aria-selected="' + (i === 0) + '" class="flex flex-col gap-0.5 px-3 py-2 rounded-md no-underline text-text"><span class="text-[13px] font-medium text-text-strong">' + esc(e.h || e.t) + '</span><span class="text-[12px] text-muted">' + esc(e.t) + (e.k ? ' · ' + esc(e.k) : '') + '</span></a></li>'
    }).join('') || (terms.length ? '<li class="px-3 py-2 text-[13px] text-muted">No results</li>' : '')
  }
  function open() { modal.hidden = false; load(function () { input.value = ''; render(); input.focus() }) }
  function close() { modal.hidden = true }
  function move(d) {
    var as = list.querySelectorAll('a'); if (!as.length) return
    as[sel_i].setAttribute('aria-selected', 'false'); sel_i = (sel_i + d + as.length) % as.length
    as[sel_i].setAttribute('aria-selected', 'true'); as[sel_i].scrollIntoView({ block: 'nearest' })
  }
  var so = document.getElementById('search-open')
  if (so) so.addEventListener('click', open)
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) close() })
    input.addEventListener('input', render)
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
      else if (e.key === 'Enter') { var a = list.querySelectorAll('a')[sel_i]; if (a) location.href = a.getAttribute('href') }
    })
  }
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase()
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') { e.preventDefault(); open() }
    else if (e.key === 'Escape' && modal && !modal.hidden) close()
  })
})()
