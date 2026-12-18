import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// Hand-drawn pieces for the Work page. Every border is drawn in code and sized to its card, so it stays
// straight and neat at any width while each stroke still wobbles like a brush. Two of them follow
// drawings in the Figma file: the scallop (Group 31) and the starburst (Group 33).

export const INK = '#1e1b20'
const SHEET = '#fdfcf9'

export type FrameKind = 'scallop' | 'burst' | 'dashed' | 'wave' | 'double' | 'loops' | 'tape'

function rng(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const f = (n: number) => n.toFixed(1)
type Pt = [number, number]

// Walks the four sides clockwise. For each side it hands the drawer a point function:
// at(distance along the side, distance outward from it).
function eachSide(w: number, h: number, inset: number, draw: (at: (along: number, out: number) => Pt, length: number, side: number) => void) {
  const corners: Pt[] = [[inset, inset], [w - inset, inset], [w - inset, h - inset], [inset, h - inset]]
  corners.forEach((from, side) => {
    const to = corners[(side + 1) % 4]
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const ux = (to[0] - from[0]) / length, uy = (to[1] - from[1]) / length
    draw((along, out) => [from[0] + ux * along + uy * out, from[1] + uy * along - ux * out], length, side)
  })
}

const P = ([x, y]: Pt) => `${f(x)},${f(y)}`

// Group 31: round lobes that bulge outward and meet in little pinched cusps.
function scallop(w: number, h: number, inset: number, r: () => number) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = `M${inset},${inset}`
  eachSide(w, h, inset, (at, length) => {
    const count = Math.max(2, Math.round(length / 54))
    const stops = [0, ...Array.from({ length: count - 1 }, (_, i) => (i + 1 + j(0.16)) / count), 1]
    for (let i = 0; i < count; i++) {
      const a = stops[i] * length, b = stops[i + 1] * length, span = b - a
      const bulge = span * (0.62 + j(0.1)), lean = span * j(0.12)
      d += ` C${P(at(a + span * 0.04 + lean, bulge))} ${P(at(b - span * 0.04 + lean, bulge))} ${P(at(b, i === count - 1 ? 0 : j(2.2)))}`
    }
  })
  return d
}

// Group 33: a starburst of uneven spikes, each side a little bent like a quick pen stroke.
function burst(w: number, h: number, inset: number, r: () => number) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = `M${inset},${inset}`
  eachSide(w, h, inset, (at, length) => {
    const count = Math.max(2, Math.round(length / 50))
    const span = length / count
    for (let i = 0; i < count; i++) {
      const a = i * span, b = (i + 1) * span
      const tip = at(a + span * (0.5 + j(0.14)), 20 + j(8))
      const back = at(b, i === count - 1 ? 0 : -4 + j(3))
      d += ` Q${P(at(a + span * 0.3, 6 + j(4)))} ${P(tip)} Q${P(at(b - span * 0.25, 8 + j(4)))} ${P(back)}`
    }
  })
  return d
}

// A gentle wave that swells in and out along each side.
function wave(w: number, h: number, inset: number, r: () => number) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = `M${inset},${inset}`
  eachSide(w, h, inset, (at, length) => {
    const count = Math.max(2, Math.round(length / 42) & ~1)
    const span = length / count
    for (let i = 0; i < count; i++) {
      const out = (i % 2 ? -1 : 1) * (8 + j(2.5))
      d += ` C${P(at(i * span + span * 0.35, out))} ${P(at(i * span + span * 0.65, out))} ${P(at((i + 1) * span, 0))}`
    }
  })
  return d
}

