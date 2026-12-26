(() => {
  function reveal() {
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    let changed = false
    for (let t = target.parentElement; t; t = t.parentElement) {
      if (t.matches('details.caseMore:not([open])')) {
        t.open = true
        changed = true
      }
    }
    if (changed) requestAnimationFrame(() => target.scrollIntoView({behavior: 'instant'}))
  }
  addEventListener('hashchange', reveal)
  reveal()
})()
