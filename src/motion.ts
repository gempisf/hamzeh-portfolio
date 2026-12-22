import { ridge, summit } from './content/ridge.ts'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const easing = 'cubic-bezier(.18,.76,.23,1)'
const stagger = 64

function terrain(figure: HTMLElement) {
  const plot = figure.querySelector<HTMLElement>('.terrain')!
  const marker = plot.querySelector<HTMLElement>('.probe')!
  const altitude = plot.querySelector<HTMLElement>('.altitude')!
  const slice = plot.querySelector<HTMLElement>('.slice')!
  const binary = slice.querySelector('img')!
  const end = ridge.length - 1
  const format = new Intl.NumberFormat('en-US')
  let x: number = summit
  let target: number = summit
  let opacity = 0
  let inspecting = false
  let frame = 0
  let last = 0
  let timer = 0
  let entering = false
  let bounds: DOMRect | undefined

  function draw() {
    const i = Math.floor(x)
    const [height, metres] = ridge[i]!
    const [nextHeight, nextMetres] = ridge[i + 1]!
    const y = height + (nextHeight - height) * (x - i)
    const label = format.format(Math.round(metres + (nextMetres - metres) * (x - i))) + ' m'
    if (altitude.textContent !== label) altitude.textContent = label
    const position = x / end
    marker.style.transform = `translate(${position * 100}%,${(y / 420) * 100}%)`
    // The two translations keep the binary relief registered to the plotted lines.
    const left = position - 0.15
    slice.style.transform = `translateX(${(left / 0.3) * 100}%)`
    binary.style.transform = `translateX(${-left * 100}%)`
    slice.style.opacity = String(opacity)
  }
  function update(now: number) {
    const dt = Math.min(64, Math.max(0, now - last))
    last = now
    x += (target - x) * (1 - Math.exp(-dt / (inspecting ? 85 : 175)))
    const visible = Number(inspecting || (entering && Math.abs(x - summit) > 4))
    opacity += (visible - opacity) * (1 - Math.exp(-dt / 90))
    if (Math.abs(opacity - visible) < 0.005) opacity = visible
    const settled = Math.abs(x - target) < 0.03 && opacity === visible
    if (settled) {
      entering = false
      x = target
    }
    draw()
    frame = settled ? 0 : requestAnimationFrame(update)
  }
  function move(to: number, active: boolean) {
    target = to
    inspecting = active
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(update)
    }
  }
  function follow(event: PointerEvent) {
    if (reduced.matches || !event.isPrimary) return
    clearTimeout(timer)
    entering = false
    bounds ??= plot.getBoundingClientRect()
    const { left, width } = bounds
    move(Math.min(0.85, Math.max(0.15, (event.clientX - left) / width)) * end, true)
  }
  function release() {
    clearTimeout(timer)
    move(summit, false)
  }
  function reset() {
    bounds = undefined
    entering = false
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame = opacity = 0
    x = target = summit
    inspecting = false
    draw()
  }
  figure.addEventListener('pointermove', follow)
  figure.addEventListener('pointerdown', follow)
  figure.addEventListener('pointerleave', (event) => {
    bounds = undefined
    if (!inspecting) return
    if (event.pointerType === 'touch') timer = window.setTimeout(release, 850)
    else release()
  })
  figure.addEventListener('pointercancel', reset)
  reduced.addEventListener('change', reset)
  window.addEventListener('blur', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) reset()
    })
    observer.observe(figure)
  }
  if (!reduced.matches) {
    entering = true
    x = end * 0.18
    opacity = 1
    release()
  }
}
const figure = document.querySelector<HTMLElement>('.location')
if (figure) terrain(figure)

// Only animate content arriving from below. Initial views, anchors and keyboard
// navigation stay readable, even when scripting or motion is disabled.
function revealSections() {
  const waiting = new WeakSet<Element>()
  const observer = new IntersectionObserver((entries) => {
    let order = 0
    for (const entry of entries) {
      const el = entry.target
      if (!entry.isIntersecting) {
        waiting.add(el)
        continue
      }
      observer.unobserve(el)
      if (
        !waiting.has(el) ||
        entry.boundingClientRect.top < 0 ||
        el.closest(':target') ||
        el.matches(':focus-within')
      )
        continue
      el.animate(
        [
          { transform: 'translateY(18px)', opacity: 0.12 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 560, delay: Math.min(order++, 2) * stagger, easing, fill: 'backwards' },
      )
    }
  })
  const parts = document.querySelectorAll(
    '.block-section > h2, .project > *, .about-columns > *, #contact > p, .contact-links, .case-section > div, .walkthrough > li, footer',
  )
  parts.forEach((el) => observer.observe(el))
  reduced.addEventListener(
    'change',
    () => {
      observer.disconnect()
      parts.forEach((el) => el.getAnimations().forEach((animation) => animation.cancel()))
    },
    { once: true },
  )
}

if (!reduced.matches && 'IntersectionObserver' in window) revealSections()
