// Generates the local placeholder SVG artwork under public/hero and public/products/placeholders.
// Run: node scripts/generate-placeholders.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const heroDir = path.join(root, 'public', 'hero');
const productDir = path.join(root, 'public', 'products', 'placeholders');
mkdirSync(heroDir, { recursive: true });
mkdirSync(productDir, { recursive: true });

const CONDENSED = 'Arial Narrow, Impact, Arial, sans-serif';
const SANS = 'Arial, Helvetica, sans-serif';

function heroSlide({ index, word, caption, variant }) {
  const w = 1600;
  const h = 1000;
  const n = String(index).padStart(2, '0');
  // Art sits inside a central band (x 520..1140, y 330..670) so the full-bleed
  // object-cover crop keeps it centered on phones and still readable on ultrawide screens.
  const shift = variant === 1 ? 0 : variant === 2 ? 80 : 160;
  const slats = [0, 1, 2, 3, 4]
    .map((i) => {
      const x = 520 + shift + i * 170;
      return `<polygon points="${x},0 ${x + 110},0 ${x - 110},${h} ${x - 220},${h}" fill="#14171A"/>`;
    })
    .join('\n    ');

  const rot = variant === 1 ? -9 : variant === 2 ? 7 : -5;
  const curveA = `M0,${540 + variant * 24} C480,${430 + variant * 18} 920,${660 - variant * 16} 1600,${500 + variant * 14}`;
  const curveB = `M0,${610 + variant * 20} C500,${500 + variant * 16} 960,${720 - variant * 14} 1600,${580 + variant * 12}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Hero image ${index} placeholder">
  <defs>
    <linearGradient id="bg${index}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0B0C0E"/>
      <stop offset="1" stop-color="#101214"/>
    </linearGradient>
    <radialGradient id="glow${index}" cx="0.55" cy="0.46" r="0.4">
      <stop offset="0" stop-color="#FFB000" stop-opacity="0.15"/>
      <stop offset="0.6" stop-color="#FFB000" stop-opacity="0.03"/>
      <stop offset="1" stop-color="#FFB000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg${index})"/>
  <g opacity="0.95">
    ${slats}
  </g>
  <rect width="${w}" height="${h}" fill="url(#glow${index})"/>
  <g fill="none" stroke="#2A2E33" stroke-width="2">
    <path d="${curveA}"/>
    <path d="${curveB}" opacity="0.7"/>
  </g>
  <g transform="rotate(${rot} 860 418)">
    <rect x="700" y="400" width="330" height="32" fill="#FFB000"/>
    <rect x="746" y="448" width="92" height="8" fill="#FFB000" opacity="0.65"/>
  </g>
  <g transform="translate(540 360)">
    <text x="0" y="0" fill="#B9B6AE" font-family="${SANS}" font-size="18" letter-spacing="5">HERO ${n} · PHOTO COMING SOON</text>
    <rect x="0" y="14" width="54" height="4" fill="#FFB000"/>
  </g>
  <g transform="translate(980 398)">
    <rect x="0" y="0" width="110" height="56" fill="none" stroke="#F4F1EA" stroke-width="3"/>
    <text x="55" y="39" fill="#F4F1EA" text-anchor="middle" font-family="${CONDENSED}" font-weight="700" font-size="36" letter-spacing="2">1:64</text>
  </g>
  <text x="1100" y="590" text-anchor="end" fill="#F4F1EA" font-family="${CONDENSED}" font-weight="700" font-size="168" letter-spacing="6">${word}</text>
  <text x="1100" y="638" text-anchor="end" fill="#B9B6AE" font-family="${SANS}" font-size="22" letter-spacing="8">${caption.toUpperCase()}</text>
</svg>
`;
}

const heroConfig = [
  { index: 1, word: 'PART', caption: 'Parts', variant: 1 },
  { index: 2, word: 'FIGURE', caption: 'Figures', variant: 2 },
  { index: 3, word: 'DECAL', caption: 'Decals', variant: 3 },
];

for (const cfg of heroConfig) {
  writeFileSync(path.join(heroDir, `slide-${cfg.index}.svg`), heroSlide(cfg), 'utf8');
}

