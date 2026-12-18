'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const SOURCE_DIR =
  process.env.PREMIUM_SOURCE ||
  path.join(
    process.env.USERPROFILE || '',
    '.grok',
    'agent-host-daemon',
    'projects',
    'C-Users-Chia-Shen-Downloads-hb88-website',
    'assets'
  );

const DEST_DIR = path.join(__dirname, '../images/games/premium');

const MAP = {
  'longf88-poster-megaways.jpg': 'poster-megaways.webp',
  'longf88-poster-hold-spin.jpg': 'poster-hold-spin.webp',
  'longf88-poster-fishing.jpg': 'poster-fishing.webp',
  'longf88-poster-classic-fruit.jpg': 'poster-classic-fruit.webp',
  'longf88-poster-live-baccarat.jpg': 'poster-live-baccarat.webp',
  'longf88-poster-live-roulette.jpg': 'poster-live-roulette.webp',
  'longf88-poster-live-blackjack.jpg': 'poster-live-blackjack.webp',
  'longf88-poster-game-show.jpg': 'poster-game-show.webp',
  'longf88-poster-sports-football.jpg': 'poster-sports-football.webp',
  'longf88-poster-promo-welcome.jpg': 'poster-promo-welcome.webp',
  'longf88-strip-slots.jpg': 'strip-slots.webp',
  'longf88-strip-live.jpg': 'strip-live.webp',
  'longf88-strip-sports.jpg': 'strip-sports.webp'
};

async function main() {
  fs.mkdirSync(DEST_DIR, { recursive: true });
  const tasks = Object.entries(MAP).map(async ([srcName, destName]) => {
    const src = path.join(SOURCE_DIR, srcName);
    const dest = path.join(DEST_DIR, destName);
    if (!fs.existsSync(src)) {
      console.warn('skip missing', src);
      return;
    }
    const info = await sharp(src)
      .resize(null, null, { withoutEnlargement: true })
      .webp({ quality: 84, effort: 4 })
      .toFile(dest);
    console.log('wrote', destName, info.width + 'x' + info.height, Math.round(info.size / 1024) + 'kb');
  });
  await Promise.all(tasks);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});