import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { createHashRouter, Link, NavLink, Outlet, RouterProvider, useLocation, useParams } from 'react-router'
import { Bookshelf } from './Bookshelf'
import { BookRecForm, RECS_ENABLED, useBookRecs } from './BookRecs'
import { WorkCard } from './DrawnProject'
import { WORK } from './work'

const NAME = 'Pranavi Kedari'
// Hand-lettered name from Figma (Group 34), one image per letter so each can animate on its own.
// left and width are percentages of the word, so the letters keep the spacing of the drawing.
const NAME_WORDS = [
  { aspect: 1894 / 507, letters: [
    { letter: 'P', src: 'assets/name/first-0.webp', left: -0.359, width: 20.09 },
    { letter: 'R', src: 'assets/name/first-1.webp', left: 20.776, width: 14.902 },
    { letter: 'A', src: 'assets/name/first-2.webp', left: 36.484, width: 6.204 },
    { letter: 'N', src: 'assets/name/first-3.webp', left: 46.415, width: 15.729 },
    { letter: 'A', src: 'assets/name/first-4.webp', left: 67.064, width: 17.175 },
    { letter: 'V', src: 'assets/name/first-5.webp', left: 81.69, width: 9.308 },
    { letter: 'I', src: 'assets/name/first-6.webp', left: 97.302, width: 2.012 },
  ] },
  { aspect: 1895 / 507, letters: [
    { letter: 'K', src: 'assets/name/last-0.webp', left: 0.332, width: 16.327 },
    { letter: 'E', src: 'assets/name/last-1.webp', left: 20.939, width: 11.726 },
    { letter: 'D', src: 'assets/name/last-2.webp', left: 37.926, width: 14.517 },
    { letter: 'A', src: 'assets/name/last-3.webp', left: 53.657, width: 16.0 },
    { letter: 'R', src: 'assets/name/last-4.webp', left: 74.639, width: 13.499 },
    { letter: 'I', src: 'assets/name/last-5.webp', left: 91.103, width: 8.586 },
  ] },
]
const SWATCH = 'assets/71ccca94d458c656.svg'
const PAGES = [
  { slug: 'work', label: 'Work' },
  { slug: 'other', label: 'Fun' },
  { slug: 'about', label: 'About Me' },
]
// Hand-drawn contact buttons on the About page. An empty href shows the button without a link.
const CONTACTS = [
  { name: 'LinkedIn', art: 'assets/contact-linkedin.svg', href: 'https://www.linkedin.com/in/pranavi-kedari-164b132b3', tilt: '-rotate-6', fit: '' },
  { name: 'X', art: 'assets/contact-x.svg', href: 'https://x.com/pranavi_kedari', tilt: 'rotate-3', fit: '' },
  { name: 'Email', art: 'assets/contact-gmail.svg', href: 'mailto:pranavi.kedari@gmail.com', tilt: '-rotate-2', fit: 'scale-[1.2]' },
  { name: 'GitHub', art: 'assets/contact-github.svg', href: 'https://github.com/pranavikedari', tilt: 'rotate-6', fit: '' },
]

const BIO = [
  "hi, i'm pranavi! i'm a computer science student at the university of georgia.",
  "i first got hooked on cs through a khan academy course on html and css. it blew my mind that typing <h1>hello world</h1> could put words on a screen. in middle school i built my first website, a collection of my younger brother's favorite songs, and i haven't stopped building since. through high school and now in college, i've explored data science, ui/ux design and ai, following whatever made me curious.",
  "these days i'm on a mission to build things that are cool and genuinely helpful to people. if you have advice, want to collaborate, have a game i should try or just want to say hi, i'd love to hear from you!",
]
// Filters on the Work page; each project names one of the last three.
const WORK_FILTERS = ['all', 'internships', 'comps', 'side projects'] as const
type WorkFilter = typeof WORK_FILTERS[number]
const RAINBOW_SWATCH = 'conic-gradient(#f34242, #ff9c25, #ffdd36, #3cc958, #37bbed, #5467ef, #b954e3, #f34242)'
const COLORS = [
  { name: 'Lilac', hex: '#9365ed' },
  { name: 'Pink', hex: '#f27aa5' },
  { name: 'Orange', hex: '#f69543' },
  { name: 'Lime', hex: '#a4cb46' },
  { name: 'Blue', hex: '#519cf0' },
]

type Point = { x: number; y: number }
type Stroke = { point: Point; distance: number }

