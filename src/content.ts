// ✏️ All the words on the main pages are in this file. Change the text between the
// quotes, then run `npm run deploy`. Books are not in here: those are edited on the
// website itself. Anything left empty shows its "note" instead.

interface Job {
  when: string
  role: string
  place: string
  points?: string[]
}

export const site = {
  name: 'Moonlight', // ✏️ the big name at the top of every page
  tagline: 'Books, stars and one sleepy rabbit', // ✏️ the small line under it
}

export const home = {
  title: 'Hello, welcome in!',
  name: '', // ✏️ your name
  role: '', // ✏️ like 'Nursing student at KSU'
  intro: ['This is my little corner of the internet. Stay as long as you like.'], // ✏️ one text per paragraph
  resumePdf: '', // ✏️ put a PDF in the public folder and write its name here, like 'resume.pdf'
  // ✏️ like { when: 'Summer 2026', role: 'Barista', place: 'Moon Cafe', points: ['What you did.'] }
  experience: [] as Job[],
  experienceNote: 'My experience is on its way.',
  education: [] as Job[],
  educationNote: 'My education is on its way.',
  skills: [] as string[], // ✏️ like ['Drawing', 'Excel']
  skillsNote: 'My skills are on their way.',
  languages: [] as string[], // ✏️ like ['English', 'Vietnamese']
}

export const now = {
  updated: 'December 2026', // ✏️ change this each time
  intro: 'What I am up to these days.',
  // ✏️ like { label: 'Watching', text: 'Cardcaptor Sakura, again' }
  items: [] as { label: string; text: string }[],
  note: 'I will write something here soon.',
}

export const about = {
  // ✏️ one text per paragraph
  text: [] as string[],
  note: 'My story is on its way.',
  // ✏️ like { label: 'Favorite color', text: 'Peach' }
  facts: [] as { label: string; text: string }[],
}

export const contact = {
  intro: 'Come say hi.',
  // ✏️ like { label: 'Email', text: 'me@example.com', href: 'mailto:me@example.com' }
  links: [] as { label: string; text: string; href: string }[],
  note: 'Ways to reach me are on their way.',
}

export const aboutSite = {
  intro: 'A small guide to getting around.',
  tour: [
    { label: 'Home', text: 'Who I am and my resume.' },
    { label: 'Books', text: 'Books I want to show you, with my stars and reviews. Tap a cover to read more.' },
    { label: 'Now', text: 'What I am doing these days.' },
    { label: 'About me', text: 'The longer story.' },
    { label: 'Contact', text: 'How to reach me.' },
  ],
  tips: [
    'The button in the top corner changes day into night. The rabbit sleeps in the sun by day and in the moon by night.',
    'Not everything here has a button. The sleepy one at the top guards a door, so knock politely: three times.',
  ],
  builtWith: [
    'React and TypeScript, built with Vite',
    'Hosted for free on GitHub Pages, with the books saved as files on GitHub',
    'Every picture is drawn in code, with no image files',
    'Made with help from Claude, an AI assistant',
  ],
  credits: [
    { text: 'Page layout inspired by Noctivagant', href: 'https://noctivagant.net/' },
    { text: 'Pages and hidden room inspired by Tommy Huynh’s TV', href: 'https://tommyhuynhnet.com/' },
    { text: 'Colors and magic inspired by Cardcaptor Sakura, by CLAMP', href: '' },
    { text: 'Fonts: Lemonada and Quicksand, from Google Fonts', href: 'https://fonts.google.com/' },
  ],
}
