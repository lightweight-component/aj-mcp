{
  const root = document.documentElement
  const key = 'aj-docs-site-theme' + (root.dataset.site || '')
  let theme
  try { theme = localStorage.getItem(key) } catch {}
  root.dataset.theme = theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('mobile-menu')
    const trigger = document.getElementById('menu-toggle')
    const sidebar = document.querySelector('.columns aside')
    const catalog = sidebar?.querySelector('.search-panel, .catalog')
    const mobile = matchMedia('(max-width: 800px)')
    if (menu?.showModal && trigger && catalog) {
      const links = document.querySelector('.mast nav[data-custom]')
      if (links) menu.append(links.cloneNode(true))
      root.classList.add('drawer-ready')
      trigger.addEventListener('click', () => {
        menu.append(catalog)
        menu.showModal()
        menu.dispatchEvent(new Event('catalog-open'))
        trigger.setAttribute('aria-expanded','true')
      })
      menu.addEventListener('close', () => {
        menu.dispatchEvent(new Event('catalog-close'))
        sidebar.append(catalog)
        trigger.setAttribute('aria-expanded','false')
      })
      menu.addEventListener('click', event => {
        const outside = event.target === menu && event.clientX >= menu.getBoundingClientRect().right
        if (outside || event.target.closest('a,button')) menu.close()
      })
      mobile.addEventListener('change', () => {
        if (!mobile.matches && menu.open) menu.close()
      })
      window.addEventListener('pagehide', () => { if (menu.open) menu.close() })
    }
    const languages = document.querySelector('.languages')
    if (languages) {
      document.addEventListener('click', e => {
        if (!languages.contains(e.target)) languages.open = false
      })
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && languages.open) {
          languages.open = false
          languages.querySelector('summary').focus()
        }
      })
    }
    const button = document.getElementById('theme-toggle')
    if (!button) return
    function updateLabel() {
      button.title = root.dataset.theme === 'dark' ? button.dataset.light : button.dataset.dark
      button.setAttribute('aria-label', button.title)
    }
    updateLabel()
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
      updateLabel()
      try { localStorage.setItem(key, root.dataset.theme) } catch {}
    })
  })
}
