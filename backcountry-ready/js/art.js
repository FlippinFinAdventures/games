/* Backcountry Ready — Clean Custom SVG Illustrations
 * All original vector art, zero external dependencies.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  const TOOLS = {
    knife: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 50L26 36L32 42L18 56C16 58 13 58 11 56C9 54 9 51 12 50Z" fill="#7C4A27" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M26 36L30 32L36 38L32 42L26 36Z" fill="#C9A25B" stroke="#2D241C" stroke-width="2"/>
      <path d="M30 32L52 10C55 13 54 21 47 28L36 38L30 32Z" fill="#D9E2E8" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M34 33L49 18" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      <circle cx="17" cy="51" r="1.8" fill="#D8B675"/>
      <circle cx="22" cy="46" r="1.8" fill="#D8B675"/>
    </svg>`,

    ferro: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="38" width="16" height="10" rx="3" transform="rotate(-45 10 38)" fill="#C96A2B" stroke="#2D241C" stroke-width="2.2"/>
      <rect x="21" y="27" width="24" height="7" rx="2" transform="rotate(-45 21 27)" fill="#374147" stroke="#1E2428" stroke-width="2.2"/>
      <path d="M44 20L52 14M46 25L56 24M41 16L44 8M48 30L55 34" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="43" cy="21" r="3" fill="#FDE047"/>
    </svg>`,

    pot: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 24H46V48C46 51.3 43.3 54 40 54H24C20.7 54 18 51.3 18 48V24Z" fill="#CBD5DC" stroke="#2D241C" stroke-width="2.2"/>
      <ellipse cx="32" cy="24" rx="14" ry="4" fill="#94A3AD" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M22 20C22 12 42 12 42 20" stroke="#2D241C" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M46 30H52C54 30 55 31.5 55 33.5V41.5C55 43.5 54 45 52 45H46" stroke="#2D241C" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 31V47" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
    </svg>`,

    tarp: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 46L32 16L54 46L32 39L10 46Z" fill="#D97724" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M32 16V39" stroke="#8C4210" stroke-width="2"/>
      <path d="M10 46L6 52M54 46L58 52M32 16V10" stroke="#2D241C" stroke-width="2" stroke-linecap="round"/>
      <circle cx="15" cy="43" r="1.6" fill="#FDE68A"/>
      <circle cx="49" cy="43" r="1.6" fill="#FDE68A"/>
    </svg>`,

    paracord: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="32" rx="18" ry="12" stroke="#4D6B4A" stroke-width="5"/>
      <ellipse cx="32" cy="32" rx="18" ry="12" stroke="#2D241C" stroke-width="1.5"/>
      <ellipse cx="32" cy="32" rx="12" ry="7" stroke="#6B8E63" stroke-width="4"/>
      <path d="M28 18H36V46H28V18Z" fill="#3B5538" stroke="#2D241C" stroke-width="2"/>
      <path d="M46 40C51 44 53 49 56 52" stroke="#4D6B4A" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`,

    saw: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 42L27 28L33 34L19 49C16 52 12 51 11 48C10 46 10.5 43.5 12 42Z" fill="#B84A27" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M27 28L51 12L54 16L49 20L51 22L45 25L47 27L41 30L43 32L37 35L33 34L27 28Z" fill="#D9E2E8" stroke="#2D241C" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="29" cy="32" r="2.2" fill="#2D241C"/>
    </svg>`,

    filter: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="14" width="16" height="32" rx="5" fill="#2E7D9B" stroke="#2D241C" stroke-width="2.2"/>
      <rect x="28" y="8" width="8" height="6" rx="2" fill="#E2E8F0" stroke="#2D241C" stroke-width="2"/>
      <path d="M29 46H35L33 54H31L29 46Z" fill="#E2E8F0" stroke="#2D241C" stroke-width="2"/>
      <path d="M32 23C32 23 27 29 27 32.5C27 35.3 29.2 37.5 32 37.5C34.8 37.5 37 35.3 37 32.5C37 29 32 23 32 23Z" fill="#BAE6FD"/>
    </svg>`,

    firstaid: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="18" width="44" height="34" rx="6" fill="#C83E32" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M24 18V14C24 12.3 25.3 11 27 11H37C38.7 11 40 12.3 40 14V18" stroke="#2D241C" stroke-width="2.4"/>
      <rect x="29" y="25" width="6" height="20" rx="1.5" fill="#FFFFFF"/>
      <rect x="22" y="32" width="20" height="6" rx="1.5" fill="#FFFFFF"/>
    </svg>`,

    compass: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="8" width="36" height="48" rx="5" fill="#F3EFE6" stroke="#2D241C" stroke-width="2.2"/>
      <circle cx="32" cy="36" r="13" fill="#FFFFFF" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M32 25L36 36H28L32 25Z" fill="#C83E32"/>
      <path d="M32 47L28 36H36L32 47Z" fill="#334155"/>
      <path d="M32 13L35 19H29L32 13Z" fill="#C83E32"/>
      <circle cx="32" cy="36" r="2" fill="#2D241C"/>
    </svg>`,

    bivy: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 46C12 36 22 24 38 18C44 16 52 19 52 25C52 33 40 46 24 50C17 52 12 50 12 46Z" fill="#E07A22" stroke="#2D241C" stroke-width="2.2"/>
      <path d="M36 20C41 22 45 26 46 31" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M22 39L38 29" stroke="#FDE68A" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
    </svg>`,

    signal: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 34H30C35 34 39 38 39 43C39 48 35 52 30 52C25 52 21 48 21 43H10V34Z" fill="#EAB308" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="30" cy="43" r="3" fill="#2D241C"/>
      <rect x="34" y="10" width="20" height="22" rx="3" fill="#BAE6FD" stroke="#2D241C" stroke-width="2.2"/>
      <circle cx="44" cy="21" r="2.2" fill="#2D241C"/>
      <path d="M38 15L42 19M47 24L51 28" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    fishing: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="34" r="13" fill="#5B7B58" stroke="#2D241C" stroke-width="2.2"/>
      <circle cx="24" cy="34" r="6" fill="#F3EFE6" stroke="#2D241C" stroke-width="2"/>
      <path d="M35 28C43 24 49 26 49 34V43C49 47 45 49 42 46C40.5 44.5 41 42 42.5 41" stroke="#2D241C" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="49" cy="22" r="3" fill="#DC2626" stroke="#2D241C" stroke-width="1.8"/>
    </svg>`
  };

  const PILLARS = {
    shelter: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 31L20 10L34 31H6Z" fill="#D97724" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 10V31" stroke="#2D241C" stroke-width="2"/></svg>`,
    water: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 7C20 7 10 18 10 24.5C10 30 14.5 34 20 34C25.5 34 30 30 30 24.5C30 18 20 7 20 7Z" fill="#3B9AB8" stroke="#2D241C" stroke-width="2.2"/></svg>`,
    fire: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 6C20 6 29 14 29 23C29 28.5 25 33 20 33C15 33 11 28.5 11 23C11 19 13 15.5 15.5 13.5C15.5 16.5 17 18 18.5 18C17.5 14 18.5 9.5 20 6Z" fill="#E86A24" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 19C20 19 24 23 24 26.5C24 29 22.2 31 20 31C17.8 31 16 29 16 26.5C16 23 20 19 20 19Z" fill="#FDE047"/></svg>`,
    food: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 22C13 15 24 14 31 20C24 26 13 27 8 22Z" fill="#5D8A5A" stroke="#2D241C" stroke-width="2.2" stroke-linejoin="round"/><path d="M31 20L36 15V25L31 20Z" fill="#5D8A5A" stroke="#2D241C" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="20" r="1.6" fill="#2D241C"/></svg>`,
    firstaid: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="7" y="10" width="26" height="22" rx="4" fill="#C83E32" stroke="#2D241C" stroke-width="2.2"/><rect x="18" y="15" width="4" height="12" rx="1" fill="#FFF"/><rect x="14" y="19" width="12" height="4" rx="1" fill="#FFF"/></svg>`,
    rescue: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="13" fill="#F3EFE6" stroke="#2D241C" stroke-width="2.2"/><path d="M20 10L24 20H16L20 10Z" fill="#C83E32"/><path d="M20 30L16 20H24L20 30Z" fill="#334155"/></svg>`
  };

  window.BCR_ART = {
    tool: function (id) {
      return TOOLS[id] || TOOLS.knife;
    },
    pillar: function (id) {
      return PILLARS[id] || PILLARS.shelter;
    }
  };
})();