// The name writes itself in letter by letter, keeps a faint hand-drawn wobble, and each letter hops
// when the pointer passes over it. The hop listens on the window, so the name never blocks painting.
function NameHeading() {
  const [artUnavailable, setArtUnavailable] = useState(false)
  const letters = useRef<(HTMLImageElement | null)[]>([])

  useEffect(() => {
    if (artUnavailable || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last: HTMLImageElement | null = null
    let frame = 0
    const check = (x: number, y: number) => {
      const hit = letters.current.find((el) => {
        if (!el) return false
        const box = el.getBoundingClientRect()
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
      }) ?? null
      if (hit && hit !== last) {
        const tilt = (hit.dataset.index ? Number(hit.dataset.index) % 2 : 0) ? 7 : -7
        hit.animate(
          [{ transform: 'none' }, { transform: `translateY(-16%) rotate(${tilt}deg) scale(1.06)`, offset: 0.35 }, { transform: 'none' }],
          { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' },
        )
      }
      last = hit
    }
    const move = (event: globalThis.PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => check(event.clientX, event.clientY))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', move)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
    }
  }, [artUnavailable])

  let index = 0
  return (
    <h1 id="name" tabIndex={-1} className="w-full">
      <span className={artUnavailable ? 'text-5xl font-medium tracking-tight' : 'sr-only'}>{NAME}</span>
      {!artUnavailable && (
        <span aria-hidden="true" className="name-boil flex flex-col items-center justify-center gap-[calc(var(--letter-height)*.32)] [--letter-height:clamp(2.5rem,22vw,6rem)] md:flex-row md:[--letter-height:clamp(3.5rem,9.5vw,9.5rem)]">
          <svg className="absolute size-0" aria-hidden="true">
            <filter id="name-boil">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1">
                <animate attributeName="seed" values="1;4;7;2" dur="0.5s" calcMode="discrete" repeatCount="indefinite" />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" scale="3.6" />
            </filter>
          </svg>
          {NAME_WORDS.map((word, w) => (
            <span key={w} className="relative block h-[var(--letter-height)]" style={{ aspectRatio: word.aspect }}>
              {word.letters.map((letter) => {
                const i = index++
                return (
                  <img
                    key={letter.src}
                    ref={(el) => { letters.current[i] = el }}
                    data-index={i}
                    src={letter.src}
                    alt=""
                    draggable={false}
                    onError={() => setArtUnavailable(true)}
                    className="name-letter absolute top-0 block h-full max-w-none"
                    style={{ left: `${letter.left}%`, width: `${letter.width}%`, '--i': i } as CSSProperties}
                  />
                )
              })}
            </span>
          ))}
        </span>
      )}
    </h1>
  )
}

function brushMark(ctx: CanvasRenderingContext2D, from: Point, to: Point, ink: string | null, travelled: number) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const angle = distance ? Math.atan2(to.y - from.y, to.x - from.x) : -Math.PI / 4
  const width = Math.max(12, 30 - distance * 0.35)
  const steps = Math.max(1, Math.ceil(distance / 3))

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = from.x + (to.x - from.x) * t
    const y = from.y + (to.y - from.y) * t
    // Position selects the starting hue; distance keeps it flowing even in tight loops.
    const hue = (x * 0.52 + y * 0.7 + (travelled + distance * t) * 2.3) % 360
    ctx.fillStyle = ink ?? `hsl(${hue} 92% 54%)`
    ctx.globalAlpha = 0.27
    ctx.beginPath()
    ctx.ellipse(x, y, width * 0.43, width * 0.58, angle + 0.45, 0, Math.PI * 2)
    ctx.fill()
    for (let j = 0; j < 9; j++) {
      const offset = (Math.random() - 0.5) * width * 1.5
      ctx.globalAlpha = 0.12 + Math.random() * 0.38
      ctx.fillRect(x - Math.sin(angle) * offset, y + Math.cos(angle) * offset, 0.7 + Math.random() * 2, 0.8 + Math.random() * 2)
    }
  }
  ctx.globalAlpha = 1
  return distance
}

function PaintCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<Stroke | null>(null)
  const keyboardPoint = useRef<Point | null>(null)
  const [color, setColor] = useState<string | null>(null)
  // The page opens with a plain cursor; picking a color in the palette turns the brush on.
  const [painting, setPainting] = useState(false)
  const [keyboardCursor, setKeyboardCursor] = useState<Point | null>(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const sheet = canvas.current
    if (!sheet) return
    const size = () => {
      const { width, height } = sheet.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(width * ratio)
      const h = Math.round(height * ratio)
      if (!w || !h || (sheet.width === w && sheet.height === h)) return
      const copy = document.createElement('canvas')
      copy.width = sheet.width
      copy.height = sheet.height
      copy.getContext('2d')?.drawImage(sheet, 0, 0)
      sheet.width = w
      sheet.height = h
      const ctx = sheet.getContext('2d')
      ctx?.drawImage(copy, 0, 0, w, h)
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
      stroke.current = null
      keyboardPoint.current = null
      setKeyboardCursor(null)
    }
    size()
    const observer = new ResizeObserver(size)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [])

  function paint(point: Point) {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const previous = stroke.current
    const from = previous?.point ?? point
    const travelled = previous?.distance ?? 0
    const distance = brushMark(ctx, from, point, color, travelled)
    stroke.current = { point, distance: (travelled + distance) % (360 / 2.3) }
    if (announcement) setAnnouncement('')
  }

  function paintPointer(event: PointerEvent<HTMLCanvasElement>) {
    if (!painting) return
    if (event.pointerType !== 'mouse' && event.type === 'pointermove' && event.buttons === 0) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (keyboardCursor) setKeyboardCursor(null)
    paint({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
  }

  function paintKeyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    const deltas: Record<string, [number, number]> = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14], ' ': [0, 0] }
    const delta = deltas[event.key]
    if (!delta || !painting) return
    event.preventDefault()
    const { width, height } = event.currentTarget.getBoundingClientRect()
    const start = keyboardPoint.current ?? { x: width * 0.5, y: height * 0.68 }
    if (!keyboardPoint.current || !keyboardCursor) stroke.current = null
    const point = {
      x: Math.max(3, Math.min(width - 3, start.x + delta[0])),
      y: Math.max(3, Math.min(height - 3, start.y + delta[1])),
    }
    paint(point)
    keyboardPoint.current = point
    setKeyboardCursor(point)
  }

  function clear() {
    const sheet = canvas.current
    const ctx = sheet?.getContext('2d')
    if (sheet && ctx) {
      ctx.save()
      ctx.resetTransform()
      ctx.clearRect(0, 0, sheet.width, sheet.height)
      ctx.restore()
    }
    stroke.current = null
    setAnnouncement('Canvas cleared.')
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <section aria-labelledby="name" className="relative isolate flex flex-1 flex-col overflow-hidden bg-sheet">
        <canvas
          ref={canvas}
          aria-label="Paint canvas"
          aria-describedby="keyboard-guide"
          tabIndex={painting ? 0 : -1}
          onPointerMove={paintPointer}
          onPointerDown={(event) => {
            if (event.pointerType !== 'mouse') {
              event.currentTarget.setPointerCapture(event.pointerId)
              stroke.current = null
            }
            paintPointer(event)
          }}
          onPointerLeave={() => { stroke.current = null }}
          onPointerCancel={() => { stroke.current = null }}
          onPointerUp={(event) => { if (event.pointerType !== 'mouse') stroke.current = null }}
          onKeyDown={paintKeyboard}
          onBlur={() => { setKeyboardCursor(null); stroke.current = null }}
          className={`absolute inset-0 size-full opacity-65 ${painting ? 'touch-none cursor-crosshair' : ''} focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent`}
        />
        <p id="keyboard-guide" className="sr-only">Use the arrow keys to paint. Press Space to dab paint in place.</p>
        {keyboardCursor && <span aria-hidden="true" className="pointer-events-none absolute size-5 -translate-1/2 rounded-full border border-ink" style={{ left: keyboardCursor.x, top: keyboardCursor.y }} />}

        <div className="pointer-events-none relative flex flex-1 items-center justify-center px-3 text-center">
          <NameHeading />
        </div>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:bottom-6">
          <div role="group" aria-label="Brush color" className="pointer-events-auto flex rounded-full border border-frame bg-sheet p-0.5 sm:px-1">
            <button type="button" title="Just the cursor" aria-label="Just the cursor, no painting" aria-pressed={!painting} onClick={() => { setPainting(false); stroke.current = null }} className="group grid size-10 sm:size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <span className="grid size-7 place-items-center rounded-full border border-transparent group-hover:border-frame group-aria-pressed:border-ink">
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="#fdfcf9" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M5 3 L19 12.5 L12.5 13.8 L9.2 20 Z" />
                </svg>
              </span>
            </button>
            <span aria-hidden="true" className="my-2.5 w-px bg-frame sm:my-3" />
            {[{ name: 'Rainbow brush', hex: null }, ...COLORS].map(({ name, hex }) => (
              <button key={name} type="button" title={name} aria-label={name} aria-pressed={painting && color === hex} onClick={() => { setColor(hex); setPainting(true); stroke.current = null }} className="group grid size-10 sm:size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                <span className="grid size-7 place-items-center rounded-full border border-transparent group-hover:border-frame group-aria-pressed:border-ink">
                  <span className="size-[17px] rounded-full" style={{ background: hex ?? RAINBOW_SWATCH }} />
                </span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="Clear canvas" title="Clear canvas" onClick={clear} className="pointer-events-auto grid size-10 sm:size-11 cursor-pointer place-items-center rounded-full border border-frame bg-sheet hover:border-ink focus-visible:outline-2 focus-visible:outline-accent">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 11a8 8 0 1 1 2.3 6.7M4 5v6h6" />
            </svg>
          </button>
        </div>
        <span role="status" className="sr-only">{announcement}</span>
      </section>

    </div>
  )
}

function SwatchLink({ page }: { page: typeof PAGES[number] }) {
  const [missing, setMissing] = useState(false)

  return (
    <NavLink
      to={`/${page.slug}`}
      className="group relative isolate grid min-h-11 min-w-0 place-items-center rounded-md px-2 text-center font-script text-[clamp(1.125rem,6vw,1.65rem)] leading-none font-bold whitespace-nowrap text-white focus-visible:outline-accent sm:px-4 sm:text-[1.75rem]"
    >
      <span className="pointer-events-none absolute inset-0 isolate grid place-items-center group-aria-[current=page]:brightness-90 group-hover:drop-shadow-[0_4px_3px_#5b11394d] group-focus-visible:drop-shadow-[0_4px_3px_#5b11394d] motion-safe:transition-[translate,scale,filter] motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-focus-visible:scale-105">
        {missing ? (
          <span className="absolute inset-x-0 inset-y-2 -z-10 rounded-sm bg-swatch" />
        ) : (
          <img src={SWATCH} alt="" onError={() => setMissing(true)} className="absolute top-1/2 left-0 -z-10 block h-auto w-full -translate-y-1/2" />
        )}
        <span className="pb-0.5 lowercase">{page.label}</span>
      </span>
    </NavLink>
  )
}

function PageLayout() {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const [homeIconMissing, setHomeIconMissing] = useState(false)
  const isHome = pathname === '/'
  const page = PAGES.find(({ slug }) => pathname.replace(/\/$/, '') === `/${slug}`)

  useEffect(() => {
    document.title = isHome ? `${NAME} — The Playground` : `${page?.label ?? 'Page not found'} — ${NAME}`
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo(0, 0)
    document.getElementById(isHome ? 'name' : 'page-title')?.focus({ preventScroll: true })
  }, [isHome, page, pathname])

  return (
    <div className={`relative isolate flex flex-col bg-sheet px-5 pt-3 pb-5 text-ink sm:px-10 sm:pt-4 sm:pb-10 lg:px-14 lg:pb-14 ${isHome ? 'min-h-[max(100svh,25rem)]' : 'min-h-svh'}`}>
      {page?.slug === 'about' && <AboutSquiggles />}
      <header className="pointer-events-none relative z-10 mb-3 flex flex-col items-center gap-1 sm:mb-4 sm:min-h-16 sm:flex-row sm:justify-between sm:gap-6 [&_a]:pointer-events-auto">
        <NavLink to="/" end aria-label={`${NAME} — Home`} className="group grid min-h-11 min-w-11 shrink-0 place-items-center rounded-sm px-2 focus-visible:outline-accent">
          {homeIconMissing ? (
            <span className="text-sm font-semibold">Home</span>
          ) : (
            <img src="assets/4f5e063412f5744a.svg" alt="" onError={() => setHomeIconMissing(true)} className="block h-12 w-auto group-hover:drop-shadow-[0_4px_3px_#1e1b2040] group-focus-visible:drop-shadow-[0_4px_3px_#1e1b2040] motion-safe:transition-[translate,scale,filter] motion-safe:duration-150 motion-safe:ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-focus-visible:scale-110 sm:h-14" />
          )}
        </NavLink>
        <nav aria-label="Main navigation" className="grid w-full max-w-[25.5rem] grid-cols-3 gap-2 sm:gap-4">
          {PAGES.map((item) => <SwatchLink key={item.slug} page={item} />)}
        </nav>
      </header>
      <main className={`flex min-w-0 flex-1 flex-col ${isHome ? 'absolute inset-0' : ''}`}>
        <div className={isHome ? 'flex min-w-0 flex-1 flex-col' : 'hidden'}><PaintCanvas /></div>
        <Outlet />
      </main>
    </div>
  )
}

function ContactButton({ contact }: { contact: typeof CONTACTS[number] }) {
  const [missing, setMissing] = useState(false)
  const art = missing
    ? <span className="grid size-full place-items-center rounded-lg border-2 border-ink font-script text-xl text-ink">{contact.name}</span>
    : <img src={contact.art} alt="" onError={() => setMissing(true)} className={`block size-full object-contain ${contact.fit}`} />
  const pop = `block size-[clamp(2rem,8.5vw,2.5rem)] rounded-lg ${contact.tilt} focus-visible:outline-accent motion-safe:transition-[scale,rotate,translate,filter] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1.5 hover:scale-125 hover:rotate-0 hover:drop-shadow-[0_8px_8px_#1e1b2040] focus-visible:-translate-y-1.5 focus-visible:scale-125 focus-visible:rotate-0`
  const external = contact.href.startsWith('http')

  return (
    <li>
      {contact.href ? (
        <a href={contact.href} aria-label={contact.name} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className={pop}>{art}</a>
      ) : (
        <span role="img" aria-label={contact.name} className={pop}>{art}</span>
      )}
    </li>
  )
}

// Light green squiggles from Figma, scattered behind the whole About page (menu area included) so the ones
// at the edges run off the real page border. Placed by hand to look random, around the edges and margins
// so they don't sit under the text; smaller screens show fewer.
const ABOUT_SQUIGGLES = [
  // off the top of the page
  { art: 'square', place: '-top-6 left-[4%] w-[3.75rem] rotate-[160deg] sm:left-[22%] sm:w-[4.5rem] lg:left-[16%]' },
  { art: 'round', place: '-top-8 left-[44%] hidden w-[5.5rem] -rotate-[30deg] md:block lg:left-[42%] xl:left-[50%]' },
  // down the left side
  { art: 'round', place: 'top-[20%] -left-7 w-[4rem] rotate-[20deg] sm:-left-6 sm:w-[5rem] xl:left-[2%]' },
  { art: 'square', place: 'top-[44%] -left-8 w-[4.5rem] -rotate-[15deg] sm:-left-7 sm:w-[6rem] xl:left-[3%]' },
  { art: 'round', place: 'top-[68%] -left-8 w-[4.5rem] rotate-[55deg] sm:-left-6 sm:w-[5.5rem] xl:left-[2.5%]' },
  { art: 'round', place: '-bottom-6 left-[6%] hidden w-[5.5rem] -rotate-[25deg] xl:block' },
  // down the right side
  { art: 'round', place: 'top-[22%] -right-9 w-[5rem] rotate-12 sm:top-[15%] sm:-right-5 sm:w-[8rem] lg:right-[9%]' },
  { art: 'square', place: 'top-[36%] right-[26%] hidden w-[5.5rem] -rotate-6 xl:block' },
  { art: 'round', place: 'top-[58%] -right-6 w-[5rem] rotate-[40deg] sm:-right-8 sm:w-[7rem] lg:-right-2 xl:right-[8%]' },
  { art: 'square', place: 'top-[78%] right-[28%] hidden w-[7.5rem] rotate-[14deg] md:block' },
  { art: 'round', place: 'bottom-[8%] left-[45%] hidden w-[3.5rem] rotate-[70deg] lg:block' },
  { art: 'square', place: '-bottom-5 right-[6%] w-[4.5rem] -rotate-[12deg] sm:w-[6rem]' },
] as const

function AboutSquiggles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {ABOUT_SQUIGGLES.map(({ art, place }, i) => (
        <img key={i} src={`assets/squiggle-${art}.svg`} alt="" className={`absolute block h-auto ${place}`} />
      ))}
    </div>
  )
}

function AboutPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)

  return (
    <article aria-labelledby="page-title" className="flex flex-1 flex-col px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <h1 id="page-title" tabIndex={-1}>
          <span className={headingArtMissing ? 'text-4xl font-semibold' : 'sr-only'}>About Me</span>
          {!headingArtMissing && (
            <img
              src="assets/about-heading.svg"
              alt=""
              onError={() => setHeadingArtMissing(true)}
              className="block h-auto w-[clamp(16rem,63vw,37rem)] max-w-full"
            />
          )}
        </h1>
        <div className="mt-8 max-w-[62ch] space-y-5 text-base leading-[1.75] text-copy sm:mt-10 sm:text-lg">
          {BIO.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="pt-2 text-ink">— pranavi</p>
        </div>
        <ul aria-label="Contact links" className="mt-8 flex flex-wrap items-center gap-3.5 sm:mt-10 sm:gap-5">
          {CONTACTS.map((contact) => <ContactButton key={contact.name} contact={contact} />)}
        </ul>
      </div>
    </article>
  )
}

function FilterBox({ label, active, onSelect }: { label: WorkFilter; active: boolean; onSelect: () => void }) {
  const [missing, setMissing] = useState(false)
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onSelect}
        className={`group relative isolate cursor-pointer px-5 py-1.5 font-script text-[1.45rem] leading-none text-ink focus-visible:outline-accent sm:px-6 sm:text-[1.7rem] motion-safe:transition-[rotate,translate,scale,opacity] motion-safe:duration-200 motion-safe:ease-[cubic-bezier(.34,1.56,.64,1)] ${active ? 'scale-105 rotate-0' : 'opacity-60 hover:-translate-y-1 hover:opacity-90 focus-visible:opacity-90 even:-rotate-2 odd:rotate-2'}`}
      >
        {missing
          ? <span className="absolute inset-0 -z-10 rounded-sm bg-[#e7854c]" />
          : (
            // Shrunk to button size the scribble thins out, so a mirrored second copy fills it back in.
            <span aria-hidden="true" className="absolute inset-0 -z-10">
              <img src="assets/filter-box.svg" alt="" onError={() => setMissing(true)} className="absolute inset-0 block size-full" />
              <img src="assets/filter-box.svg" alt="" className="absolute inset-0 block size-full -scale-100" />
            </span>
          )}
        <span className="relative">{label}</span>
      </button>
    </li>
  )
}

function WorkPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)
  const [filter, setFilter] = useState<WorkFilter>('all')
  const shows = (category: WorkFilter) => filter === 'all' || filter === category
  const items = WORK.filter((item) => shows(item.category))
  const empty = items.length === 0

  return (
    <section aria-labelledby="page-title" className="flex flex-1 flex-col px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <h1 id="page-title" tabIndex={-1}>
          <span className={headingArtMissing ? 'text-4xl font-semibold' : 'sr-only'}>Work</span>
          {!headingArtMissing && <img src="assets/5f8ae3482e6e729d.svg" alt="" onError={() => setHeadingArtMissing(true)} className="block h-auto w-[clamp(9rem,29vw,17rem)] max-w-full" />}
        </h1>
        <ul aria-label="Filter work" className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 sm:mt-10 sm:gap-x-6">
          {WORK_FILTERS.map((label) => <FilterBox key={label} label={label} active={filter === label} onSelect={() => setFilter(label)} />)}
        </ul>
        <p role="status" className="sr-only">{empty ? `No ${filter} yet` : `Showing ${filter === 'all' ? 'all work' : filter}`}</p>
        {/* Two columns that fill top to bottom, so cards of different heights pack together. */}
        <div className="mt-10 gap-10 md:columns-2 sm:mt-12">
          {items.map((item) => <WorkCard key={item.id} item={item} />)}
        </div>
        {empty && <p className="mt-2 -rotate-1 font-script text-[1.75rem] text-copy">no {filter} here yet, check back soon!</p>}
      </div>
    </section>
  )
}

// Windows into the original drawing keep its strokes intact while letting each figure move independently.
const FUN_DOODLES = [
  { name: 'Praneet', x: 0, y: 0, width: 402, height: 929, clip: 'polygon(0 0,100% 0,100% 21.6%,72.9% 22.7%,72.9% 100%,0 100%)', placement: 'w-full -rotate-6' },
  { name: 'Pranavi', x: 294, y: 209, width: 373, height: 722, clip: 'polygon(0 0,100% 0,100% 25.7%,91.4% 26.3%,91.4% 100%,0 100%)', placement: 'mt-7 w-[92%] justify-self-center rotate-6' },
  { name: 'Veer', x: 635, y: 395, width: 221.65, height: 550.609, clip: undefined, placement: 'mt-3 w-full -rotate-3' },
]

function FunDoodle({ doodle }: { doodle: typeof FUN_DOODLES[number] }) {
  const [missing, setMissing] = useState(false)
  const { name, x, y, width, height, clip, placement } = doodle

  return (
    <figure className={`relative ${placement}`} style={{ aspectRatio: `${width} / ${height}` }}>
      {missing ? (
        <figcaption className="grid h-full place-items-center font-script text-2xl">{name}</figcaption>
      ) : (
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: clip }}>
          <img
            src="assets/0d639dce580bf7e1.svg"
            alt={`Hand-drawn stick figure labeled ${name}`}
            onError={() => setMissing(true)}
            className="absolute block h-auto max-w-none"
            style={{ width: `${856.65 / width * 100}%`, left: `${-x / width * 100}%`, top: `${-y / height * 100}%` }}
          />
        </div>
      )}
    </figure>
  )
}

