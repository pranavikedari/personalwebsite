import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { createHashRouter, Link, NavLink, Outlet, RouterProvider, useLocation, useParams } from 'react-router'

const NAME = 'Pranavi Kedari'
const LETTERING = ['assets/pranavi-lettering.svg', 'assets/kedari-lettering.svg']
const SWATCH = 'assets/71ccca94d458c656.svg'
const PAGES = [
  { slug: 'about', label: 'About Me' },
  { slug: 'work', label: 'Work' },
  { slug: 'other', label: 'Fun' },
]
const BIO = [
  "hi, i'm pranavi! i'm a computer science student at the university of georgia.",
  "i first got hooked on cs through a khan academy course on html and css. it blew my mind that typing <h1>hello world</h1> could put words on a screen. in middle school i built my first website, a collection of my younger brother's favorite songs, and i haven't stopped building since. through high school and now in college, i've explored data science, ui/ux design and ai, following whatever made me curious.",
  "these days i'm on a mission to build things that are cool and genuinely helpful to people. if you have advice, want to collaborate or just want to say hi, i'd love to hear from you!",
]
const PROJECTS = [
  {
    id: 'first-website', type: 'playlist', title: 'My first website', label: 'HTML + CSS',
    summary: "A little website for my younger brother’s favorite songs.",
    detail: 'I built this in middle school after learning HTML and CSS on Khan Academy. It was the first time I made something on the web for someone else.',
    surface: 'bg-[#f1edf8]', ink: 'text-[#603f85]',
  },
  {
    id: 'design-explorations', type: 'sketch', title: 'UI/UX explorations', label: 'Design notes',
    summary: 'Sketches about how screens are put together.',
    detail: 'UI/UX is one of the areas I’ve explored alongside computer science. The illustration is a sketch for this portfolio, not a screenshot of a finished project.',
    surface: 'bg-[#f8efdd]', ink: 'text-[#805219]',
  },
] as const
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

