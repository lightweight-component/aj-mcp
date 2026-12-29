// Search is local to the current language and website.
(function () {
  function tokenize(query, locale, intl) {
    var words = query.split(/[\s,，]+/).filter(Boolean)
    if (intl && typeof intl.Segmenter === 'function') {
      try {
        var segmenter = new intl.Segmenter(locale, {granularity:'word'})
        words = words.flatMap(function (word) {
          // Keep identifiers such as C++, java.util and getUser() intact.
          if (!/[\u3400-\u9fff]/.test(word)) return [word]
          return Array.from(segmenter.segment(word)).filter(s => s.isWordLike).map(s => s.segment)
        })
      } catch (_) { /* Keep the original whitespace-separated terms. */ }
    }
    return Array.from(new Set(words))
  }

  function search(entries, query, locale, intl) {
    query = query.trim().toLowerCase()
    if (!query) return []
    const terms = tokenize(query, locale, intl)
    const results = []
    for (const entry of entries) {
      const fields = [entry.heading, entry.title, entry.text].map(value => value.toLowerCase())
      const exact = fields.some(field => field.includes(query))
      if (!exact && (!terms.length || !terms.every(term => fields.some(field => field.includes(term))))) continue
      const matches = exact ? [query] : terms
      let score = fields[0] === query ? 100 : 0
      for (const term of matches) {
        if (fields[0].includes(term)) score += 12
        if (fields[1].includes(term)) score += 5
        if (fields[2].includes(term)) score++
      }
      results.push({entry, exact, score, matches})
    }
    return results.sort((a,b) => b.exact - a.exact || b.score - a.score).slice(0,20)
  }

  if (typeof document === 'undefined') return search
  const box = document.querySelector('.doc-search')
  if (!box) return
  const input = box.querySelector('input')
  const status = box.querySelector('[role=status]')
  const list = box.querySelector('ol')
  const labels = box.dataset
  const locale = document.documentElement.lang
  let request, timer, revision = 0

  // A static script also works when the exported site is opened via file://.
  function load() {
    if (!request) request = new Promise((resolve,reject) => {
      const script = document.createElement('script')
      script.src = labels.index
      script.onload = () => {
        if (Array.isArray(window.ajSearchEntries)) resolve(window.ajSearchEntries)
        else reject()
        delete window.ajSearchEntries
        script.remove()
      }
      script.onerror = () => { script.remove(); reject() }
      document.head.appendChild(script)
    }).catch(error => { request = null; throw error })
    return request
  }

  function highlight(parent, text, matches, snippet) {
    const escaped = matches.map(term => term.replace(/[.*+?^$()|[\]\\]/g,'\\$&'))
    const pattern = new RegExp('(' + escaped.join('|') + ')','gi')
    if (snippet) {
      const start = Math.max(0, text.search(pattern) - 28)
      text = (start ? '…' : '') + text.slice(start,start+112) + (start+112 < text.length ? '…' : '')
    }
    text.split(pattern).forEach((part,i) => {
      if (i % 2) {
        const mark = document.createElement('mark')
        mark.textContent = part
        parent.appendChild(mark)
      } else parent.appendChild(document.createTextNode(part))
    })
  }

  function update() {
    clearTimeout(timer)
    const version = ++revision
    const query = input.value.trim()
    box.classList.toggle('active', !!query)
    list.textContent = status.textContent = ''
    if (!query) return
    timer = setTimeout(async () => {
      status.textContent = labels.searchLoading
      try {
        const entries = await load()
        if (revision !== version) return
        const results = search(entries, query, locale, window.Intl)
        status.textContent = results.length ? '' : labels.searchEmpty
        for (const {entry, matches} of results) {
          const item = document.createElement('li')
          const link = document.createElement('a')
          link.href = labels.root + entry.url
          const title = entry.title === entry.heading ? entry.title : entry.title + ' › ' + entry.heading
          highlight(link, title, matches, false)
          const summary = document.createElement('small')
          highlight(summary, entry.text, matches, true)
          link.appendChild(summary)
          item.appendChild(link)
          list.appendChild(item)
        }
      } catch (_) {
        if (revision === version) status.textContent = labels.searchError
      }
    },150)
  }

  input.addEventListener('input', update)
  input.addEventListener('keydown', event => {
    if (event.isComposing) return
    if (event.key === 'Enter' && list.firstChild) list.querySelector('a').click()
    if (event.key === 'Escape' && input.value) {
      event.preventDefault()
      input.value = ''
      update()
    }
  })
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    const trigger = document.getElementById('menu-toggle')
    if (trigger && trigger.offsetWidth && !box.closest('dialog')) trigger.click()
    input.focus()
    input.select()
  })
  if (input.value) update()
})()