function productPlaceholder({ label, photo, variant }) {
  const w = 1200;
  const h = 900;
  const upper = label.toUpperCase();
  const rot = variant === 1 ? -32 : 28;
  const tilt = variant === 1 ? -3 : 2.5;
  const cx = variant === 1 ? 600 : 600;
  const labelSize = upper.length > 8 ? 118 : 150;
  const waveA = variant === 1 ? 'M0,250 C300,160 520,340 1200,210' : 'M0,330 C360,220 760,420 1200,290';
  const waveB = variant === 1 ? 'M0,320 C320,230 560,410 1200,280' : 'M0,400 C380,290 780,490 1200,360';
  const slash =
    variant === 1
      ? `<g transform="translate(72 70) rotate(${rot})"><rect x="0" y="0" width="190" height="26" fill="#FFB000"/><rect x="16" y="38" width="84" height="8" fill="#FFB000" opacity="0.6"/></g>`
      : `<g transform="translate(1128 70) rotate(${rot})"><rect x="-190" y="0" width="190" height="26" fill="#FFB000"/><rect x="-100" y="38" width="84" height="8" fill="#FFB000" opacity="0.6"/></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label} photo placeholder ${photo}">
  <defs>
    <linearGradient id="pbg${label}${photo}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#121417"/>
      <stop offset="1" stop-color="#0D0F11"/>
    </linearGradient>
    <radialGradient id="pglow${label}${photo}" cx="${variant === 1 ? 0.3 : 0.7}" cy="0.28" r="0.6">
      <stop offset="0" stop-color="#FFB000" stop-opacity="0.13"/>
      <stop offset="1" stop-color="#FFB000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#pbg${label}${photo})"/>
  <g opacity="${variant === 1 ? 0.9 : 0.55}">
    <polygon points="${variant === 1 ? '820,0 1200,0 1200,900 520,900' : '0,0 380,0 680,900 0,900'}" fill="#16191C"/>
  </g>
  <g fill="none" stroke="#2A2E33" stroke-width="2">
    <path d="${waveA}"/>
    <path d="${waveB}" opacity="0.65"/>
  </g>
  <rect width="${w}" height="${h}" fill="url(#pglow${label}${photo})"/>
  ${slash}
  <g transform="rotate(${tilt} ${cx} ${variant === 1 ? 420 : 450})">
    <rect x="${cx - 300}" y="${variant === 1 ? 352 : 382}" width="600" height="150" fill="#0B0C0E" stroke="#2A2E33" stroke-width="2"/>
    <text x="${cx}" y="${variant === 1 ? 462 : 492}" fill="#F4F1EA" text-anchor="middle" font-family="${CONDENSED}" font-weight="700" font-size="${labelSize}" letter-spacing="6">${upper}</text>
  </g>
  <text x="600" y="${variant === 1 ? 600 : 630}" fill="#B9B6AE" text-anchor="middle" font-family="${SANS}" font-size="26" letter-spacing="10">PHOTO ${photo}</text>
  <text x="600" y="${variant === 1 ? 642 : 672}" fill="#B9B6AE" text-anchor="middle" font-family="${SANS}" font-size="20" letter-spacing="8" opacity="0.8">PHOTO COMING SOON</text>
  <g transform="translate(540 ${variant === 1 ? 760 : 736})" opacity="${variant === 1 ? 0.38 : 0.55}">
    <rect x="0" y="0" width="120" height="66" fill="none" stroke="#F4F1EA" stroke-width="3"/>
    <text x="60" y="44" fill="#F4F1EA" text-anchor="middle" font-family="${CONDENSED}" font-weight="700" font-size="36" letter-spacing="2">1:64</text>
  </g>
  <rect x="28" y="28" width="${w - 56}" height="${h - 56}" fill="none" stroke="#2A2E33" stroke-width="2"/>
</svg>
`;
}

const productLabels = ['part', 'accessories', 'decal', 'figure'];
const written = [];
for (const label of productLabels) {
  for (const photo of [1, 2]) {
    const file = path.join(productDir, `${label}-${photo}.svg`);
    writeFileSync(file, productPlaceholder({ label, photo, variant: photo }), 'utf8');
    written.push(file);
  }
}

const heroWritten = heroConfig.map((c) => path.join(heroDir, `slide-${c.index}.svg`));
console.log(`Wrote ${heroWritten.length + written.length} SVG placeholders.`);
