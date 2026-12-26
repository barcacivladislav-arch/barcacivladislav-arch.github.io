(() => {
  const lens = document.querySelector('.cdLens')
  const range = document.querySelector('.cdRange')
  if (!lens || !range) return

  function select(buttons, index) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
  }
  function bindGroup(buttons, choose) {
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => choose(index))
      button.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        const destination = { ArrowLeft: index - 1, ArrowRight: index + 1,
          Home: 0, End: buttons.length - 1 }[e.key]
        if (destination === undefined) return
        e.preventDefault()
        const next = (destination + buttons.length) % buttons.length
        buttons[next].focus({preventScroll:true})
        choose(next)
      })
    })
  }
  const details = [...lens.querySelectorAll('.cdTools button')]
  bindGroup(details, i => {
    lens.dataset.lens = i
    select(details, i)
    lens.querySelector('.cdTools p').textContent = details[i].dataset.caption
  })

  const colours = [...range.querySelectorAll('.cdSwatches button')]
  const pairs = [...range.querySelectorAll('.cdTwins')]
  const artwork = range.querySelector('.cdRangeArt')
  const pad = n => String(n).padStart(2, '0')
  let selected = 0
  async function change(index) {
    const next = (index + pairs.length) % pairs.length
    selected = next
    select(colours, next)
    const active = colours[next]
    range.style.setProperty('--hue', active.style.getPropertyValue('--tone'))
    range.querySelector('.cdCount span').textContent = active.title
    range.querySelector('output').textContent = pad(next + 1) + ' / ' + pad(pairs.length)
    artwork.setAttribute('aria-busy','true')
    // Keep the last pair on screen while the full-resolution replacements decode.
    await Promise.allSettled([...pairs[next].querySelectorAll('img')].map(img => {
      img.loading = 'eager'
      return img.decode()
    }))
    if (selected !== next) return
    const focused = [...artwork.querySelectorAll('.cdTwins:not([hidden]) button')].indexOf(document.activeElement)
    pairs.forEach((pair, i) => { pair.hidden = i !== next })
    if (focused >= 0) pairs[next].querySelectorAll('button')[focused].focus({preventScroll:true})
    artwork.setAttribute('aria-busy','false')
  }
  bindGroup(colours, change)
  range.querySelectorAll('.cdArrows button').forEach((arrow, i) =>
    arrow.addEventListener('click', () => change(selected + (i ? 1 : -1))))
  artwork.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    change(selected + (e.key === 'ArrowLeft' ? -1 : 1))
  })
  let start
  artwork.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null
  }, {passive:true})
  artwork.addEventListener('touchend', e => {
    if (!start) return
    const dx = start.clientX - e.changedTouches[0].clientX
    const dy = start.clientY - e.changedTouches[0].clientY
    start = null
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (e.cancelable) e.preventDefault()
    change(selected + Math.sign(dx))
  }, {passive:false})
})()
