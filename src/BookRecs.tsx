import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { BOOKS, type ShelfBook } from './books'
import { RECS_SUPABASE_KEY, RECS_SUPABASE_URL } from './recs-config'

// Visitors' book recs: saved to Supabase and shown to everyone on their own shelf, drawn like the rest.
// Without a database set up, recs are kept in this browser on the local preview and the form is hidden live.

type Rec = { id: number | string; title: string; author: string; from_name: string }

const LIVE = Boolean(RECS_SUPABASE_URL && RECS_SUPABASE_KEY)
export const RECS_ENABLED = LIVE || import.meta.env.DEV
const LOCAL_KEY = 'book-recs'
const TABLE = `${RECS_SUPABASE_URL.replace(/\/$/, '')}/rest/v1/book_recs`
// Legacy anon keys are JWTs and also go in Authorization; the newer publishable keys only go in apikey.
const HEADERS: Record<string, string> = { apikey: RECS_SUPABASE_KEY, ...(RECS_SUPABASE_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${RECS_SUPABASE_KEY}` } : {}) }

const LIMITS = { title: 80, author: 60, from: 30 }
// The same list the database checks, so most rejections happen before anything is sent.
const WORDS = ['fuck', 'fucking', 'fucker', 'shit', 'bitch', 'cunt', 'pussy', 'cock', 'cum', 'porn', 'porno', 'nude', 'nudes', 'slut', 'whore', 'nigg\\w*', 'fag\\w*', 'retard\\w*', 'rape', 'rapist', 'nazi', 'kys']
const BLOCKED = new RegExp(`\\b(${WORDS.join('|')})\\b`)
// A word with letters starred out (f*ck, sh**) is checked as a pattern against the list.
const starred = (s: string) =>
  (s.toLowerCase().match(/[a-z*]*\*[a-z*]*/g) ?? []).some((w) => {
    const re = new RegExp(`^${w.replace(/\*/g, '[a-z]')}$`)
    return WORDS.some((word) => re.test(word.replace('\\w*', '')))
  })
const LINKY = /(https?:|www\.|@|\.(com|net|org|io|xyz|ru|ly|co)\b)/i
// Undo the usual disguises (f*ck, sh1t) before checking.
const unmask = (s: string) => s.toLowerCase().replace(/[0@]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4]/g, 'a').replace(/[$5]/g, 's').replace(/[_.\-]/g, '')
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()
const sameTitle = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]/g, '') === b.toLowerCase().replace(/[^a-z0-9]/g, '')

const COLORS = ['#ae4ce7', '#5395ff', '#f26b6b', '#3fbf86', '#e7854c', '#f06cc8', '#efd666', '#88e6b9', '#7983a4', '#2f3e66']

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

// Every rec gets a spine of its own: color, thickness, height and an occasional lean all come from its title.
function toBook(rec: Rec): ShelfBook {
  const h = hash(`${rec.id}:${rec.title}`)
  return {
    id: `rec-${rec.id}`,
    status: 'rec',
    title: rec.title,
    author: rec.author,
    from: rec.from_name || undefined,
    spine: COLORS[h % COLORS.length],
    width: 22 + ((h >> 4) % 18),
    height: 200 + ((h >> 9) % 48),
    lean: (h >> 15) % 5 === 0 ? -2.5 - ((h >> 18) % 3) : 0,
  }
}

// When a visitor leaves the author blank, look the book up in Open Library (free, no key needed).
// Only a close title match counts, and if the lookup is slow or fails the rec is saved without an author.
async function findAuthor(title: string): Promise<string> {
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  try {
    const res = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&fields=title,author_name&limit=5`, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return ''
    const { docs = [] } = (await res.json()) as { docs?: { title?: string; author_name?: string[] }[] }
    const wanted = key(title)
    const match = docs.find((d) => d.author_name?.length && d.title && (key(d.title) === wanted || key(d.title.split(/[:(]/)[0]) === wanted))
    const author = tidy(match?.author_name?.[0] ?? '').slice(0, LIMITS.author)
    return author && !BLOCKED.test(author.toLowerCase()) && !LINKY.test(author) ? author : ''
  } catch {
    return ''
  }
}

function readLocal(): Rec[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function useBookRecs() {
  const [recs, setRecs] = useState<Rec[]>([])
  const [fresh, setFresh] = useState<string | null>(null)

  useEffect(() => {
    if (!RECS_ENABLED) return
    if (!LIVE) {
      setRecs(readLocal())
      return
    }
    let gone = false
    fetch(`${TABLE}?select=id,title,author,from_name&order=created_at.asc&limit=200`, { headers: HEADERS })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: Rec[]) => !gone && setRecs(rows))
      .catch(() => {})
    return () => {
      gone = true
    }
  }, [])

  // Returns an error message to show, or null when the book made it onto the shelf.
  async function add(title: string, author: string, from: string): Promise<string | null> {
    title = tidy(title).slice(0, LIMITS.title)
    author = tidy(author).slice(0, LIMITS.author)
    from = tidy(from).slice(0, LIMITS.from)
    if (!title) return 'what’s the book called?'
    const all = `${title} ${author} ${from}`
    if (LINKY.test(all)) return 'just the book please, no links!'
    if (BLOCKED.test(all.toLowerCase()) || BLOCKED.test(unmask(all)) || starred(all)) return 'hmm, i can’t put that one on the shelf.'
    if (BOOKS.some((b) => sameTitle(b.title, title) || sameTitle(b.spineTitle ?? '', title))) return 'that one’s already on my shelf!'
    if (recs.some((r) => sameTitle(r.title, title))) return 'someone already recommended that one, great minds!'
    if (!author) author = await findAuthor(title)

    let rec: Rec
    if (LIVE) {
      try {
        const res = await fetch(TABLE, {
          method: 'POST',
          headers: { ...HEADERS, 'Content-Type': 'application/json', Prefer: 'return=representation' },
          body: JSON.stringify({ title, author, from_name: from }),
        })
        if (res.status === 409) return 'someone already recommended that one, great minds!'
        if (!res.ok) return 'hmm, i can’t put that one on the shelf right now. try again in a bit?'
        ;[rec] = (await res.json()) as Rec[]
      } catch {
        return 'couldn’t reach the shelf, check your connection and try again?'
      }
    } else {
      rec = { id: Date.now(), title, author, from_name: from }
      localStorage.setItem(LOCAL_KEY, JSON.stringify([...readLocal(), rec]))
    }
    setRecs((list) => [...list, rec])
    setFresh(`rec-${rec.id}`)
    return null
  }

  // Newest first, so a fresh rec always makes it onto the shelf.
  const books = useMemo(() => recs.map(toBook).reverse(), [recs])
  return { books, fresh, add }
}