function NameHeading() {
  const [artUnavailable, setArtUnavailable] = useState(false)

  return (
    <h1 id="name" tabIndex={-1} className="w-full">
      <span className={artUnavailable ? 'text-5xl font-medium tracking-tight' : 'sr-only'}>{NAME}</span>
      {!artUnavailable && (
        <span aria-hidden="true" className="flex flex-col items-center justify-center gap-[calc(var(--letter-height)*.32)] [--letter-height:clamp(1.75rem,13vw,5rem)] md:flex-row md:[--letter-height:clamp(3rem,8vw,7.5rem)]">
          {LETTERING.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              draggable={false}
              onError={() => setArtUnavailable(true)}
              className="block h-[var(--letter-height)] w-auto"
            />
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
    if (event.pointerType !== 'mouse' && event.type === 'pointermove' && event.buttons === 0) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (keyboardCursor) setKeyboardCursor(null)
    paint({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
  }

  function paintKeyboard(event: KeyboardEvent<HTMLCanvasElement>) {
    const deltas: Record<string, [number, number]> = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14], ' ': [0, 0] }
    const delta = deltas[event.key]
    if (!delta) return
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
          tabIndex={0}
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
          className="absolute inset-0 size-full touch-none cursor-crosshair opacity-65 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
        />
        <p id="keyboard-guide" className="sr-only">Use the arrow keys to paint. Press Space to dab paint in place.</p>
        {keyboardCursor && <span aria-hidden="true" className="pointer-events-none absolute size-5 -translate-1/2 rounded-full border border-ink" style={{ left: keyboardCursor.x, top: keyboardCursor.y }} />}

        <div className="pointer-events-none relative flex flex-1 items-center justify-center px-3 text-center">
          <NameHeading />
        </div>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:bottom-6">
          <div role="group" aria-label="Brush color" className="pointer-events-auto flex rounded-full border border-frame bg-sheet p-0.5 sm:px-1">
            {[{ name: 'Rainbow brush', hex: null }, ...COLORS].map(({ name, hex }) => (
              <button key={name} type="button" title={name} aria-label={name} aria-pressed={color === hex} onClick={() => { setColor(hex); stroke.current = null }} className="group grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                <span className="grid size-7 place-items-center rounded-full border border-transparent group-hover:border-frame group-aria-pressed:border-ink">
                  <span className="size-[17px] rounded-full" style={{ background: hex ?? RAINBOW_SWATCH }} />
                </span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="Clear canvas" title="Clear canvas" onClick={clear} className="pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-full border border-frame bg-sheet hover:border-ink focus-visible:outline-2 focus-visible:outline-accent">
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
        <span className="pb-0.5 lowercase [text-shadow:0_0_2px_#5b1139,0_1px_1px_#5b1139]">{page.label}</span>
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

function AboutPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)

  return (
    <article aria-labelledby="page-title" className="flex flex-1 flex-col px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <h1 id="page-title" tabIndex={-1}>
          <span className={headingArtMissing ? 'text-4xl font-semibold' : 'sr-only'}>About Me</span>
          {!headingArtMissing && (
            <img
              src="assets/about-group-5-weighted.svg"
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
      </div>
    </article>
  )
}

function ProjectIllustration({ type }: { type: typeof PROJECTS[number]['type'] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 232" className="h-auto w-full max-w-[420px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {type === 'playlist' ? (
        <>
          <path d="M61 176q-19 3-30 17m25-35q-17-3-25-9m305-97 11-21m-1 32 25-6m-13 21 17 4" />
          <g transform="rotate(-5 179 110)">
            <rect x="75" y="39" width="230" height="155" rx="13" fill="#fdfcf9" />
            <path d="M75 66h230m-211-13h1m10 0h1m10 0h1m-17 34h111m-111 62h76m-76 20h59" />
            <rect x="97" y="100" width="43" height="33" rx="5" fill="#dfd1f0" />
            <path d="m116 108 12 8-12 8zM154 110h66m-66 13h48" />
          </g>
          <g transform="rotate(10 304 146)">
            <circle cx="304" cy="146" r="48" fill="#dfd1f0" />
            <circle cx="304" cy="146" r="30" strokeDasharray="3 5" />
            <path d="M310 151v-25l14-3v8l-14 3m0 17c-1 10-18 12-18 4 1-6 10-9 18-4Z" fill="#fdfcf9" />
          </g>
        </>
      ) : (
        <>
          <path d="M71 73 57 64m10 29-24 1m305 62 23-9m-14 24 19 3" />
          <g transform="rotate(-8 162 116)">
            <rect x="83" y="39" width="157" height="155" rx="10" fill="#fdfcf9" />
            <path d="M103 59h72m-72 111h116m-116 10h87" />
            <rect x="103" y="76" width="114" height="70" rx="6" fill="#f3dfb6" />
            <path d="m115 136 26-29 23 18 21-28 22 39m-72-44h1" />
          </g>
          <g transform="rotate(8 270 111)">
            <rect x="228" y="25" width="90" height="173" rx="14" fill="#fdfcf9" />
            <path d="M258 39h28m-42 17h58m-52 77h43m-43 12h31" />
            <rect x="244" y="67" width="58" height="51" rx="6" fill="#f3dfb6" />
            <path d="m256 105 15-16 19 16" />
            <rect x="249" y="162" width="47" height="15" rx="7" fill="#f3dfb6" />
          </g>
        </>
      )}
    </svg>
  )
}

function ProjectCard({ project }: { project: typeof PROJECTS[number] }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article aria-labelledby={`${project.id}-title`} className={`flex flex-col rounded-[1.65rem] p-5 sm:p-7 ${project.surface}`}>
      <div className="flex items-start justify-between gap-3 border-b border-ink/15 pb-4">
        <div>
          <p className={`font-mono text-sm ${project.ink}`}>{project.label}</p>
          <h2 id={`${project.id}-title`} className="mt-1 font-script text-[2.4rem] leading-none sm:text-[2.75rem]">{project.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-copy sm:text-base">{project.summary}</p>
        </div>
        <button
          type="button"
          aria-label={`${expanded ? 'Hide' : 'Show'} details for ${project.title}`}
          aria-expanded={expanded}
          aria-controls={`${project.id}-details`}
          onClick={() => setExpanded(!expanded)}
          className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-current bg-sheet hover:shadow-sm focus-visible:outline-accent ${project.ink}`}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={expanded ? 'M5 12h14' : 'M6 18 18 6M8 6h10v10'} />
          </svg>
        </button>
      </div>
      <div className={`grid flex-1 place-items-center py-4 ${project.ink}`}>
        <ProjectIllustration type={project.type} />
      </div>
      <p id={`${project.id}-details`} hidden={!expanded} className="border-t border-ink/15 pt-4 text-base leading-relaxed text-copy">{project.detail}</p>
    </article>
  )
}

function WorkPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)
  return (
    <section aria-labelledby="page-title" className="flex flex-1 flex-col px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <h1 id="page-title" tabIndex={-1}>
          <span className={headingArtMissing ? 'text-4xl font-semibold' : 'sr-only'}>Work</span>
          {!headingArtMissing && <img src="assets/5f8ae3482e6e729d.svg" alt="" onError={() => setHeadingArtMissing(true)} className="block h-auto w-[clamp(9rem,29vw,17rem)] max-w-full" />}
        </h1>
        <div className="mt-8 grid gap-5 md:grid-cols-2 md:items-start sm:mt-10">
          {PROJECTS.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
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

function FunBookDoodle() {
  const [missing, setMissing] = useState(false)
  const handleError = () => setMissing(true)

  return (
    <figure className="ml-4 w-[clamp(4.5rem,11vw,6rem)] -rotate-[9deg] sm:ml-8 lg:mt-14 lg:ml-0 lg:justify-self-center">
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
function useReveal() {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  return {
    open: hover || focus,
    handlers: {
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      onFocus: () => setFocus(true),
      onBlur: () => setFocus(false),
    },
  }
}

// The scribble is drawn around the text box: it reaches past each edge by a share of the box,
// so it grows with the text and the words stay in its densest middle.
function StickyNote({ id, open, art, fill, placement, children }: { id: string; open: boolean; art: string; fill: string; placement: string; children: string }) {
  const [missing, setMissing] = useState(false)
  return (
    <div
      id={id}
      role="note"
      className={`pointer-events-none relative z-50 mx-auto mt-[5.5rem] mb-[4rem] w-[min(15rem,calc((100vw_-_2.5rem)/1.8))] lg:absolute lg:m-0 lg:block lg:w-[21rem] ${placement} motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out ${open ? 'block lg:visible lg:opacity-100' : 'hidden lg:invisible lg:opacity-0 motion-safe:lg:scale-95'}`}
    >
      <div className="relative isolate -rotate-1">
        {!missing && (
          <img src={art} alt="" onError={() => setMissing(true)} className="absolute -z-10 block max-w-none" style={{ top: '-48%', left: '-42%', width: '180%', height: '190%' }} />
        )}
        <p className="rounded-md font-sans text-[13px] leading-[1.55] text-ink sm:text-[15px]" style={missing ? { background: fill, padding: '0.75rem' } : undefined}>{children}</p>
      </div>
    </div>
  )
}

function FunPage() {
  const [headingArtMissing, setHeadingArtMissing] = useState(false)
  const [redDoodleMissing, setRedDoodleMissing] = useState(false)
  const [cardsMissing, setCardsMissing] = useState(false)
  const [puzzleMissing, setPuzzleMissing] = useState(false)
  const siblings = useReveal()
  const games = useReveal()

  return (
    <section aria-labelledby="page-title" className="flex flex-1 flex-col px-5 pt-8 pb-12 sm:px-10 sm:pt-12 sm:pb-16 lg:px-14">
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
        <div className="mt-8 grid grid-cols-2 items-start gap-x-5 gap-y-12 sm:mt-12 sm:gap-x-12 sm:gap-y-16 lg:grid-cols-[1.6fr_.7fr_.7fr_1.15fr] lg:gap-x-9 xl:gap-x-12">
          <div className="relative z-30 col-span-2 w-full lg:col-span-1 lg:max-w-[17rem]">
            <div tabIndex={0} aria-describedby="siblings-note" {...siblings.handlers} className="grid w-full max-w-[17rem] cursor-help grid-cols-[1fr_1fr_.67fr] items-start gap-3 rounded-lg px-2 focus-visible:outline-accent motion-safe:animate-[doodle-float_6.6s_ease-in-out_-1.2s_infinite]">
              {FUN_DOODLES.map((doodle) => <FunDoodle key={doodle.name} doodle={doodle} />)}
            </div>
            <StickyNote id="siblings-note" open={siblings.open} art="assets/sticky-note.svg" fill="#ffd970" placement="lg:left-[calc(100%+9.5rem)] lg:bottom-[calc(100%+3rem)]">
              i have two siblings, an older brother and a younger brother. i love spending time with them, whether we’re talking, going on walks, playing games or watching movies together.
            </StickyNote>
          </div>
          <figure className="col-start-2 row-start-2 mr-3 w-[clamp(4.75rem,12vw,6.75rem)] rotate-[11deg] justify-self-end motion-safe:animate-[doodle-float_5.1s_ease-in-out_-2.4s_infinite] sm:mr-6 lg:col-start-auto lg:row-start-auto lg:mt-3 lg:mr-0 lg:justify-self-center">
            {redDoodleMissing ? (
              <figcaption className="text-sm text-copy">Red-and-white doodle</figcaption>
            ) : (
              <img src="assets/9ca26fabfaf4a7f6.svg" alt="Red hand-painted square with two white curved shapes" onError={() => setRedDoodleMissing(true)} className="block h-auto w-full" />
            )}
          </figure>
          <div className="col-start-1 row-start-2 mt-7 motion-safe:animate-[doodle-float_5.8s_ease-in-out_-0.8s_infinite] lg:col-start-auto lg:row-start-auto lg:mt-0">
            {!puzzleMissing && (
              <figure className="relative z-10 -mb-3 ml-1 w-[clamp(4rem,9.5vw,5.25rem)] rotate-[8deg] sm:ml-5 lg:ml-0 lg:-translate-x-3">
                <img src="assets/puzzle-piece.svg" alt="Hand-painted orange puzzle piece" onError={() => setPuzzleMissing(true)} className="block h-auto w-full" />
              </figure>
            )}
            <FunBookDoodle />
          </div>
          <div className="relative z-30 col-span-2 flex w-full flex-col lg:col-span-1 lg:mt-24">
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
            <StickyNote id="games-note" open={games.open} art="assets/games-note.svg" fill="#70e0ff" placement="lg:left-auto lg:right-[7rem] lg:bottom-[calc(100%+9.5rem)]">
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