// Cursive loops strung along each side, like the swirl under the Work heading.
function loops(w: number, h: number, inset: number, r: () => number) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = `M${inset},${inset}`
  eachSide(w, h, inset, (at, length) => {
    const count = Math.max(1, Math.round(length / 84))
    const span = length / count
    for (let i = 0; i < count; i++) {
      const c = i * span + span * (0.5 + j(0.08)), size = 10 + j(1.5)
      d += ` Q${P(at(c - span * 0.3, j(2)))} ${P(at(c - size, 0))}`
      d += ` C${P(at(c + size * 2.6, size * 3))} ${P(at(c - size * 2.6, size * 3))} ${P(at(c + size, 0))}`
      d += ` Q${P(at(c + span * 0.3, j(2)))} ${P(at((i + 1) * span, 0))}`
    }
  })
  return d
}

// One rough rectangle: each side bows slightly and runs a little past the corner.
function roughBox(w: number, h: number, inset: number, r: () => number, overshoot = 6) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = ''
  eachSide(w, h, inset, (at, length) => {
    d += ` M${P(at(-overshoot * r(), j(1.5)))} Q${P(at(length * (0.5 + j(0.15)), j(3)))} ${P(at(length + overshoot * r(), j(1.5)))}`
  })
  return d
}

// Uneven hand-drawn dashes, like the border around the About Me heading.
function dashes(w: number, h: number, inset: number, r: () => number) {
  const j = (n: number) => (r() - 0.5) * 2 * n
  let d = ''
  eachSide(w, h, inset, (at, length) => {
    let pos = j(4)
    while (pos < length - 8) {
      const end = Math.min(length, pos + 16 + r() * 14)
      d += ` M${P(at(pos, j(1.8)))} Q${P(at((pos + end) / 2, j(2.2)))} ${P(at(end, j(1.8)))}`
      pos = end + 11 + r() * 9
    }
  })
  return d
}

const INSET: Record<FrameKind, number> = { scallop: 30, burst: 32, dashed: 10, wave: 14, double: 12, loops: 38, tape: 14 }

function useSize<T extends Element>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}