function FunBookDoodle({ reveal }: { reveal: ReturnType<typeof useReveal> }) {
  const [missing, setMissing] = useState(false)
  const handleError = () => setMissing(true)

  return (
    <figure tabIndex={0} aria-describedby="bookshelf-caption" {...reveal.handlers} className="ml-4 w-[clamp(4.5rem,11vw,6rem)] cursor-help -rotate-[9deg] rounded-lg focus-visible:outline-accent sm:ml-8 lg:mt-14 lg:ml-0 lg:justify-self-center">
      {missing ? (
        <figcaption className="text-sm text-copy">Open book doodle</figcaption>
      ) : (
        <div role="img" aria-label="Hand-painted open book with yellow pages and blue edges" className="relative aspect-[814.652/772.461]">
          <img src="assets/a255c059addda87b.svg" alt="" onError={handleError} className="absolute top-[78.19%] left-0 block h-auto w-[97.62%]" />
          <img src="assets/1fe5520c2326c8aa.svg" alt="" onError={handleError} className="absolute top-0 left-[0.2455%] block h-auto w-[99.7545%]" />
        </div>
      )}
    </figure>
  )
}

// Opens on hover, keyboard focus or tap; hover and focus are tracked apart so one ending doesn't close the other.
// closeDelay keeps the note open briefly after the pointer leaves, so it can travel onto a note
// that has something to hover (noteHandlers keep it open while the pointer is on the note).
function useReveal(closeDelay = 0) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const closeTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])
  const enter = () => {
    window.clearTimeout(closeTimer.current)
    setHover(true)
  }
  const leave = () => {
    window.clearTimeout(closeTimer.current)
    if (closeDelay) closeTimer.current = window.setTimeout(() => setHover(false), closeDelay)
    else setHover(false)
  }
  return {
    open: hover || focus,
    handlers: {
      onMouseEnter: enter,
      onMouseLeave: leave,
      onFocus: () => setFocus(true),
      onBlur: () => setFocus(false),
    },
    noteHandlers: {
      onMouseEnter: enter,
      onMouseLeave: leave,
      onFocus: () => setFocus(true),
      // Moving focus between things inside the note (books, form fields) keeps it open.
      onBlur: (e: FocusEvent) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setFocus(false)
      },
    },
  }
}

// The scribble is drawn around the text box: it reaches past each edge by a share of the box,
// so it grows with the text and the words stay in its densest middle.
function StickyNote({ id, open, art, fill, placement, photo, noteHandlers, children }: { id: string; open: boolean; art: string; fill: string; placement: string; photo?: { src: string; alt: string }; noteHandlers?: { onMouseEnter: () => void; onMouseLeave: () => void }; children: string }) {
  const [missing, setMissing] = useState(false)
  return (
    <div
      id={id}
      role="note"
      {...noteHandlers}
      className={`pointer-events-none ${noteHandlers ? 'lg:pointer-events-auto' : ''} relative z-50 mx-auto mt-[5.5rem] mb-[4rem] ${photo ? 'w-[min(20rem,calc(100vw_-_9rem))] lg:w-[24rem]' : 'w-[min(15rem,calc((100vw_-_2.5rem)/1.8))] lg:w-[21rem]'} lg:absolute lg:m-0 lg:block ${placement} motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out ${open ? 'block lg:visible lg:opacity-100' : 'hidden lg:invisible lg:opacity-0 motion-safe:lg:scale-95'}`}
    >
      <div className="relative isolate -rotate-1">
        {!missing && (
          <img
            src={art}
            alt=""
            onError={() => setMissing(true)}
            className={`absolute -z-10 block max-w-none ${photo ? 'top-[-30%] left-[-25%] h-[160%] w-[150%] lg:top-[-55%] lg:left-[-41%] lg:h-[210%] lg:w-[182%]' : 'top-[-48%] left-[-42%] h-[190%] w-[180%]'}`}
          />
        )}
        {/* With a photo the note sits side by side on wide screens, so the box keeps the scribble's wide shape;
            the scribble also reaches further past the box there, so the text stays inside its solid middle. */}
        <div className={`rounded-md ${photo ? 'lg:flex lg:items-center lg:gap-4' : ''}`} style={missing ? { background: fill, padding: '0.75rem' } : undefined}>
          {photo && (
            <img
              src={photo.src}
              alt={photo.alt}
              className="relative mb-3 block h-auto w-full drop-shadow-[0_4px_6px_#1e1b2040] lg:mb-0 lg:w-[13rem] lg:shrink-0 lg:cursor-zoom-in lg:hover:z-10 lg:hover:scale-[1.7] lg:hover:drop-shadow-[0_10px_18px_#1e1b2059] motion-safe:transition-[scale,filter] motion-safe:duration-300 motion-safe:ease-out"
            />
          )}
          <p className={`font-sans text-[13px] leading-[1.55] text-ink sm:text-[15px] ${photo ? 'lg:text-[14px] lg:leading-[1.5]' : ''}`}>{children}</p>
        </div>
      </div>
    </div>
  )
}

function FunPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)
  const [redDoodleMissing, setRedDoodleMissing] = useState(false)
  const [bowlMissing, setBowlMissing] = useState(false)
  const [cardsMissing, setCardsMissing] = useState(false)
  const [puzzleMissing, setPuzzleMissing] = useState(false)
  const siblings = useReveal()
  const games = useReveal()
  const nintendo = useReveal()
  const puzzle = useReveal(450)
  const shelf = useReveal(450)
  const recs = useBookRecs()
  const shelfScroll = useRef<HTMLDivElement>(null)
  // Scroll down to the recs shelf when a new book lands, so the visitor sees it drop in.
  useEffect(() => {
    const box = shelfScroll.current
    if (recs.fresh && box) box.scrollTo({ top: box.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [recs.fresh])
  const baking = useReveal()
  const [shelfArtMissing, setShelfArtMissing] = useState(false)

  return (
    <section aria-labelledby="page-title" className="flex flex-1 flex-col overflow-x-clip px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <h1 id="page-title" tabIndex={-1}>
          <span className={headingArtMissing ? 'text-4xl font-semibold' : 'sr-only'}>Fun</span>
          {!headingArtMissing && (
            <img
              src="assets/bf560999f5a6dfe2.svg"
              alt=""
              onError={() => setHeadingArtMissing(true)}
              className="block h-auto w-[clamp(8rem,23vw,13rem)] max-w-full"
            />
          )}
        </h1>
        <div className="mt-8 grid grid-cols-2 items-start gap-x-5 gap-y-12 sm:mt-12 sm:gap-x-12 sm:gap-y-16 lg:grid-cols-[1.5fr_.7fr_.7fr_.55fr_1fr] lg:gap-x-8 xl:gap-x-11">
          <div className="relative z-30 col-span-2 w-full lg:col-span-1 lg:max-w-[17rem]">
            <div tabIndex={0} aria-describedby="siblings-note" {...siblings.handlers} className="grid w-full max-w-[17rem] cursor-help grid-cols-[1fr_1fr_.67fr] items-start gap-3 rounded-lg px-2 focus-visible:outline-accent motion-safe:animate-[doodle-float_6.6s_ease-in-out_-1.2s_infinite]">
              {FUN_DOODLES.map((doodle) => <FunDoodle key={doodle.name} doodle={doodle} />)}
            </div>
            <StickyNote id="siblings-note" open={siblings.open} art="assets/sticky-note.svg" fill="#ffd970" placement="lg:left-[calc(100%+9.5rem)] lg:bottom-[calc(100%+3rem)]">
              i have two siblings, an older brother and a younger brother. i love spending time with them, whether we’re talking, going on walks, playing games or watching movies together.
            </StickyNote>
          </div>
          {/* On small screens the wrapper drops out of the layout, so the doodle keeps its grid cell and the note opens full width in the row below. */}
          <div className={`contents lg:relative lg:block ${nintendo.open ? 'lg:z-40' : 'lg:z-30'}`}>
            <figure tabIndex={0} aria-describedby="nintendo-note" {...nintendo.handlers} className="col-start-2 row-start-2 mr-3 w-[clamp(4.75rem,12vw,6.75rem)] cursor-help rotate-[11deg] justify-self-end rounded-lg focus-visible:outline-accent motion-safe:animate-[doodle-float_5.1s_ease-in-out_-2.4s_infinite] sm:mr-6 lg:mx-auto lg:mt-16">
              {redDoodleMissing ? (
                <figcaption className="text-sm text-copy">Nintendo Switch doodle</figcaption>
              ) : (
                <img src="assets/9ca26fabfaf4a7f6.svg" alt="Red hand-painted Nintendo Switch logo" onError={() => setRedDoodleMissing(true)} className="block h-auto w-full" />
              )}
            </figure>
            <StickyNote id="nintendo-note" open={nintendo.open} art="assets/nintendo-note.svg" fill="#9b70ff" placement="col-span-2 row-start-3 lg:left-1/2 lg:-translate-x-1/2 lg:top-[calc(100%+8.5rem)]">
              i also love playing nintendo games, from mario kart and super smash bros. to overcooked and breath of the wild. i can’t say i’m very good at any of them, though, lol.
            </StickyNote>
          </div>
          <div className={`contents lg:relative lg:block ${puzzle.open || shelf.open ? 'lg:z-40' : 'lg:z-30'}`}>
            <div className="col-start-1 row-start-2 mt-7 motion-safe:animate-[doodle-float_5.8s_ease-in-out_-0.8s_infinite] lg:mt-0">
              {!puzzleMissing && (
                <figure tabIndex={0} aria-describedby="puzzle-note" {...puzzle.handlers} className="relative z-10 -mb-3 ml-1 w-[clamp(4rem,9.5vw,5.25rem)] cursor-help rotate-[8deg] rounded-lg focus-visible:outline-accent sm:ml-5 lg:ml-0 lg:-translate-x-3">
                  <img src="assets/puzzle-piece.svg" alt="Hand-painted orange puzzle piece" onError={() => setPuzzleMissing(true)} className="block h-auto w-full" />
                </figure>
              )}
              <FunBookDoodle reveal={shelf} />
            </div>
            {!puzzleMissing && (
              <StickyNote
                id="puzzle-note"
                open={puzzle.open}
                noteHandlers={puzzle.noteHandlers}
                art="assets/puzzle-note.svg"
                fill="#ff9670"
                placement="col-span-2 row-start-3 lg:left-1/2 lg:-translate-x-1/2 lg:top-[calc(100%+7rem)]"
                photo={{ src: 'assets/venice-puzzle.webp', alt: 'Finished 1,500-piece jigsaw puzzle of a Venice canal at night, with glowing windows, an arched bridge and a gondola' }}
              >
                the first big puzzle i finished all on my own: 1,500 pieces! i’m excited to keep growing my collection :) right now i’m working on a 1,000-piece puzzle of times square.
              </StickyNote>
            )}
            {/* Stays open while the pointer or keyboard focus is on the shelf, so each book can show its title. */}
            <div
              id="bookshelf-note"
              {...shelf.noteHandlers}
              className={`relative z-50 col-span-2 row-start-3 mx-auto mt-16 mb-14 w-full max-w-[26rem] lg:absolute lg:top-[calc(100%+7.5rem)] lg:left-1/2 lg:m-0 lg:block lg:w-[38rem] lg:max-w-none lg:-translate-x-1/2 motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out ${shelf.open ? 'block lg:visible lg:opacity-100' : 'hidden lg:invisible lg:opacity-0 motion-safe:lg:scale-95'}`}
            >
              <div className="relative isolate -rotate-1">
                {!shelfArtMissing && (
                  <img src="assets/bookshelf-note.svg" alt="" onError={() => setShelfArtMissing(true)} className="absolute top-[-9%] left-[-8%] -z-10 block h-[118%] w-[116%] max-w-none lg:top-[-24%] lg:left-[-22%] lg:h-[142%] lg:w-[144%]" />
                )}
                <p id="bookshelf-caption" className="sr-only">My bookshelf: books I’ve read, books I want to read and books visitors recommended</p>
                {/* The shelf scrolls inside the swatch, so the note stays compact; the form stays in view below it. */}
                <div
                  ref={shelfScroll}
                  tabIndex={0}
                  aria-label="Bookshelf, scrollable"
                  className="shelf-scroll max-h-[min(22rem,55vh)] overflow-y-auto overscroll-contain rounded-md pt-10 pr-2 pb-6 focus-visible:outline-accent lg:max-h-[20rem]"
                >
                  <Bookshelf wide={false} recs={recs.books} fresh={recs.fresh} className="lg:hidden" />
                  <Bookshelf wide recs={recs.books} fresh={recs.fresh} className="hidden lg:block" />
                </div>
                {RECS_ENABLED && <BookRecForm add={recs.add} />}
              </div>
            </div>
          </div>
          {!bowlMissing && (
            <div className={`contents lg:relative lg:mt-44 lg:block lg:justify-self-center ${baking.open ? 'lg:z-40' : 'lg:z-30'}`}>
              <figure tabIndex={0} aria-describedby="baking-note" {...baking.handlers} className="col-span-2 ml-[14%] w-[clamp(3.75rem,15vw,5rem)] cursor-help -rotate-[10deg] rounded-lg focus-visible:outline-accent motion-safe:animate-[doodle-float_6.1s_ease-in-out_-1.7s_infinite] lg:ml-0 lg:w-[6rem]">
                <img src="assets/mixing-bowl.svg" alt="Hand-painted blue mixing bowl of batter with a whisk" onError={() => setBowlMissing(true)} className="block h-auto w-full" />
              </figure>
              <StickyNote id="baking-note" open={baking.open} art="assets/baking-note.svg" fill="#88e6b9" placement="col-span-2 lg:left-1/2 lg:-translate-x-1/2 lg:bottom-[calc(100%+6rem)]">
                baking has always been a small part of me, starting with helping my mom make granola for the two of us. i baked banana bread on my own for the first time in 6th grade, and since then i’ve baked everything from brownies and cookies to oreo cake, gingerbread cookies and more. i find measuring and mixing everything exhilarating, and it helps me take my mind off things.
              </StickyNote>
            </div>
          )}
          <div className="relative z-30 col-span-2 flex w-full flex-col lg:col-span-1 lg:mt-8">
            <div tabIndex={0} aria-describedby="games-note" {...games.handlers} className="mr-[9%] w-[clamp(8rem,24vw,12.5rem)] max-w-full cursor-help self-end rounded-lg focus-visible:outline-accent lg:mr-0">
            <figure className="-rotate-6 motion-safe:animate-[doodle-float_7.2s_ease-in-out_-3.4s_infinite]">
              {cardsMissing ? (
                <figcaption className="text-sm text-copy">Three painted cards</figcaption>
              ) : (
                <div className="relative">
                  <img src="assets/3af02dea9d834276.svg" alt="Three hand-drawn cards with a purple squiggle, green ovals, and red diamonds" onError={() => setCardsMissing(true)} className="block h-auto w-full" />
                  <svg aria-hidden="true" viewBox="0 0 1186.42 475.422" className="pointer-events-none absolute inset-0 size-full">
                    <path d="M1166.39 30.9135C1163 128 1165 224 1168 318C1169 357 1171 393 1172.92 424.828" fill="none" stroke="black" strokeWidth="27" strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </figure>
            </div>
            <StickyNote id="games-note" open={games.open} art="assets/games-note.svg" fill="#70e0ff" placement="lg:left-auto lg:right-[7rem] lg:bottom-[calc(100%+6rem)]">
              one of my favorite pastimes is playing board games with friends and family. my all-time favorite is set, a pattern-recognition game, and i’m always looking for worthy opponents. a few other games i love are splendor, codenames and jenga.
            </StickyNote>
          </div>
        </div>
      </div>
    </section>
  )
}

function InnerPage() {
  const { slug } = useParams()
  if (slug === 'about') return <AboutPage />
  if (slug === 'work') return <WorkPage />
  if (slug === 'other') return <FunPage />

  return (
    <article aria-labelledby="page-title" className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10 sm:py-18 lg:px-14">
      <div className="grid w-full max-w-5xl gap-10 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-12 lg:gap-20">
        <div>
          <p className="flex items-center gap-3 font-mono text-sm uppercase tracking-[.14em] text-swatch">
            <span className="h-px w-8 bg-swatch" /> Off the canvas
          </p>
          <h1 id="page-title" tabIndex={-1} className="mt-4 w-fit font-script text-[clamp(3.5rem,10vw,8.25rem)] leading-[.95] font-bold">Page not found</h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-copy sm:text-lg">There’s nothing painted here yet. You can head back to the canvas.</p>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-swatch underline-offset-4 hover:underline focus-visible:outline-accent">
            <span aria-hidden="true">←</span> Back to the canvas
          </Link>
        </div>
      </div>
    </article>
  )
}

const router = createHashRouter([
  {
    path: '/',
    Component: PageLayout,
    children: [
      { index: true, element: null },
      { path: ':slug', Component: InnerPage },
      { path: '*', Component: InnerPage },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
