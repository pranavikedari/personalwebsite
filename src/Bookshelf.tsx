import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { BOOKS, type ShelfBook } from './books'

// Every book is drawn by code in the same bold style as the page's doodles: a solid paint fill that
// misses the lines a little, one thick wobbly outline, wobbly bands and a handwritten title.
// The wobble is seeded by the book's id, so each book looks different but the same on every visit.

const INK = '#1e1b20'
const GAP = 3
const SIDE = 18
const HEADROOM = 22
const PLANK = 14

function rng(seed: string) {
  let s = 0
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = (v: number) => v.toFixed(1)
type Rand = () => number
type Point = [number, number]

// Cover colors pushed a little brighter so the shelf sits with the page's bold palette.
function brighten(hex: string) {
  const v = parseInt(hex.slice(1), 16)
  const [r, g, b] = [v >> 16, (v >> 8) & 255, v & 255].map((c) => c / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let l = (max + min) / 2
  if (l > 0.86) return hex
  const d = max - min
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  s = Math.min(1, s + 0.15)
  l = Math.min(0.78, Math.max(0.36, l * 1.15))
  return `hsl(${Math.round(h * 60 + 360) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`
}

function inkFor(hex: string) {
  const v = parseInt(hex.slice(1), 16)
  const lum = (0.2126 * (v >> 16) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255)) / 255
  return lum > 0.5 ? INK : '#fdfcf9'
}

// A solid painted shape that slips off the outline a little, like a quick brush fill.
function paint(r: Rand, x: number, y: number, w: number, h: number) {
  const ox = (r() - 0.5) * 5, oy = (r() - 0.5) * 4
  const pts: Point[] = [[1 + ox, 2 + oy], [w * 0.5, oy + (r() - 0.5) * 3], [w - 1 + ox + r() * 3, 1 + oy], [w + ox + r() * 3, h * 0.5], [w + ox, h - 1 + oy], [w * 0.5, h + oy + r() * 2], [ox - r() * 3, h + oy], [ox - r() * 3, h * 0.5]]
  return 'M' + pts.map(([px, py]) => `${n(x + px)} ${n(y + py)}`).join(' L') + 'Z'
}

// One continuous outline through slightly-off corners, with softly bent sides.
function outline(r: Rand, c: Point[]) {
  let d = `M${n(c[0][0])} ${n(c[0][1])}`
  for (let i = 1; i <= c.length; i++) {
    const [ax, ay] = c[i - 1], [bx, by] = c[i % c.length]
    d += ` Q${n((ax + bx) / 2 + (r() - 0.5) * 2.5)} ${n((ay + by) / 2 + (r() - 0.5) * 2.5)} ${n(bx)} ${n(by)}`
  }
  return d + 'Z'
}

function wobblyLine(r: Rand, [x1, y1]: Point, [x2, y2]: Point) {
  return `M${n(x1 - 1 - r() * 1.5)} ${n(y1 + (r() - 0.5) * 1.5)} Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + (r() - 0.5) * 3)} ${n(x2 + 1 + r() * 1.5)} ${n(y2 + (r() - 0.5) * 1.5)}`
}

function rect(r: Rand, x: number, y: number, w: number, h: number): Point[] {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([px, py]) => [px + (r() - 0.5) * 3, py + (r() - 0.5) * 3])
}

type DrawnBook = {
  book: ShelfBook
  x: number
  base: number
  w: number
  h: number
  fill: string
  ink: string
  paint: string
  outline: string
  bands: string[]
  title: { x: number; y: number; size: number; text: string; fit?: number } | null
}