function FrameArt({ kind, color, seed, w, h }: { kind: FrameKind; color: string; seed: string; w: number; h: number }) {
  const r = rng(seed)
  const inset = INSET[kind]
  const stroke = { stroke: color, strokeWidth: 4.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  const paper = <rect x={inset} y={inset} width={w - inset * 2} height={h - inset * 2} fill={SHEET} />
  switch (kind) {
    case 'scallop':
    case 'burst':
    case 'wave':
    case 'loops': {
      const d = { scallop, burst, wave, loops }[kind](w, h, inset, r)
      return (
        <>
          <path d={d} fill={SHEET} stroke="none" />
          <path d={d} {...stroke} />
          {/* a lighter second pass over the start, like the brush going round twice */}
          <path d={d} {...stroke} strokeWidth={2} strokeOpacity={0.45} strokeDasharray="70 100000" transform="translate(-2.5 2)" />
        </>
      )
    }
    case 'dashed':
      return <>{paper}<path d={dashes(w, h, inset, r)} {...stroke} /></>
    case 'double':
      return <>{paper}<path d={roughBox(w, h, inset, r)} {...stroke} /><path d={roughBox(w, h, inset + 8, r, 4)} {...stroke} strokeWidth={2.6} /></>
    case 'tape': {
      const piece = (x: number, y: number, turn: number) => (
        <g transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M-38 -11 L36 -13 L39 -7 L37 0 L39 7 L37 12 L-37 13 L-40 7 L-38 0 L-40 -6 Z" fill="#ffd970" fillOpacity={0.85} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      )
      return <>{paper}<path d={roughBox(w, h, inset, r)} {...stroke} />{piece(inset + 22, inset + 2, -32)}{piece(w - inset - 22, inset + 2, 30)}</>
    }
  }
}

export function DrawnFrame({ kind, color, seed, className = '', children }: { kind: FrameKind; color: string; seed: string; className?: string; children: ReactNode }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const pad = INSET[kind] + 24
  return (
    <div ref={ref} className={`relative ${className}`}>
      {w > 0 && h > 0 && (
        <svg aria-hidden="true" width={w} height={h} className="pointer-events-none absolute inset-0 overflow-visible">
          <FrameArt kind={kind} color={color} seed={seed} w={w} h={h} />
        </svg>
      )}
      <div className="relative px-[var(--pad)] py-[calc(var(--pad)+0.25rem)] max-sm:px-[calc(var(--pad)-0.6rem)]" style={{ '--pad': `${pad}px` } as CSSProperties}>{children}</div>
    </div>
  )
}

// A wobbly line that stretches to its box without thickening.
function Scribble({ d, color = INK, width = 2.4, className = '' }: { d: string; color?: string; width?: number; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute overflow-visible ${className}`}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

// A link inside a blurb, marked with a wobbly hand-drawn squiggle instead of a straight underline.
const LINK_SQUIGGLE = 'M1 52 C6 18 12 86 20 50 S32 16 40 54 S54 84 61 46 S74 20 81 55 S93 78 99 38'

export function SquiggleLink({ href, color, children }: { href: string; color: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group/link relative inline-block whitespace-nowrap rounded-sm focus-visible:outline-accent motion-safe:transition-transform motion-safe:duration-200 hover:-translate-y-0.5">
      {children}
      <Scribble d={LINK_SQUIGGLE} color={color} width={2.4} className="-bottom-1.5 left-0 h-2 w-full motion-safe:transition-transform motion-safe:duration-200 group-hover/link:scale-y-150" />
    </a>
  )
}

const UNDERLINE = 'M1 62 C16 40 26 82 41 58 S66 38 78 60 S93 70 99 48'
const LOOP = 'M8 30 C22 2 84 0 96 34 C104 62 70 98 34 94 C6 90 -6 58 10 30 C20 14 44 8 62 10'
const BOX = 'M2 4 L97 2 L99 96 L3 98 Z M5 1 L99 6'

export type WorkItem = {
  id: string
  category: 'internships' | 'comps' | 'side projects'
  kicker: string
  title: string
  role: string
  blurb: ReactNode
  tags: string[]
  frame: FrameKind
  color: string
  href?: string
  linkLabel?: string
}

export function WorkCard({ item }: { item: WorkItem }) {
  const { id, kicker, title, role, blurb, tags, frame, color, href, linkLabel = 'see it' } = item
  return (
    <article aria-labelledby={`${id}-title`} className="mb-8 break-inside-avoid font-script text-ink">
      <DrawnFrame kind={frame} color={color} seed={id}>
        <p className="-rotate-1 text-lg leading-tight text-copy">{kicker}</p>
        <h2 id={`${id}-title`} className="relative mt-1 inline-block text-[2.6rem] leading-none sm:text-[3rem]">
          {title}
          <Scribble d={UNDERLINE} color={color} width={3.2} className="-bottom-2.5 left-0 h-3 w-full" />
        </h2>
        <p className="mt-4 text-xl leading-tight text-copy">{role}</p>
        <p className="mt-3 text-[1.35rem] leading-[1.25]">{blurb}</p>
        <ul aria-label="Skills" className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xl">
          {tags.map((tag) => (
            <li key={tag} className="relative px-3 py-1">
              <Scribble d={LOOP} color={color} width={2} className="-inset-x-1 -inset-y-1 size-[calc(100%+0.5rem)]" />
              {tag}
            </li>
          ))}
        </ul>
        {href && (
          // Stand-in for the hand-drawn link button that will replace it.
          <a href={href} target="_blank" rel="noreferrer" className="relative mt-7 ml-auto flex w-fit -rotate-2 items-center gap-2 px-5 py-2 text-2xl focus-visible:outline-accent motion-safe:transition-transform motion-safe:duration-200 hover:-translate-y-1 hover:rotate-0">
            <Scribble d={BOX} width={2.6} className="inset-0 size-full" />
            {linkLabel}
            <svg aria-hidden="true" viewBox="0 0 40 20" className="h-4 w-8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 11 C12 9 24 11 36 10 M28 3 C31 6 34 8 37 10 C33 12 30 15 27 18" />
            </svg>
          </a>
        )}
      </DrawnFrame>
    </article>
  )
}
