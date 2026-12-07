import { createElement } from 'react';
import type { ArtKey } from '@electromate/shared';

const D = '#101820';
const B = 'url(#g)';
const L = '#EAF4FA';
const E = '#35B7F4';

export const ART: Record<ArtKey, string> = {
  servo: `<rect x="30" y="70" width="90" height="60" rx="12" fill="${B}"/><rect x="120" y="58" width="16" height="84" rx="4" fill="${D}"/><rect x="136" y="92" width="44" height="16" rx="4" fill="#8fa9bc"/><path d="M44 70v60M60 70v60M76 70v60M92 70v60" stroke="#fff" stroke-width="2" opacity=".35"/><path d="M30 100H12v40" stroke="${D}" stroke-width="5" fill="none"/><circle cx="106" cy="100" r="5" fill="${E}"/>`,
  ups: `<rect x="40" y="28" width="120" height="144" rx="14" fill="${D}"/><rect x="52" y="42" width="96" height="40" rx="6" fill="${B}"/><rect x="62" y="54" width="36" height="16" rx="3" fill="#fff" opacity=".8"/><path d="M118 48l-8 14h8l-4 12 12-16h-8z" fill="#fff"/><g fill="#3C91C5"><rect x="54" y="104" width="28" height="22" rx="4"/><rect x="86" y="104" width="28" height="22" rx="4"/><rect x="118" y="104" width="28" height="22" rx="4"/></g><circle cx="66" cy="150" r="4" fill="${E}"/>`,
  cvt: `<rect x="36" y="50" width="128" height="110" rx="10" fill="${B}"/><rect x="52" y="68" width="96" height="58" rx="6" fill="${L}"/><path d="M62 78v38M78 78v38M94 78v38M110 78v38M126 78v38" stroke="#28638F" stroke-width="5" stroke-linecap="round"/><rect x="62" y="36" width="14" height="16" rx="3" fill="${D}"/><rect x="124" y="36" width="14" height="16" rx="3" fill="${D}"/><rect x="60" y="160" width="14" height="10" fill="${D}"/><rect x="126" y="160" width="14" height="10" fill="${D}"/><circle cx="100" cy="142" r="5" fill="${E}"/>`,
  stab: `<rect x="28" y="56" width="144" height="96" rx="14" fill="${D}"/><circle cx="78" cy="104" r="30" fill="${L}"/><path d="M78 104l16-14" stroke="#28638F" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="104" r="5" fill="#28638F"/><g fill="${E}"><rect x="124" y="78" width="34" height="7" rx="3"/><rect x="124" y="94" width="26" height="7" rx="3"/><rect x="124" y="110" width="34" height="7" rx="3"/></g><rect x="124" y="128" width="34" height="8" rx="4" fill="#3C91C5"/>`,
  batt: `<rect x="36" y="68" width="128" height="84" rx="12" fill="${B}"/><rect x="54" y="52" width="24" height="18" rx="4" fill="${D}"/><rect x="122" y="52" width="24" height="18" rx="4" fill="${D}"/><path d="M62 60h12M128 60h12M134 54v12" stroke="#fff" stroke-width="3"/><path d="M106 82l-18 28h14l-6 26 24-34h-14z" fill="#fff"/><rect x="36" y="140" width="128" height="12" rx="6" fill="${D}" opacity=".35"/>`,
  dc: `<rect x="46" y="20" width="108" height="160" rx="10" fill="${D}"/><g fill="#16314a"><rect x="54" y="30" width="92" height="26" rx="4"/><rect x="54" y="62" width="92" height="26" rx="4"/><rect x="54" y="94" width="92" height="26" rx="4"/><rect x="54" y="126" width="92" height="26" rx="4"/></g><g fill="${E}"><circle cx="66" cy="43" r="3"/><circle cx="66" cy="75" r="3"/><circle cx="66" cy="107" r="3"/><circle cx="66" cy="139" r="3"/></g><path d="M82 43h50M82 75h50M82 107h50M82 139h50" stroke="#3C91C5" stroke-width="3" stroke-linecap="round"/><text x="100" y="170" font-size="12" font-weight="700" text-anchor="middle" fill="#35B7F4">800V DC</text>`,
};

export const productArtSvg = (key: ArtKey): string =>
  `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${ART[key]}</svg>`;

export function ProductArt({ id }: { id: ArtKey }) {
  return createElement('svg', {
    viewBox: '0 0 200 200',
    'aria-hidden': true,
    focusable: false,
    dangerouslySetInnerHTML: { __html: ART[id] },
  });
}

export function SvgGradientDefs() {
  return createElement('svg', {
    width: 0,
    height: 0,
    style: { position: 'absolute' },
    'aria-hidden': true,
    focusable: false,
    dangerouslySetInnerHTML: {
      __html: '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3C91C5"/><stop offset="1" stop-color="#28638F"/></linearGradient></defs>',
    },
  });
}
