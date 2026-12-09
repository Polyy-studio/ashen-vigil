// Simple SVG art: hero medallions, enemy portraits, card emblems. No image files needed.
const ART = (() => {
  // Class emblems, drawn in a 64x64 box centred on 32,32.
  const EMBLEM = {
    warden: '<path d="M32 14 L46 19 V31 C46 41 39 47 32 50 C25 47 18 41 18 31 V19 Z"/><path d="M32 21 V43 M24 30 H40" stroke="#0d0b10" stroke-width="3" fill="none"/>',
    hexblade: '<path d="M30 12 L34 12 L34 40 L38 44 L26 44 L30 40 Z"/><path d="M40 22 a9 9 0 1 0 0 12 a7 7 0 1 1 0 -12z" opacity=".85"/>',
    ranger: '<path d="M22 12 C42 20 42 44 22 52" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M22 12 V52" stroke="currentColor" stroke-width="1.2"/><path d="M18 32 H46 M46 32 l-6 -4 M46 32 l-6 4" stroke="currentColor" stroke-width="3" fill="none"/>',
    lorekeeper: '<path d="M14 18 C22 15 28 16 32 20 C36 16 42 15 50 18 V46 C42 43 36 44 32 48 C28 44 22 43 14 46 Z"/><path d="M32 20 V48" stroke="#0d0b10" stroke-width="2"/>',
    pyromancer: '<path d="M32 10 C36 20 46 24 44 38 C43 47 37 52 32 52 C27 52 20 47 20 38 C20 30 26 28 26 20 C30 24 30 28 32 30 C34 24 30 16 32 10Z"/><path d="M32 34 C35 38 37 42 34 47 C31 48 28 45 30 41 C31 38 32 37 32 34Z" fill="#0d0b10" opacity=".55"/>',
    mender: '<path d="M27 12 H37 V27 H52 V37 H37 V52 H27 V37 H12 V27 H27 Z"/>',
    skald: '<path d="M20 50 C14 34 18 18 26 14 L28 18 C24 24 24 34 28 44 H38 C42 34 42 24 38 18 L40 14 C48 18 52 34 44 50 Z"/><path d="M28 20 V44 M32 18 V44 M36 20 V44" stroke="#0d0b10" stroke-width="1.6"/>',
    shade: '<path d="M32 8 L37 30 L32 56 L27 30 Z"/><circle cx="32" cy="30" r="3" fill="#0d0b10"/><path d="M14 30 H24 M40 30 H50" stroke="currentColor" stroke-width="3"/>',
    gravecaller: '<path d="M32 12 C44 12 50 20 50 30 C50 37 46 40 44 42 V50 H20 V42 C18 40 14 37 14 30 C14 20 20 12 32 12Z"/><circle cx="25" cy="31" r="5" fill="#0d0b10"/><circle cx="39" cy="31" r="5" fill="#0d0b10"/><path d="M26 44 V50 M32 44 V50 M38 44 V50" stroke="#0d0b10" stroke-width="2"/>',
    berserker: '<path d="M30 10 H34 V54 H30 Z"/><path d="M34 14 C46 12 52 20 50 32 C46 26 40 26 34 28 Z"/><path d="M30 14 C18 12 12 20 14 32 C18 26 24 26 30 28 Z"/>',
    neutral: '<path d="M32 12 L36 28 L52 32 L36 36 L32 52 L28 36 L12 32 L28 28 Z"/>',
  };
  const TYPE = {
    asset: '<path d="M22 20 H42 L46 28 L32 50 L18 28 Z"/>',
    event: '<path d="M36 10 L18 36 H30 L26 54 L46 26 H34 Z"/>',
    skill: '<path d="M32 12 C40 20 50 24 50 34 C50 44 42 50 32 50 C22 50 14 44 14 34 C14 24 24 20 32 12Z"/><circle cx="32" cy="34" r="6" fill="#0d0b10"/>',
  };
  // Enemies: silhouettes in a 64x64 box.
  const ENEMY = {
    ghoul: '<path d="M22 54 C20 42 18 36 22 28 C18 24 18 14 28 12 C38 10 44 16 42 24 C48 30 48 42 44 54 Z"/><circle cx="27" cy="20" r="2.4" fill="#ffd27a"/><circle cx="36" cy="20" r="2.4" fill="#ffd27a"/><path d="M26 27 L29 30 L32 27 L35 30 L38 27" stroke="#0d0b10" stroke-width="1.6" fill="none"/><path d="M18 36 L10 46 M46 36 L54 46" stroke="currentColor" stroke-width="3"/>',
    hollowKnight: '<path d="M22 10 H42 V30 C42 34 38 36 32 36 C26 36 22 34 22 30 Z"/><path d="M26 20 H38 V23 H26 Z" fill="#ff5a3a"/><path d="M16 56 L20 38 H44 L48 56 Z"/><path d="M50 8 V44" stroke="currentColor" stroke-width="3"/><path d="M46 12 H54" stroke="currentColor" stroke-width="3"/>',
    wraith: '<path d="M32 8 C44 8 48 20 48 30 C48 40 52 48 56 56 C48 52 44 56 40 50 C36 56 30 52 26 56 C22 50 16 54 10 56 C14 46 16 40 16 30 C16 20 20 8 32 8Z" opacity=".9"/><ellipse cx="26" cy="24" rx="3" ry="4" fill="#bdf3ff"/><ellipse cx="38" cy="24" rx="3" ry="4" fill="#bdf3ff"/>',
    spawn: '<circle cx="32" cy="30" r="14"/><circle cx="32" cy="30" r="7" fill="#ffe96a"/><circle cx="32" cy="30" r="3" fill="#0d0b10"/><path d="M20 38 C14 44 14 52 8 54 M28 42 C26 50 22 54 20 58 M36 42 C38 50 42 54 44 58 M44 38 C50 44 50 52 56 54" stroke="currentColor" stroke-width="3" fill="none"/>',
    bellwarden: '<path d="M32 6 C24 6 20 12 20 22 C20 34 14 40 12 46 H52 C50 40 44 34 44 22 C44 12 40 6 32 6Z"/><circle cx="32" cy="52" r="5"/><circle cx="27" cy="24" r="2.6" fill="#ff3030"/><circle cx="37" cy="24" r="2.6" fill="#ff3030"/><path d="M8 50 C4 44 6 38 10 36 M56 50 C60 44 58 38 54 36" stroke="currentColor" stroke-width="2" fill="none"/>',
    rootmother: '<path d="M32 10 C42 10 46 18 44 28 C42 34 36 36 32 36 C28 36 22 34 20 28 C18 18 22 10 32 10Z"/><circle cx="27" cy="22" r="2.6" fill="#8dff6a"/><circle cx="37" cy="22" r="2.6" fill="#8dff6a"/><path d="M32 36 V44 M32 44 C24 46 18 52 10 56 M32 44 C40 46 46 52 54 56 M32 44 C30 50 28 54 26 58 M32 44 C34 50 36 54 38 58 M22 30 C14 30 10 24 6 18 M42 30 C50 30 54 24 58 18" stroke="currentColor" stroke-width="3" fill="none"/>',
  };
  const ENEMY_COL = { ghoul: '#8a9a7a', hollowKnight: '#9aa0b4', wraith: '#7fc8e0', spawn: '#b06ad8', bellwarden: '#d94a3a', rootmother: '#5aa84a' };

  const svg = (size, inner, cls = '') => `<svg class="art ${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  const col = (c) => `var(--${c}, #b8aca0)`;

  return {
    // Round medallion with the class emblem.
    hero(id, size = 56) {
      const cls = (DATA.heroes[id] || {}).cls || 'neutral';
      return svg(size, `<defs><radialGradient id="hg-${cls}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#3a2e44"/><stop offset="1" stop-color="#0d0b10"/></radialGradient></defs>
        <circle cx="32" cy="32" r="30" fill="url(#hg-${cls})" stroke="${col(cls)}" stroke-width="3"/>
        <g fill="${col(cls)}" style="color:${col(cls)}" transform="translate(32 32) scale(.72) translate(-32 -32)">${EMBLEM[cls] || EMBLEM.neutral}</g>`, 'hero-art');
    },
    enemy(id, size = 44) {
      const c = ENEMY_COL[id] || '#b33', boss = DATA.enemies[id] && DATA.enemies[id].boss;
      return svg(size, `<rect x="2" y="2" width="60" height="60" rx="10" fill="#120d14" stroke="${boss ? '#ff3030' : '#5a2a2a'}" stroke-width="${boss ? 3 : 2}"/>
        <g fill="${c}" style="color:${c}" transform="translate(32 32) scale(.82) translate(-32 -32)">${ENEMY[id] || ENEMY.ghoul}</g>`, 'enemy-art');
    },
    // Card banner: class colour band with the card-type glyph and class emblem.
    card(c) {
      const k = col(c.cls);
      return `<svg class="card-art" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="cg-${c.cls}-${c.type}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2132"/><stop offset="1" stop-color="#120d14"/></linearGradient></defs>
        <rect width="120" height="40" fill="url(#cg-${c.cls}-${c.type})"/>
        <path d="M0 40 L30 24 L52 32 L78 18 L120 30 V40 Z" fill="${k}" opacity=".18"/>
        <g fill="${k}" opacity=".9" transform="translate(42 2) scale(.56)">${TYPE[c.type] || ''}</g>
        <g fill="${k}" style="color:${k}" opacity=".45" transform="translate(84 6) scale(.44)">${EMBLEM[c.cls] || EMBLEM.neutral}</g>
      </svg>`;
    },
    // Tiny emblem for map tokens.
    emblemPath(cls) { return EMBLEM[cls] || EMBLEM.neutral; },
  };
})();
