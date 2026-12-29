// 网站、单页导出和编辑器共用。CDN 加载失败时仍可阅读原始代码。
{
  const base = 'https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.12.0/'
  const root = document.documentElement
  const style = document.createElement('link')
  style.rel = 'stylesheet'
  function syncStyle() {
    const name = root.dataset.theme === 'dark' ? 'github-dark' : 'github'
    style.href = base + 'styles/' + name + '.min.css'
  }
  syncStyle()
  document.head.append(style)
  new MutationObserver(syncStyle).observe(root, {attributeFilter:['data-theme']})

  window.highlightCode = (container = document) => {
    if (!window.hljs) return
    for (const block of container.querySelectorAll('pre > code:not([data-highlighted])')) {
      const lang = block.className.match(/\blanguage-([^\s]+)/)?.[1]
      if (lang && window.hljs.getLanguage(lang)) window.hljs.highlightElement(block)
    }
  }
  document.addEventListener('load', event => {
    if (event.target.src === base + 'highlight.min.js') window.highlightCode()
  }, true)
  document.addEventListener('DOMContentLoaded', () => window.highlightCode())
}
