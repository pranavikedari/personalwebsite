import { SquiggleLink, type WorkItem } from './DrawnProject'

// Everything on the Work page, from the resume. Each card has its own border and color;
// `href` adds a link button (`linkLabel` changes its words), so leave it out until there's somewhere to send people.

export const WORK: WorkItem[] = [
  {
    id: 'oracle',
    category: 'internships',
    kicker: 'internship · aug 2025 – apr 2026',
    title: 'oracle',
    role: 'software engineer intern · alpharetta, ga',
    blurb: 'i worked alongside 9 other interns on enterprise data applications, building my relational database and software engineering skills. i also contributed to an ai security system prototype for schools and supported the data pipelines that keep operational data consistent.',
    tags: ['databases', 'data pipelines', 'ai'],
    frame: 'scallop',
    color: '#ae4ce7',
  },
  {
    id: 'headshot-booth',
    category: 'comps',
    kicker: 'codehub at uga · 1st place out of 20 teams',
    title: 'headshot booth',
    role: 'project team member · athens, ga',
    blurb: 'two friends and i spent two months building a headshot booth app, and it won 1st place! it was featured on uga’s franklin college website, and after testing it with 10–15 users, we’re working toward bringing it to uga’s spring 2027 career fair.',
    tags: ['app development', 'user testing', 'prototyping'],
    frame: 'burst',
    href: 'https://computing.uga.edu/news/stories/2026/meet-codehubs-fall-2026-project-track-winners',
    linkLabel: 'read about it',
    color: '#5395ff',
  },
  {
    id: 'bazar',
    category: 'internships',
    kicker: 'internship · may – july 2025',
    title: 'bazar',
    role: 'software engineer intern · atlanta, ga',
    blurb: 'i wrote 20 marketing emails and newsletters that reached about 100–200 customers, and built an automated pipeline to send them. i also tracked down and fixed roughly 50–75 bugs in the web interface and helped engineers prototype front-end improvements.',
    tags: ['email automation', 'debugging', 'front end'],
    frame: 'dashed',
    color: '#f26b6b',
  },
  {
    id: 'smooth-mouse',
    category: 'comps',
    kicker: 'emoryhacks hackathon · nov 2026',
    title: 'smooth mouse',
    role: 'hackathon project developer · atlanta, ga',
    blurb: 'a friend and i built an ai-powered browser extension that makes using a mouse easier for people with hand tremors.',
    tags: ['ai', 'browser extension', 'accessibility'],
    frame: 'wave',
    color: '#3fbf86',
  },
  {
    id: 'uga-llm-lab',
    category: 'internships',
    kicker: 'research · university of georgia',
    title: 'uga llm lab',
    role: 'undergraduate researcher · athens, ga',
    blurb: (
      <>
        i’m part of a 20-person research team working on three projects: testing{' '}
        <SquiggleLink href="https://ezcollegeapp.com/" color="#e7854c">ezcollegeapp</SquiggleLink>, co-authoring a paper on ai and
        college applications, and starting an ai agent cybersecurity team.
      </>
    ),
    tags: ['ai', 'research', 'cybersecurity'],
    frame: 'double',
    color: '#e7854c',
  },
  {
    id: 'girls-who-code',
    category: 'comps',
    kicker: 'remote · june 2024 – feb 2025',
    title: 'girls who code',
    role: 'summer immersion participant + challenge competitor',
    blurb: 'i used python and data exploration to take on community-focused technical challenges, both in the summer immersion program and in challenge competitions.',
    tags: ['python', 'data exploration'],
    frame: 'loops',
    color: '#f06cc8',
  },
]
