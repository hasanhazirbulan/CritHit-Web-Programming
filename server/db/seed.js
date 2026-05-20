const db = require('./database');
const bcrypt = require('bcryptjs');

// Steam Cloudflare CDN is reliable for Steam games.
// Console exclusives use RAWG.io CDN which hosts public game images.
const CDN = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`;

const games = [
  {
    title: 'Clair Obscur: Expedition 33',
    genre: 'RPG',
    platform: 'PC, PS5, Xbox Series X',
    description: 'A breathtaking turn-based RPG set in a Belle Époque-inspired world where a Painter curses the land each year. Lead Expedition 33 on a desperate quest to stop the Paintress before she erases humanity.',
    cover_image: CDN(2933620),
    release_year: 2025
  },
  {
    title: 'Elden Ring',
    genre: 'Action RPG',
    platform: 'PC, PS5, Xbox Series X',
    description: 'A fantasy action RPG set in the Lands Between, crafted by Hidetaka Miyazaki and George R.R. Martin.',
    cover_image: CDN(1245620),
    release_year: 2022
  },
  {
    title: 'The Legend of Zelda: Breath of the Wild',
    genre: 'Action-Adventure',
    platform: 'Nintendo Switch',
    description: 'An open-world adventure game set in Hyrule. Climb any surface, cook food, and battle your way across a vast land.',
    cover_image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co3p2d.jpg',
    release_year: 2017
  },
  {
    title: 'Red Dead Redemption 2',
    genre: 'Action-Adventure',
    platform: 'PC, PS4, Xbox One',
    description: 'An epic tale of life in America\'s unforgiving heartland. The game\'s vast and atmospheric world also provides the foundation for a brand new online multiplayer experience.',
    cover_image: CDN(1174180),
    release_year: 2018
  },
  {
    title: 'God of War',
    genre: 'Action-Adventure',
    platform: 'PS4, PC',
    description: 'Kratos and his son Atreus journey through the brutal Norse wilds as father and son confront questions of legacy, purpose, and what it truly means to be a god.',
    cover_image: CDN(1593500),
    release_year: 2018
  },
  {
    title: 'Cyberpunk 2077',
    genre: 'Action RPG',
    platform: 'PC, PS5, Xbox Series X',
    description: 'An open-world RPG set in the mega-city Night City, where you play as V — a mercenary outlaw going after a one-of-a-kind implant that is the key to immortality.',
    cover_image: CDN(1091500),
    release_year: 2020
  },
  {
    title: "Baldur's Gate 3",
    genre: 'RPG',
    platform: 'PC, PS5',
    description: 'Gather your party and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power.',
    cover_image: CDN(1086940),
    release_year: 2023
  },
  {
    title: 'Hades',
    genre: 'Roguelike',
    platform: 'PC, Nintendo Switch, PS5',
    description: 'Defy the god of the dead as you hack and slash out of the Underworld in this rogue-like dungeon crawler from the creators of Bastion and Transistor.',
    cover_image: CDN(1145360),
    release_year: 2020
  },
  {
    title: 'The Witcher 3: Wild Hunt',
    genre: 'Action RPG',
    platform: 'PC, PS5, Xbox Series X, Nintendo Switch',
    description: 'You are Geralt of Rivia, mercenary monster slayer. Set out on a breathtaking journey across a rich, open world filled with meaningful choices.',
    cover_image: CDN(292030),
    release_year: 2015
  },
  {
    title: 'Hollow Knight',
    genre: 'Metroidvania',
    platform: 'PC, Nintendo Switch, PS4, Xbox One',
    description: 'Forge your own path in Hollow Knight — an epic action adventure through a vast ruined kingdom of insects and heroes.',
    cover_image: CDN(367520),
    release_year: 2017
  },
  {
    title: 'Minecraft',
    genre: 'Sandbox',
    platform: 'PC, Console, Mobile',
    description: 'A game about placing blocks and going on adventures. Explore randomly generated worlds and build amazing things from the simplest of homes to the grandest of castles.',
    cover_image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co49x5.jpg',
    release_year: 2011
  },
  {
    title: 'Dark Souls III',
    genre: 'Action RPG',
    platform: 'PC, PS4, Xbox One',
    description: 'As fires fade and the world falls into ruin, journey into a universe filled with more colossal enemies and environments. Link the flame — or let it die.',
    cover_image: CDN(374320),
    release_year: 2016
  },
  {
    title: "Marvel's Spider-Man 2",
    genre: 'Action-Adventure',
    platform: 'PS5',
    description: 'Swing across Marvel\'s New York as both Peter Parker and Miles Morales. Face the symbiote threat and discover what it truly means to be Spider-Man.',
    cover_image: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co7dod.jpg',
    release_year: 2023
  },
  {
    title: 'Stardew Valley',
    genre: 'Simulation RPG',
    platform: 'PC, Console, Mobile',
    description: "You've inherited your grandfather's old farm plot in Stardew Valley. Armed with hand-me-down tools and a few coins, you set out to begin your new life.",
    cover_image: CDN(413150),
    release_year: 2016
  },
  {
    title: 'Sekiro: Shadows Die Twice',
    genre: 'Action-Adventure',
    platform: 'PC, PS4, Xbox One',
    description: 'Carve your own clever path to vengeance in the fantastical, dark and twisted world of late 1500s Sengoku Japan.',
    cover_image: CDN(814380),
    release_year: 2019
  },
  {
    title: 'Persona 5 Royal',
    genre: 'RPG',
    platform: 'PC, PS4, Nintendo Switch, Xbox',
    description: 'Don the mask and join the Phantom Thieves of Hearts. Steal the distorted desires of corrupt adults and change the world — all before exams.',
    cover_image: CDN(1687950),
    release_year: 2022
  },
  {
    title: 'NieR: Automata',
    genre: 'Action RPG',
    platform: 'PC, PS4, Xbox One, Nintendo Switch',
    description: 'A war between machines and androids rages on a ruined Earth. 2B, 9S, and A2 fight to reclaim the planet for their creators.',
    cover_image: CDN(524220),
    release_year: 2017
  },
  {
    title: 'Disco Elysium',
    genre: 'RPG',
    platform: 'PC, PS5, Xbox Series X',
    description: 'A groundbreaking open world role playing game where you are a detective with a unique skill system at your disposal. Interrogate unforgettable characters and shape the city around you.',
    cover_image: CDN(632470),
    release_year: 2019
  },
  {
    title: 'Celeste',
    genre: 'Platformer',
    platform: 'PC, Nintendo Switch, PS4, Xbox One',
    description: 'Help Madeline survive her inner demons on her journey to the top of Celeste Mountain, in this super-tight platformer from the creators of TowerFall.',
    cover_image: CDN(504230),
    release_year: 2018
  },
  {
    title: 'Resident Evil 2',
    genre: 'Horror',
    platform: 'PC, PS4, Xbox One',
    description: 'A deadly virus engulfs Raccoon City. You are Leon S. Kennedy and Claire Redfield, who must find a way out of the darkness.',
    cover_image: CDN(883710),
    release_year: 2019
  },
  {
    title: 'Monster Hunter: World',
    genre: 'Action RPG',
    platform: 'PC, PS4, Xbox One',
    description: 'Hunt majestic monsters in a living, breathing ecosystem. Equip powerful gear crafted from their remains and take on ever more dangerous prey.',
    cover_image: CDN(582010),
    release_year: 2018
  },
  {
    title: 'Death Stranding',
    genre: 'Action-Adventure',
    platform: 'PC, PS4, PS5',
    description: 'In a ravaged world where mysterious explosions have ripped open death itself, Sam Bridges must journey to reconnect a fractured society.',
    cover_image: CDN(1190460),
    release_year: 2019
  },
  {
    title: 'Horizon Zero Dawn',
    genre: 'Action RPG',
    platform: 'PC, PS4',
    description: 'Experience Aloy\'s entire legendary quest to uncover her mysterious origins and save the world from a catastrophic threat.',
    cover_image: CDN(1151640),
    release_year: 2017
  },
  {
    title: 'DOOM Eternal',
    genre: 'Shooter',
    platform: 'PC, PS4, Xbox One, Nintendo Switch',
    description: 'Hell\'s armies have invaded Earth. Become the Slayer in an epic single-player campaign to conquer demons across dimensions.',
    cover_image: CDN(782330),
    release_year: 2020
  },
  {
    title: 'Cuphead',
    genre: 'Platformer',
    platform: 'PC, Nintendo Switch, PS4, Xbox One',
    description: 'A classic run and gun action game heavily focused on boss battles. Inspired by cartoons of the 1930s, every frame is hand drawn and inked.',
    cover_image: CDN(268910),
    release_year: 2017
  },
  {
    title: 'Divinity: Original Sin 2',
    genre: 'RPG',
    platform: 'PC, PS4, Xbox One, Nintendo Switch',
    description: 'The eagerly anticipated sequel to the award-winning RPG. Gather your party. Master deep, tactical combat. Explore an open world and forge your own path.',
    cover_image: CDN(435150),
    release_year: 2017
  },
  {
    title: 'Lies of P',
    genre: 'Action RPG',
    platform: 'PC, PS5, Xbox Series X',
    description: 'Lies of P is a dark Souls-like set in a twisted Belle Époque world. Guide Pinocchio through the ruined city of Krat as he fights to find Geppetto.',
    cover_image: CDN(1627720),
    release_year: 2023
  },
  {
    title: 'Ori and the Will of the Wisps',
    genre: 'Metroidvania',
    platform: 'PC, Xbox One, Nintendo Switch',
    description: 'Embark on an emotional journey into a world filled with wonder and peril in this stunning sequel to the beloved Ori and the Blind Forest.',
    cover_image: CDN(1057090),
    release_year: 2020
  },
  {
    title: 'Returnal',
    genre: 'Roguelike',
    platform: 'PC, PS5',
    description: 'Break the cycle of chaos on a dark hostile planet. After crash-landing on a shape-shifting world, Selene must face overwhelming enemies and uncover what lies beyond.',
    cover_image: CDN(1649240),
    release_year: 2021
  },
];

const insertGame = db.prepare(
  'INSERT OR IGNORE INTO games (title, genre, platform, description, cover_image, release_year) VALUES (@title, @genre, @platform, @description, @cover_image, @release_year)'
);

const insertGames = db.transaction((list) => {
  for (const game of list) insertGame.run(game);
});

insertGames(games);
console.log(`Seeded ${games.length} games.`);

// Admin user
const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@crithit.com');
const oldAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@pixelcritic.com');

if (oldAdmin) {
  db.prepare('UPDATE users SET email = ? WHERE email = ?').run('admin@crithit.com', 'admin@pixelcritic.com');
  console.log('Admin email updated to admin@crithit.com');
} else if (!existing) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, email, password_hash, is_admin) VALUES (?, ?, ?, 1)')
    .run('admin', 'admin@crithit.com', hash);
  console.log('Admin user created: admin@crithit.com / admin123');
} else {
  console.log('Admin user already up to date.');
}
