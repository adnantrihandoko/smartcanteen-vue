let lockCount = 0
let savedScroll = 0

const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

function isInsideDialog(target) {
  return Boolean(target?.closest?.('[role="dialog"]'))
}

function blockWheel(event) {
  if (isInsideDialog(event.target)) return
  event.preventDefault()
}

function blockKey(event) {
  if (isInsideDialog(event.target)) return
  if (SCROLL_KEYS.includes(event.key)) event.preventDefault()
}

function keepScroll() {
  if (window.scrollY !== savedScroll) window.scrollTo(0, savedScroll)
}

export function lockScroll() {
  if (lockCount++ > 0) return

  savedScroll = window.scrollY
  window.addEventListener('wheel', blockWheel, { passive: false })
  window.addEventListener('touchmove', blockWheel, { passive: false })
  window.addEventListener('keydown', blockKey)
  window.addEventListener('scroll', keepScroll)
}

export function unlockScroll() {
  if (lockCount === 0) return
  if (--lockCount > 0) return

  window.removeEventListener('wheel', blockWheel)
  window.removeEventListener('touchmove', blockWheel)
  window.removeEventListener('keydown', blockKey)
  window.removeEventListener('scroll', keepScroll)
}
