// The books on the Fun page shelf, from the reading list on my other site.
// status is "reading", "read" or "want" (want to read); each status gets its own spot on the shelf.
// To add a book, add a line. width and height are the spine size in px (thicker books are wider),
// spine is the cover color, lean tilts it (negative leans left), and spineTitle is an optional
// shorter title for the spine. The id seeds the hand-drawn wobble, so keep it the same once set.
// Books in a series get the same series name and their number in seriesOrder; the shelf keeps a
// series together in order, where its first book appears in this list.
// 'rec' is a visitor's recommendation (see BookRecs.tsx); those come from the database, not this list.
export type BookStatus = 'reading' | 'read' | 'want' | 'rec'

export type ShelfBook = { id: string; status: BookStatus; title: string; author: string; spine: string; width: number; height: number; lean: number; spineTitle?: string; series?: string; seriesOrder?: number; from?: string }

export const BOOKS: ShelfBook[] = [
  { id: "one-of-us-is-next-db69", status: 'read', title: "One of Us Is Next", author: "Karen M. McManus", spine: "#944239", width: 19, height: 215, lean: 0, series: "one of us is lying", seriesOrder: 2 },
  { id: "one-of-us-is-lying-357e", status: 'read', title: "One of Us Is Lying", author: "Karen M. McManus", spine: "#f7f7f7", width: 23, height: 221, lean: 0, series: "one of us is lying", seriesOrder: 1 },
  { id: "harry-potter-and-the-half-bl-abf3", status: 'read', title: "Harry Potter and the Half-Blood Prince", author: "J.K. Rowling", spine: "#6c4944", width: 38, height: 253, lean: 0, spineTitle: "half-blood prince", series: "harry potter", seriesOrder: 6 },
  { id: "harry-potter-and-the-goblet-cd64", status: 'read', title: "Harry Potter and the Goblet of Fire", author: "J.K. Rowling", spine: "#7e2e10", width: 40, height: 236, lean: -4.5, spineTitle: "goblet of fire", series: "harry potter", seriesOrder: 4 },
  { id: "harry-potter-and-the-cursed-58d6", status: 'read', title: "Harry Potter and the Cursed Child: Parts One and Two", author: "John Tiffany", spine: "#cd9239", width: 20, height: 224, lean: 0, spineTitle: "cursed child", series: "harry potter", seriesOrder: 8 },
  { id: "harry-potter-and-the-prisone-9428", status: 'read', title: "Harry Potter and the Prisoner of Azkaban", author: "J.K. Rowling", spine: "#543638", width: 33, height: 236, lean: 0, spineTitle: "prisoner of azkaban", series: "harry potter", seriesOrder: 3 },
  { id: "harry-potter-and-the-deathly-d335", status: 'read', title: "Harry Potter and the Deathly Hallows", author: "J.K. Rowling", spine: "#3b2926", width: 42, height: 242, lean: -4.9, spineTitle: "deathly hallows", series: "harry potter", seriesOrder: 7 },
  { id: "harry-potter-and-the-order-o-0518", status: 'read', title: "Harry Potter and the Order of the Phoenix", author: "J.K. Rowling", spine: "#6f5732", width: 48, height: 252, lean: 0, spineTitle: "order of the phoenix", series: "harry potter", seriesOrder: 5 },
  { id: "harry-potter-and-the-chamber-2e0f", status: 'read', title: "Harry Potter and the Chamber of Secrets", author: "J.K. Rowling", spine: "#7983a4", width: 17, height: 221, lean: 0, spineTitle: "chamber of secrets", series: "harry potter", seriesOrder: 2 },
  { id: "harry-potter-and-the-philoso-ee76", status: 'read', title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", spine: "#89515f", width: 21, height: 224, lean: 0, spineTitle: "philosopher's stone", series: "harry potter", seriesOrder: 1 },
  { id: "digital-minimalism-choosing-e894", status: 'read', title: "Digital Minimalism: Choosing a Focused Life in a Noisy World", author: "Cal Newport", spine: "#efd666", width: 16, height: 227, lean: 0 },
  { id: "the-wife-between-us-850e", status: 'read', title: "The Wife Between Us", author: "Greer Hendricks", spine: "#32385d", width: 18, height: 220, lean: 0 },
  { id: "ikigai-the-japanese-secret-t-4ad9", status: 'read', title: "Ikigai: The Japanese Secret to a Long and Happy Life", author: "Héctor García", spine: "#9bc5d2", width: 16, height: 196, lean: -3 },
  { id: "the-reappearance-of-rachel-p-845a", status: 'read', title: "The Reappearance of Rachel Price", author: "Holly Jackson", spine: "#a9947d", width: 24, height: 242, lean: 0 },
  { id: "as-good-as-dead-c8a3", status: 'read', title: "As Good As Dead", author: "Holly Jackson", spine: "#28292a", width: 26, height: 239, lean: -2, series: "a good girl's guide to murder", seriesOrder: 3 },
  { id: "good-girl-bad-blood-cc2e", status: 'read', title: "Good Girl, Bad Blood", author: "Holly Jackson", spine: "#8c162e", width: 27, height: 253, lean: -4.3, series: "a good girl's guide to murder", seriesOrder: 2 },
  { id: "a-good-girl-s-guide-to-murde-65e5", status: 'read', title: "A Good Girl's Guide to Murder", author: "Holly Jackson", spine: "#ebe1e1", width: 25, height: 244, lean: 0, series: "a good girl's guide to murder", seriesOrder: 1 },
  { id: "be-your-future-self-now-the-4457", status: 'read', title: "Be Your Future Self Now: The Science of Intentional Transformation", author: "Benjamin P. Hardy", spine: "#2551a1", width: 16, height: 209, lean: -1.3, spineTitle: "be your future self now" },
  { id: "the-art-of-happiness-3aa2", status: 'read', title: "The Art of Happiness", author: "Dalai Lama XIV", spine: "#563007", width: 16, height: 222, lean: 0 },
  { id: "so-good-they-can-t-ignore-yo-830f", status: 'want', title: "So Good They Can't Ignore You: Why Skills Trump Passion in the Quest for Work You Love", author: "Cal Newport", spine: "#e2622e", width: 16, height: 227, lean: 0 },
  { id: "peace-is-every-step-the-path-0d2d", status: 'want', title: "Peace Is Every Step: The Path of Mindfulness in Everyday Life", author: "Thich Nhat Hanh", spine: "#f8f8f8", width: 16, height: 204, lean: 0 },
  { id: "man-s-search-for-meaning-6f68", status: 'want', title: "Man's Search for Meaning", author: "Viktor E. Frankl", spine: "#bec0c9", width: 16, height: 200, lean: 0 },
  { id: "deep-work-rules-for-focused-f000", status: 'want', title: "Deep Work: Rules for Focused Success in a Distracted World", author: "Cal Newport", spine: "#6a5211", width: 16, height: 220, lean: 0 },
  { id: "the-cafe-on-the-edge-of-the-0ec2", status: 'want', title: "The Café on the Edge of the World", author: "John Strelecky", spine: "#2f3e66", width: 16, height: 206, lean: 0, spineTitle: "the café on the edge of the world" },
  { id: "the-comfort-crisis-5ed0", status: 'want', title: "The Comfort Crisis", author: "Michael Easter", spine: "#f9f9f9", width: 19, height: 215, lean: 0 },
  { id: "open-42c4", status: 'want', title: "Open", author: "Andre Agassi", spine: "#424a39", width: 29, height: 252, lean: -4.2 },
  { id: "hidden-pictures-ed48", status: 'reading', title: "Hidden Pictures", author: "Jason Rekulak", spine: "#262221", width: 25, height: 215, lean: 0 },
]