function drawBook(book: ShelfBook, x: number, base: number): DrawnBook {
  const r = rng(book.id)
  // Thin spines are widened and all are shortened a little, so titles have room and the shelf stays compact.
  const w = 16 + book.width * 0.75
  const h = book.height * 0.78
  const y = base - h
  const fill = brighten(book.spine)
  const bands: string[] = []
  const style = r()
  if (style < 0.8) {
    const t1 = y + h * (0.08 + r() * 0.04), t2 = y + h * (0.9 - r() * 0.04)
    bands.push(wobblyLine(r, [x, t1], [x + w, t1 + (r() - 0.5) * 3]), wobblyLine(r, [x, t2], [x + w, t2 + (r() - 0.5) * 3]))
    if (style < 0.3) bands.push(wobblyLine(r, [x, t1 + 7], [x + w, t1 + 7 + (r() - 0.5) * 2]))
  }
  const text = (book.spineTitle ?? book.title.split(/[:(]/)[0].trim()).toLowerCase()
  const size = Math.max(15, Math.min(22, w * 0.6))
  const room = h * 0.7
  return {
    book, x, base, w, h, fill,
    ink: inkFor(book.spine),
    paint: paint(r, x, y, w, h),
    outline: outline(r, rect(r, x, y, w, h)),
    bands,
    title: { x: x + w / 2 + (r() - 0.5) * 2, y: y + h / 2 + (r() - 0.5) * 4, size, text, fit: text.length * size * 0.42 > room ? room : undefined },
  }
}

type Segment = { label?: string; books: ShelfBook[] }
type Label = { x: number; y: number; text: string }

const LABEL = 38
const LABEL_SIZE = 31
const SEGMENT_GAP = 40
const bookWidth = (b: ShelfBook) => 16 + b.width * 0.75
// A leaning book needs the room its top swings into, or it covers its neighbor's title.
const leanRoom = (b: ShelfBook) => Math.abs(Math.sin((b.lean * Math.PI) / 180)) * b.height * 0.78
const booksWidth = (seg: Segment) => seg.books.reduce((sum, b) => sum + bookWidth(b) + leanRoom(b) + GAP, -GAP)
// Roughly how wide a handwritten label is, so a group with few books still makes room for its label.
const labelWidth = (seg: Segment) => (seg.label ? seg.label.length * LABEL_SIZE * 0.42 : 0)
const segmentWidth = (seg: Segment) => Math.max(booksWidth(seg), labelWidth(seg))

// Each row is one shelf; a row can hold several labeled groups side by side ("currently reading", "want to read").
function layout(rows: Segment[][]) {
  const filled = rows.map((row) => row.filter((seg) => seg.books.length)).filter((row) => row.length)
  const rowWidth = (row: Segment[]) => row.reduce((sum, seg) => sum + segmentWidth(seg) + SEGMENT_GAP, -SEGMENT_GAP)
  const width = Math.max(...filled.map(rowWidth)) + SIDE * 2 + 8
  const drawn: DrawnBook[] = []
  const labels: Label[] = []
  const planks: number[] = []
  let top = 0
  for (const row of filled) {
    const hasLabel = row.some((seg) => seg.label)
    const tallest = Math.max(...row.flatMap((seg) => seg.books.map((b) => b.height * 0.78)))
    const base = top + (hasLabel ? LABEL : 0) + HEADROOM + tallest
    planks.push(base)
    let x = SIDE + 6
    for (const seg of row) {
      const start = x
      if (seg.label) labels.push({ x: x - 2, y: top + LABEL - 6, text: seg.label })
      for (const book of seg.books) {
        if (book.lean < 0) x += leanRoom(book)
        const d = drawBook(book, x, base)
        drawn.push(d)
        x += d.w + GAP + (book.lean > 0 ? leanRoom(book) : 0)
      }
      x = start + segmentWidth(seg) + SEGMENT_GAP
    }
    top = base + PLANK
  }
  return { drawn, labels, planks, width, height: top + 10 }
}

// A series stays together, in order, where its first book appears in the list.
function inSeriesOrder(books: ShelfBook[]) {
  const placed = new Set<string>()
  return books.flatMap((book) => {
    if (!book.series) return [book]
    if (placed.has(book.series)) return []
    placed.add(book.series)
    return books.filter((b) => b.series === book.series).sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0))
  })
}

const byStatus = (status: ShelfBook['status']) => inSeriesOrder(BOOKS.filter((b) => b.status === status))

// Wide: every read book on one shelf, then "currently reading" and "want to read" sharing the one below.
// Narrow: the read books split over two shelves so they stay large enough to read.
// Visitors' recs go on the bottom shelf, newest first: up to 16 on one shelf wide, or two shelves of 8 narrow.
const MAX_RECS = 16
function shelves(wide: boolean, recs: ShelfBook[]): Segment[][] {
  const read = byStatus('read')
  const rest: Segment[] = [{ label: 'currently reading', books: byStatus('reading') }, { label: 'want to read', books: byStatus('want') }]
  const shown = recs.slice(0, MAX_RECS)
  if (wide) return [[{ label: 'books i’ve read', books: read }], rest, [{ label: 'recs from you', books: shown }]]
  const half = Math.ceil(read.length / 2)
  return [[{ label: 'books i’ve read', books: read.slice(0, half) }], [{ books: read.slice(half) }], rest, [{ label: 'recs from you', books: shown.slice(0, 8) }], [{ books: shown.slice(8) }]]
}

const describe = (b: ShelfBook) =>
  `${b.title}${b.author ? ` by ${b.author}` : ''}${b.status === 'want' ? ', want to read' : b.status === 'reading' ? ', currently reading' : b.status === 'rec' ? `, recommended by ${b.from ?? 'a visitor'}` : ''}`

// Placeholder shelf in the same style, until the hand-drawn one from Figma replaces it.
function ShelfFrame({ width, planks }: { width: number; planks: number[] }) {
  const r = rng('shelf')
  const top = 4
  const bottom = planks[planks.length - 1] + PLANK
  const wood = '#e0a868'
  const parts: Point[][] = [
    rect(r, 2, top, 10, bottom - top),
    rect(r, width - 12, top, 10, bottom - top),
    ...planks.map((p) => rect(r, 2, p, width - 4, PLANK)),
  ]
  return (
    <g>
      {parts.map((c, i) => {
        const [x0, y0] = c[0], [x2, y2] = c[2]
        return <path key={`p${i}`} d={paint(r, x0, y0, x2 - x0, y2 - y0)} fill={wood} />
      })}
      <g fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
        {parts.map((c, i) => <path key={`o${i}`} d={outline(r, c)} />)}
      </g>
    </g>
  )
}

