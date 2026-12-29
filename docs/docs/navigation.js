// Every URL remains a complete page. Only enhance navigation within one edition.
(() => {
  const root = document.documentElement
  const sidebar = document.querySelector('.columns aside')
  const catalog = sidebar?.querySelector('.catalog')
  if (!catalog || !root.dataset.root) return
  const edition = new URL(root.dataset.root, location.href)
  const key = 'aj-docs:catalog:' + edition.href + ':' + root.lang
  const drawer = document.getElementById('mobile-menu')
  const folders = [catalog, ...catalog.querySelectorAll('details[data-folder]')]
  let saved = {}
  try { saved = JSON.parse(sessionStorage.getItem(key)) || {} } catch {}
  const closed = new Set(Array.isArray(saved.closed) ? saved.closed : [])
  for (const folder of folders) folder.open = !closed.has(folder.dataset.folder)

  function remember() {
    saved.closed = folders.filter(folder => !folder.open).map(folder => folder.dataset.folder)
    if (sidebar.clientHeight && sidebar.contains(catalog) && catalog.clientHeight)
      saved.desktop = sidebar.scrollTop
    if (drawer?.open && catalog.clientHeight) saved.mobile = drawer.scrollTop
    try { sessionStorage.setItem(key, JSON.stringify(saved)) } catch {}
  }

  function reveal(container) {
    const link = catalog.querySelector('[aria-current="page"]')
    if (!link || !container.contains(link)) return
    for (let node = link.parentElement; node && node !== container; node = node.parentElement) {
      if (node.matches('details')) node.open = true
    }
    if (!link.getClientRects().length) return
    const box = container.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    const top = box.top + (container === drawer ? drawer.querySelector('.drawer-head').offsetHeight : 0)
    if (item.top < top) container.scrollTop += item.top - top
    else if (item.bottom > box.bottom) container.scrollTop += item.bottom - box.bottom
  }

  reveal(sidebar)
  if (saved.desktop != null) sidebar.scrollTop = saved.desktop
  drawer?.addEventListener('catalog-open', () => {
    drawer.scrollTop = saved.mobile || 0
    reveal(drawer)
  })
  drawer?.addEventListener('scroll', () => {
    if (drawer.open && catalog.clientHeight) saved.mobile = drawer.scrollTop
  })
  drawer?.addEventListener('catalog-close', remember)
  window.addEventListener('pagehide', remember)
  if (!/^https?:$/.test(location.protocol) || !window.fetch || !window.AbortController ||
      !history.pushState || !window.DOMParser) return

  // Links outside main survive changes of URL depth, including lazy search results.
  for (const link of document.querySelectorAll('.mast a[href], aside a[href], #mobile-menu a[href], link[rel="icon"]'))
    link.href = link.href
  for (const img of document.querySelectorAll('.mast img[src]')) img.src = img.src
  const search = sidebar.querySelector('.doc-search')
  if (search) {
    search.dataset.root = edition.href
    search.dataset.index = new URL(search.dataset.index, location.href).href
  }

  const mainSelector = '.columns > main'
  let current = new URL(location.href)
  let pending
  let entry = 0
  let displayedEntry = entry
  const offsets = new Map()
  try {
    history.replaceState({ ...history.state, ajEntry:entry }, '')
    history.scrollRestoration = 'manual'
  } catch { return }

  function position(url, offset) {
    const main = document.querySelector(mainSelector)
    main.focus({preventScroll:true})
    if (offset != null) return window.scrollTo(0, offset)
    let anchor
    try { anchor = document.getElementById(decodeURIComponent(url.hash.slice(1))) } catch {}
    if (anchor) anchor.scrollIntoView()
    else window.scrollTo(0, 0)
  }

  function updatePage(page, url) {
    const main = page.querySelector(mainSelector)
    document.querySelector(mainSelector).replaceWith(main)
    document.title = page.title
    root.dataset.page = page.documentElement.dataset.page
    root.dataset.root = page.documentElement.dataset.root
    for (const selector of ['meta[name="description"]','meta[name="keywords"]','link[rel="canonical"]']) {
      document.head.querySelector(selector)?.remove()
      const tag = page.head.querySelector(selector)
      if (tag) document.head.append(tag)
    }
    const languages = document.querySelector('.mast .languages')
    if (languages) {
      const choices = page.querySelector('.mast .languages div')
      for (const link of choices.querySelectorAll('a')) link.href = new URL(link.getAttribute('href'),url).href
      languages.querySelector('div').replaceWith(choices)
      languages.open = false
    }
    for (const link of catalog.querySelectorAll('a[href]')) {
      if (new URL(link.href).pathname === url.pathname) link.setAttribute('aria-current','page')
      else link.removeAttribute('aria-current')
    }
    reveal(sidebar)
    window.highlightCode?.(main)
  }

  async function navigate(url, back = false) {
    pending?.abort()
    const request = pending = new AbortController()
    const timer = setTimeout(() => request.abort(), 15000)
    try {
      let page
      if (url.pathname !== current.pathname || url.search !== current.search) {
        const response = await fetch(url, {signal:request.signal, mode:'same-origin'})
        if (!response.ok || response.redirected || !response.headers.get('content-type')?.includes('text/html'))
          throw Error('Native navigation required')
        page = new DOMParser().parseFromString(await response.text(), 'text/html')
        const html = page.documentElement
        const main = page.querySelector(mainSelector)
        if (!main || main.querySelector('script') || !html.dataset.page ||
            html.dataset.site !== root.dataset.site || html.lang !== root.lang ||
            new URL(html.dataset.root,url).href !== edition.href ||
            !!page.querySelector('.mast .languages') !== !!document.querySelector('.mast .languages'))
          throw Error('Incompatible page')
      }
      if (pending !== request) return
      remember()
      offsets.set(displayedEntry, window.scrollY)
      if (!back && url.href !== location.href) {
        history.pushState({ajEntry:++entry}, '', url)
      }
      displayedEntry = history.state?.ajEntry
      // Adopt relative article links only after the address bar has changed.
      if (page) updatePage(page,url)
      current = url
      position(url, back ? offsets.get(displayedEntry) : null)
    } catch {
      if (pending === request) {
        if (location.href === url.href) location.reload()
        else location.assign(url.href)
      }
    } finally {
      clearTimeout(timer)
      if (pending === request) pending = null
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href]')
    if (!link || link.hasAttribute('download') || link.closest('.languages') ||
        (link.target && link.target !== '_self') || link.relList.contains('external')) return
    if (!(link instanceof HTMLAnchorElement)) return
    let url
    try { url = new URL(link.href) } catch { return }
    if (!url.href.startsWith(edition.href) ||
        !(url.pathname.endsWith('.html') || url.pathname === edition.pathname)) return
    event.preventDefault()
    navigate(url)
  })
  window.addEventListener('popstate', () => navigate(new URL(location.href), true))
  window.addEventListener('pagehide', () => {
    const request = pending
    pending = null
    request?.abort()
  })
})()
