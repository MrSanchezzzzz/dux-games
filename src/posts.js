// ponytail: hardcoded post list — add new posts here; sorted newest first below. Used by the homepage and /posts/.
export const posts = [
  {
    slug: 'how-i-built-an-idle-game-with-ai',
    date: '2026-07-02',
    cat: 'Devlog',
    title: 'How I Built an iOS Idle Game in 2 Months, Solo, with Claude Code',
    excerpt: 'The full postmortem of WinCode 98: designing the mechanics, balancing a multiplicative economy, and how Claude Code turned a side project into a shipped game.',
    cover: 'assets/posts/wincode-98/built-with-ai-cover.webp',
    coverAlt: 'Game in 2 months — how WinCode 98 was built solo with Claude Code',
  },
  {
    slug: 'wincode-98-nostalgia',
    date: '2026-06-20',
    cat: 'Devlog',
    title: 'Windows 98 Nostalgia: We Built a Game That Takes Programmers Back to the 90s',
    excerpt: 'A free nostalgic clicker sim about the journey from machine code to the modern AI & Cloud era, built in the style of old-school computer interfaces.',
    cover: 'assets/posts/wincode-98/cover.webp',
    coverAlt: 'WinCode 98 — retro idle programmer simulator for iOS',
  },
].sort((a, b) => b.date.localeCompare(a.date));
