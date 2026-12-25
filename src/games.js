// The studio's games — ONE list for the homepage pond, the homepage bands and /games/.
// `duck` = the game's duckling in assets/ducks/ (drawn by brand/build.mjs). Order = swimming order, leader's neighbour last.
export const games = [
  {
    id: 'wincode', name: 'WinCode 98', href: 'wincode-98/', duck: 'wincode',
    store: 'https://apps.apple.com/app/wincode-98/id6788444080',
    blurb: 'Tap your way from basement intern to 90s software tycoon. Write code, swat legendary bugs, and upgrade your beige tower — all inside a gloriously fake retro desktop. Warning: highly clickable.',
    kind: 'Idle clicker',
    art: ['promo-screens/wincode-98/v1.1/02-hardware.webp', 'promo-screens/wincode-98/v1.1/01-home.webp', 'promo-screens/wincode-98/v1.1/05-era.webp'],
    alt: 'WinCode 98 screens: buying hardware, tapping to write code, entering a new era',
  },
  {
    id: 'diggy', name: 'Diggy Days', href: 'diggy-days/', duck: 'diggy',
    store: 'https://apps.apple.com/app/diggy-days-treasure-digger/id6802410647',
    play: 'https://play.google.com/store/apps/details?id=com.alex.diggydays',
    blurb: 'Dig into history. Blast through ancient ground, unearth relics and buried treasure, master your tools and explore lost lands — one swing of the pickaxe at a time.',
    kind: 'Treasure digging',
    art: ['diggy-days-banner.webp'],
    alt: 'The Diggy Days explorer beside a chest of gold and pyramids, under the words Dig into history',
  },
  {
    id: 'afterburn', name: 'Afterburn', href: 'afterburn/', duck: 'afterburn',
    store: 'https://apps.apple.com/app/afterburn-space-shooter/id6835563158',
    blurb: 'An arcade space shooter where gravity is a weapon and fuel is life. Ride planet orbits to pick up speed, take down colossal Swarm bosses and build your own fleet.',
    kind: 'Space shooter',
    art: ['afterburn-icon.png'],
    alt: 'An Afterburn ship burning towards a red Swarm planet',
  },
];
