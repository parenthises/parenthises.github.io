/* HELIOX page: marks the visitor's system, switches the setup tabs, and copies commands and the checksum. */
{
  // Which system is this? Used to mark "Your system" and open the matching setup tab.
  const ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || ''
  const os = /win/i.test(ua) ? 'windows' : /mac|iphone|ipad/i.test(ua) ? 'mac' : /linux|x11|cros/i.test(ua) && !/android/i.test(navigator.userAgent) ? 'linux' : ''
  if (os) document.querySelectorAll(`.plat[data-os="${os}"]`).forEach((el) => el.classList.add('is-you'))

  // Setup tabs (arrow keys move between them, as tabs should)
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')]
  const choose = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab
      t.setAttribute('aria-selected', on)
      t.tabIndex = on ? 0 : -1
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on
    })
    if (focus) tab.focus()
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => choose(t))
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (n) { e.preventDefault(); choose(tabs[(i + n + tabs.length) % tabs.length], true) }
    })
  })
  const mine = os && tabs.find((t) => t.dataset.os === os)
  if (mine) choose(mine)

  // Copy buttons: a command block copies its own command; data-copy points at another element
  document.querySelectorAll('.cp').forEach((b) => {
    b.addEventListener('click', async () => {
      const src = b.dataset.copy ? document.querySelector(b.dataset.copy) : b.parentElement.querySelector('code')
      const text = (src ? src.textContent : '').trim()
      const label = b.textContent
      try {
        await navigator.clipboard.writeText(text)
        b.textContent = 'Copied'
      } catch {
        // clipboard blocked (older browser or insecure page): select the text so Ctrl+C works
        const r = document.createRange(); r.selectNodeContents(src); const s = getSelection(); s.removeAllRanges(); s.addRange(r)
        b.textContent = 'Press Ctrl+C'
      }
      b.classList.add('ok')
      setTimeout(() => { b.textContent = label; b.classList.remove('ok') }, 1600)
    })
  })
}