export function Bookshelf({ wide, recs = [], fresh, className }: { wide: boolean; recs?: ShelfBook[]; fresh?: string | null; className?: string }) {
  const { drawn, labels, planks, width, height } = useMemo(() => layout(shelves(wide, recs)), [wide, recs])
  const [active, setActive] = useState<DrawnBook | null>(null)
  // Where the hovered book is on screen. The title tag is drawn over the whole page from there,
  // so the shelf's scroll box can't fade or clip it.
  const [anchor, setAnchor] = useState<DOMRect | null>(null)
  const show = (d: DrawnBook, el: Element) => {
    setActive(d)
    setAnchor(el.getBoundingClientRect())
  }
  const hide = (d: DrawnBook) => setActive((a) => (a === d ? null : a))
  // The tag stays put while the page or the shelf scrolls, so it is hidden instead.
  useEffect(() => {
    if (!active) return
    const off = () => setActive(null)
    window.addEventListener('scroll', off, true)
    window.addEventListener('resize', off)
    return () => {
      window.removeEventListener('scroll', off, true)
      window.removeEventListener('resize', off)
    }
  }, [active])

  return (
    <div className={`relative ${className ?? ''}`}>
      <svg viewBox={`0 0 ${n(width)} ${n(height)}`} className="block h-auto w-full overflow-visible" role="list" aria-label="My bookshelf">
        <ShelfFrame width={width} planks={planks} />
        {labels.map((l) => (
          <text key={l.text} x={l.x} y={l.y} fontFamily="Caveat, cursive" fontWeight={700} fontSize={LABEL_SIZE} fill={INK} aria-hidden="true">{l.text}</text>
        ))}
        {drawn.map((d) => (
          <g
            key={d.book.id}
            role="listitem"
            tabIndex={0}
            aria-label={describe(d.book)}
            onMouseEnter={(e) => show(d, e.currentTarget)}
            onMouseLeave={() => hide(d)}
            onFocus={(e) => show(d, e.currentTarget)}
            onBlur={() => hide(d)}
            onClick={(e) => show(d, e.currentTarget)}
            className="cursor-default outline-none [&:focus-visible>.focus-ring]:opacity-100"
            transform={d.book.lean ? `rotate(${d.book.lean} ${n(d.x + (d.book.lean < 0 ? 0 : d.w))} ${n(d.base)})` : undefined}
          >
            <g className={d.book.id === fresh ? 'book-drop' : undefined}>
            <g className="origin-bottom [transform-box:fill-box] motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out" style={{ transform: active === d ? 'translateY(-8px)' : undefined }}>
              <path d={d.paint} fill={d.fill} />
              <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
                <path d={d.outline} strokeWidth={3.6} />
                {d.bands.map((b, i) => <path key={i} d={b} strokeWidth={2.4} />)}
              </g>
              {d.title && (
                <text
                  x={d.title.x}
                  y={d.title.y}
                  transform={`rotate(90 ${n(d.title.x)} ${n(d.title.y)})`}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="Caveat, cursive"
                  fontWeight={700}
                  fontSize={d.title.size}
                  fill={d.ink}
                  {...(d.title.fit ? { textLength: d.title.fit, lengthAdjust: 'spacingAndGlyphs' } : {})}
                >
                  {d.title.text}
                </text>
              )}
              <rect className="focus-ring opacity-0" x={d.x - 4} y={d.base - d.h - 4} width={d.w + 8} height={d.h + 8} rx={4} fill="none" stroke="#6838b6" strokeWidth={2.5} />
            </g>
            </g>
          </g>
        ))}
      </svg>
      {active && anchor && createPortal(
        <p
          aria-hidden="true"
          className="pointer-events-none fixed z-[100] w-max max-w-[14rem] -translate-x-1/2 -translate-y-full -rotate-2 rounded-md border-[2.5px] border-ink bg-sheet px-3 py-1.5 text-center shadow-[3px_3px_0_#1e1b20]"
          style={{ left: `clamp(7.5rem, ${anchor.left + anchor.width / 2}px, calc(100vw - 7.5rem))`, top: anchor.top - 18 }}
        >
          <span className="block font-script text-[19px] leading-tight text-ink">{active.book.title}</span>
          {active.book.author && <span className="block font-sans text-[11px] text-copy">{active.book.author}</span>}
          {active.book.status === 'rec' && <span className="block font-script text-[15px] leading-tight text-copy">rec from {active.book.from ?? 'a visitor'}</span>}
        </p>,
        document.body,
      )}
    </div>
  )
}