const field =
  'w-full min-w-0 border-0 border-b-[2.5px] border-ink bg-transparent px-1 pb-0.5 font-script text-[1.35rem] leading-tight text-ink placeholder:text-copy/55 focus:border-[#6838b6] focus:outline-none'

export function BookRecForm({ add }: { add: (title: string, author: string, from: string) => Promise<string | null> }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [from, setFrom] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const error = await add(title, author, from)
    setBusy(false)
    if (error) return setMessage({ text: error, ok: false })
    setMessage({ text: `thank you${tidy(from) ? `, ${tidy(from)}` : ''}! it’s on the shelf now :)`, ok: true })
    setTitle('')
    setAuthor('')
  }

  return (
    <form onSubmit={submit} className="relative mt-1 px-2 font-script text-ink sm:px-4" aria-labelledby="book-rec-heading">
      <p id="book-rec-heading" className="-rotate-1 text-[1.6rem] leading-tight">got a book you think i’d love? put it on the shelf!</p>
      <div className="mt-2 grid gap-x-5 gap-y-2 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="sr-only">Book title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={LIMITS.title} required placeholder="book title" autoComplete="off" className={field} />
        </label>
        <label>
          <span className="sr-only">Author</span>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={LIMITS.author} placeholder="author (if you know it)" autoComplete="off" className={field} />
        </label>
        <label>
          <span className="sr-only">Your name (optional)</span>
          <input value={from} onChange={(e) => setFrom(e.target.value)} maxLength={LIMITS.from} placeholder="your name (optional)" autoComplete="off" className={field} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={busy}
          className="-rotate-2 rounded-md border-[2.5px] border-ink bg-sheet px-4 py-1 text-[1.35rem] leading-tight shadow-[3px_3px_0_#1e1b20] focus-visible:outline-accent disabled:opacity-60 motion-safe:transition-[translate,rotate,box-shadow] motion-safe:duration-150 hover:-translate-y-0.5 hover:rotate-0 active:translate-y-0.5 active:shadow-[1px_1px_0_#1e1b20]"
        >
          {busy ? 'adding…' : 'add it to the shelf'}
        </button>
        <p role="status" aria-live="polite" className={`text-[1.2rem] leading-tight ${message?.ok ? 'text-ink' : 'text-[#c0392b]'}`}>
          {message?.text}
        </p>
      </div>
    </form>
  )
}
