import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';

/* =========================================================
   EASY WEDDING CONFIGURATION (Edit names, dates & photos)
   ========================================================= */
const DEFAULT_WEDDING_CONFIG = {
  groom: 'Shubham',
  bride: 'Yogita',
  monogram: 'S & Y',
  tagline: 'Two hearts, one timeless bloom',
  blessingLine: '|| Shri Ganeshaya Namah ||',
  weddingDateISO: '2027-02-19T19:00:00+05:30',
  displayDate: '19 & 20 February 2027',
  city: 'Bhopal, Madhya Pradesh',
  coupleNote:
    'With the warmth of our families and a garden full of blessings, we invite you to gather, laugh, dance, and celebrate the beginning of our forever.',
  /* Paste your real photo URLs or /images/... paths inside `src` */
  couplePhotos: [
    {
      id: 'p1',
      src: '',
      caption: 'Where our story first bloomed',
      tag: 'First Meet',
    },
    {
      id: 'p2',
      src: '',
      caption: 'Soft laughter & endless chai evenings',
      tag: 'Together',
    },
    {
      id: 'p3',
      src: '',
      caption: 'A promise sealed with smiles',
      tag: 'Roka Day',
    },
    {
      id: 'p4',
      src: '',
      caption: 'Counting down to forever',
      tag: 'Soon',
    },
  ],
  events: [
    {
      id: 'mata-pujan',
      title: 'Mata Pujan',
      subtitle: 'Sacred Blessings & Prayers',
      date: '18 February 2027',
      day: 'Thursday',
      time: '10:30 AM onwards',
      startISO: '2027-02-18T10:30:00+05:30',
      endISO: '2027-02-18T12:30:00+05:30',
      venue: 'Family Residence Courtyard',
      address: 'Arera Colony, Bhopal, MP',
      dressCode: 'Ivory, Cream & Soft Peach',
      tintBg: 'linear-gradient(145deg, #FFFDF8 0%, #FDEFEA 100%)',
      border: '#EED6CF',
      accent: '#B66F62',
      flower: 'lotus',
      description:
        'Beginning our wedding festivities by seeking divine grace, warmth, and blessings from elders.',
    },
    {
      id: 'haldi',
      title: 'Haldi',
      subtitle: 'Sunshine, Marigolds & Laughter',
      date: '19 February 2027',
      day: 'Friday',
      time: '10:00 AM onwards',
      startISO: '2027-02-19T10:00:00+05:30',
      endISO: '2027-02-19T12:30:00+05:30',
      venue: 'The Courtyard Lawn',
      address: 'Lakeview Garden Estate, Bhopal',
      dressCode: 'Pastel Yellow, White & Floral',
      tintBg: 'linear-gradient(145deg, #FFFDF6 0%, #FCF3CF 100%)',
      border: '#EBDCA0',
      accent: '#A98324',
      flower: 'marigold',
      description:
        'A breezy morning soaked in turmeric hues, marigold showers, folk beats, and sunlit smiles.',
    },
    {
      id: 'mehndi',
      title: 'Mehndi',
      subtitle: 'Botanical Henna & Garden Vibes',
      date: '19 February 2027',
      day: 'Friday',
      time: '02:30 PM onwards',
      startISO: '2027-02-19T14:30:00+05:30',
      endISO: '2027-02-19T17:30:00+05:30',
      venue: 'Sage Pavilion Terrace',
      address: 'Lakeview Garden Estate, Bhopal',
      dressCode: 'Mint, Pastel Sage & Floral Greens',
      tintBg: 'linear-gradient(145deg, #FAFCF7 0%, #E3EFE0 100%)',
      border: '#C6DAC1',
      accent: '#4F7750',
      flower: 'jasmine',
      description:
        'Intricate henna swirls, fragrant jasmine strings, cool mocktails, and relaxed afternoon melodies.',
    },
    {
      id: 'sangeet',
      title: 'Sangeet',
      subtitle: 'Music, Dance & Starlit Joy',
      date: '19 February 2027',
      day: 'Friday',
      time: '07:00 PM onwards',
      startISO: '2027-02-19T19:00:00+05:30',
      endISO: '2027-02-19T23:00:00+05:30',
      venue: 'Glasshouse Banquet Hall',
      address: 'Lakeview Garden Estate, Bhopal',
      dressCode: 'Pastel Lavender, Sage & Soft Shimmer',
      tintBg: 'linear-gradient(145deg, #FCFBF9 0%, #EFE8F6 100%)',
      border: '#D9CBE7',
      accent: '#785B94',
      flower: 'blossom',
      description:
        'An enchanting evening of family performances, twinkling fairy lights, and dancing under the stars.',
    },
    {
      id: 'baraat',
      title: 'Baraat',
      subtitle: 'Royal Procession & Varmala',
      date: '20 February 2027',
      day: 'Saturday',
      time: '06:00 PM onwards',
      startISO: '2027-02-20T18:00:00+05:30',
      endISO: '2027-02-20T20:00:00+05:30',
      venue: 'Grand Botanical Gate',
      address: 'Emerald Meadows Resort, Bhopal',
      dressCode: 'Classic Cream, Gold & Blush Ethnic',
      tintBg: 'linear-gradient(145deg, #FFFDFB 0%, #FAE8EB 100%)',
      border: '#EBCAD0',
      accent: '#A95D6D',
      flower: 'rose',
      description:
        'Joyful dhol rhythms, rose-petal welcomes, and a dreamy twilight garland exchange.',
    },
    {
      id: 'reception',
      title: 'Reception',
      subtitle: 'Feast, Toasts & Warm Wishes',
      date: '20 February 2027',
      day: 'Saturday',
      time: '08:00 PM onwards',
      startISO: '2027-02-20T20:00:00+05:30',
      endISO: '2027-02-20T23:30:00+05:30',
      venue: 'Emerald Meadows Grand Lawn',
      address: 'Emerald Meadows Resort, Bhopal',
      dressCode: 'Elegant Pastels, Champagne & Sage',
      tintBg: 'linear-gradient(145deg, #FAFBF7 0%, #E7F0E3 100%)',
      border: '#CBDBC5',
      accent: '#4B6A4C',
      flower: 'wreath',
      description:
        'Join us for candlelit conversations, curated delicacies, and heartfelt blessings for the newlyweds.',
    },
  ],
};

/* =========================================================
   LIGHTWEIGHT UTILITIES (Audio Chime + .ics Calendar Export)
   ========================================================= */
function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.11 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 1.2);
    });
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, 1800);
  } catch {
    /* ignore audio restrictions */
  }
}

function toICSDate(isoStr) {
  return new Date(isoStr).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function downloadICS(eventItem, groom, bride) {
  const esc = (s = '') => String(s).replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubham and Yogita Wedding//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${eventItem.id}-shubham-yogita@wedding`,
    `DTSTAMP:${toICSDate(new Date().toISOString())}`,
    `DTSTART:${toICSDate(eventItem.startISO)}`,
    `DTEND:${toICSDate(eventItem.endISO)}`,
    `SUMMARY:${esc(`${eventItem.title} — ${groom} & ${bride} Wedding`)}`,
    `LOCATION:${esc(`${eventItem.venue}, ${eventItem.address}`)}`,
    `DESCRIPTION:${esc(`${eventItem.subtitle}. Dress Code: ${eventItem.dressCode}.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${eventItem.id}-${groom.toLowerCase()}-${bride.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================================
   TINY INLINE SVG ICONS (Zero external icon dependency)
   ========================================================= */
const Icon = ({ name, className = 'w-4 h-4', strokeWidth = 1.8 }) => {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  switch (name) {
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...common}>
          <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.6" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...common}>
          <path d="M12 3l1.9 5.3L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.7L12 3z" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common} fill="currentColor" stroke="none">
          <path d="M12 20.5s-7.5-4.8-9.3-9.3C1.4 7.8 3.6 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.4 0 5.6 3.3 4.3 6.7-1.8 4.5-9.3 9.3-9.3 9.3z" />
        </svg>
      );
    case 'down':
      return (
        <svg {...common}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'sound-on':
      return (
        <svg {...common}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9 9 0 0 1 0 13" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg {...common}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M22 9l-6 6M16 9l6 6" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />
        </svg>
      );
    default:
      return null;
  }
};

/* =========================================================
   BOTANICAL INLINE SVG ILLUSTRATIONS (Crisp & Ultra-Light)
   ========================================================= */
const MiniFlowerSVG = ({ color = '#E8B5B8', center = '#F5D68A', size = 28, style }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={style} aria-hidden="true">
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <ellipse
        key={deg}
        cx="32"
        cy="17"
        rx="8.5"
        ry="13"
        fill={color}
        fillOpacity="0.92"
        transform={`rotate(${deg} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="7.5" fill={center} />
    <circle cx="32" cy="32" r="3" fill="#FFFDF6" fillOpacity="0.8" />
  </svg>
);

const FloralToran = ({ className = '' }) => (
  <div className={`pointer-events-none select-none w-full overflow-hidden ${className}`} aria-hidden="true">
    <svg viewBox="0 0 1200 135" preserveAspectRatio="xMidYMin slice" className="w-full h-24 sm:h-28 md:h-32">
      {/* Soft sage vine arch */}
      <path d="M0 10 Q150 65 300 12 T600 14 T900 12 T1200 10" stroke="#7A9A72" strokeWidth="3.2" fill="none" />
      <path d="M0 8 Q300 28 600 10 T1200 8" stroke="#9BB894" strokeWidth="2" fill="none" strokeDasharray="4 4" />

      {/* Hanging Mango/Eucalyptus Leaves */}
      {[38, 105, 175, 245, 315, 385, 455, 525, 595, 665, 735, 805, 875, 945, 1015, 1085, 1155].map((x, idx) => {
        const drop = idx % 2 === 0 ? 52 : 38;
        const leafColor = idx % 3 === 0 ? '#7E9F76' : idx % 3 === 1 ? '#93B48A' : '#A9C49E';
        return (
          <g key={x} transform={`translate(${x}, ${idx % 4 === 0 ? 18 : 26})`}>
            <path d={`M0 0 C-14 ${drop * 0.45} -10 ${drop * 0.85} 0 ${drop} C10 ${drop * 0.85} 14 ${drop * 0.45} 0 0 Z`} fill={leafColor} fillOpacity="0.88" />
            <path d={`M0 4 L0 ${drop - 6}`} stroke="#F4F8F0" strokeWidth="1" strokeOpacity="0.55" />
          </g>
        );
      })}

      {/* Hanging Jasmine Strings + Marigold/Rose Drops */}
      {[90, 225, 360, 495, 600, 705, 840, 975, 1110].map((x, i) => {
        const len = i === 4 ? 112 : i % 2 === 0 ? 88 : 98;
        const blossom = i % 3 === 0 ? '#F2B8B5' : i % 3 === 1 ? '#F7D07E' : '#FBF9F2';
        const dotCenter = i % 3 === 1 ? '#E69F45' : '#E7C268';
        return (
          <g key={`str-${x}`} transform={`translate(${x}, 18)`}>
            <line x1="0" y1="0" x2="0" y2={len - 12} stroke="#8DA983" strokeWidth="1.5" />
            {[16, 32, 48, 64, 80].filter((y) => y < len - 10).map((y) => (
              <circle key={y} cx={y % 32 === 0 ? -2.2 : 2.2} cy={y} r="4.5" fill="#FFFDF6" stroke="#DCEAD5" strokeWidth="0.8" />
            ))}
            <g transform={`translate(0, ${len - 8})`}>
              {[0, 60, 120, 180, 240, 300].map((d) => (
                <ellipse key={d} cx="0" cy="-7" rx="4.5" ry="7" fill={blossom} transform={`rotate(${d})`} />
              ))}
              <circle cx="0" cy="0" r="3.6" fill={dotCenter} />
            </g>
          </g>
        );
      })}

      {/* Full Roses along vine */}
      {[155, 300, 435, 600, 765, 900, 1045].map((x, i) => {
        const c = i % 2 === 0 ? '#EFC0C0' : '#F5D68E';
        const inner = i % 2 === 0 ? '#D98E91' : '#DFAA49';
        return (
          <g key={`rose-${x}`} transform={`translate(${x}, ${i % 2 === 0 ? 22 : 17})`}>
            {[0, 72, 144, 216, 288].map((d) => (
              <ellipse key={d} cx="0" cy="-9" rx="7" ry="10" fill={c} transform={`rotate(${d})`} />
            ))}
            <circle cx="0" cy="0" r="5.5" fill={inner} />
            <circle cx="-1" cy="-1" r="2" fill="#FFFDF6" fillOpacity="0.85" />
          </g>
        );
      })}
    </svg>
  </div>
);

const CornerBotanical = ({ position = 'top-left', size = 'md' }) => {
  const posClass = {
    'top-left': 'top-0 left-0',
    'top-right': 'top-0 right-0 scale-x-[-1]',
    'bottom-left': 'bottom-0 left-0 scale-y-[-1]',
    'bottom-right': 'bottom-0 right-0 scale-[-1]',
  }[position];
  const dim = size === 'lg' ? 'w-32 h-32 sm:w-44 sm:h-44' : 'w-20 h-20 sm:w-28 sm:h-28';

  return (
    <svg
      viewBox="0 0 180 180"
      className={`pointer-events-none select-none absolute ${posClass} ${dim}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Sage stems */}
      <path d="M-4 130 Q36 86 110 22" stroke="#7A9D74" strokeWidth="2.4" />
      <path d="M12 10 Q66 48 148 34" stroke="#96B58E" strokeWidth="2" />
      {/* Leaves */}
      <path d="M22 98 C5 76 14 48 40 50 C42 74 36 90 22 98 Z" fill="#A6C19D" fillOpacity="0.82" />
      <path d="M52 68 C48 42 70 22 92 32 C86 52 70 64 52 68 Z" fill="#89AC82" fillOpacity="0.8" />
      <path d="M84 42 C96 18 124 14 136 28 C120 42 102 45 84 42 Z" fill="#B8CFAF" fillOpacity="0.85" />
      <path d="M20 120 C2 114 -4 96 8 82 C26 90 28 106 20 120 Z" fill="#BFD5B8" fillOpacity="0.78" />
      <path d="M74 14 C68 -4 88 -12 102 -2 C96 14 86 18 74 14 Z" fill="#9BB993" fillOpacity="0.72" />
      {/* Main Blush Rose */}
      <g transform="translate(46, 48)">
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <ellipse key={d} cx="0" cy="-12" rx="10" ry="13" fill="#F2C6C6" transform={`rotate(${d})`} />
        ))}
        {[30, 90, 150, 210, 270, 330].map((d) => (
          <ellipse key={d} cx="0" cy="-7" rx="6.5" ry="9" fill="#E6A5A8" transform={`rotate(${d})`} />
        ))}
        <circle cx="0" cy="0" r="5" fill="#F7DC8C" />
      </g>
      {/* Cream Jasmine Flower */}
      <g transform="translate(96, 30)">
        {[0, 72, 144, 216, 288].map((d) => (
          <ellipse key={d} cx="0" cy="-8" rx="6" ry="9" fill="#FFFDF6" stroke="#DFE8D8" strokeWidth="1" transform={`rotate(${d})`} />
        ))}
        <circle cx="0" cy="0" r="4" fill="#F0CB72" />
      </g>
      {/* Small Pastel Marigold Bud */}
      <g transform="translate(24, 96)">
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <ellipse key={d} cx="0" cy="-6" rx="4.5" ry="7" fill="#F8DB90" transform={`rotate(${d})`} />
        ))}
        <circle cx="0" cy="0" r="3" fill="#DFA245" />
      </g>
      {/* Tiny Buds */}
      <circle cx="132" cy="34" r="4" fill="#F4C7CB" />
      <circle cx="144" cy="24" r="2.8" fill="#FFFDF6" stroke="#CBDAC4" strokeWidth="0.9" />
      <circle cx="16" cy="134" r="3.6" fill="#F7DB8C" />
    </svg>
  );
};

const FloralDivider = () => (
  <div className="my-8 sm:my-10 flex items-center justify-center gap-3 px-6 select-none" aria-hidden="true">
    <div className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[#B6CAAE]" />
    <MiniFlowerSVG color="#F7DA8C" center="#DFAA49" size={18} />
    <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
      <path d="M13 8 C8 2 2 3 1 8 C2 13 8 14 13 8 Z" fill="#9BB894" fillOpacity="0.85" />
      <path d="M13 8 C18 2 24 3 25 8 C24 13 18 14 13 8 Z" fill="#9BB894" fillOpacity="0.85" />
    </svg>
    <MiniFlowerSVG color="#F1BDC0" center="#F4D37B" size={26} />
    <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
      <path d="M13 8 C8 2 2 3 1 8 C2 13 8 14 13 8 Z" fill="#9BB894" fillOpacity="0.85" />
      <path d="M13 8 C18 2 24 3 25 8 C24 13 18 14 13 8 Z" fill="#9BB894" fillOpacity="0.85" />
    </svg>
    <MiniFlowerSVG color="#F7DA8C" center="#DFAA49" size={18} />
    <div className="h-[1px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[#B6CAAE]" />
  </div>
);

const CeremonyFlowerBadge = ({ type }) => {
  const palette = {
    lotus: { petal: '#F2B8B5', center: '#F6D478', leaf: '#9BB894' },
    marigold: { petal: '#F8CF6D', center: '#D88E2B', leaf: '#8EAF84' },
    jasmine: { petal: '#FFFDF6', center: '#DFB651', leaf: '#77A174' },
    blossom: { petal: '#DAC6EE', center: '#F4D584', leaf: '#8AA791' },
    rose: { petal: '#EBA7B3', center: '#F5D687', leaf: '#89A984' },
    wreath: { petal: '#CFE2C9', center: '#E7C26B', leaf: '#6E916A' },
  }[type] || { petal: '#F2C0C0', center: '#F6D67B', leaf: '#93B28B' };

  return (
    <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFFDF8]/90 border border-[#D8E5D1] shadow-sm">
      <svg width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M14 48 C10 34 20 28 32 36 C26 48 18 52 14 48 Z" fill={palette.leaf} fillOpacity="0.7" />
        <path d="M50 48 C54 34 44 28 32 36 C38 48 46 52 50 48 Z" fill={palette.leaf} fillOpacity="0.7" />
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <ellipse
            key={d}
            cx="32"
            cy="16"
            rx="8.5"
            ry="13"
            fill={palette.petal}
            stroke={type === 'jasmine' ? '#D6E2D1' : 'none'}
            strokeWidth="1.2"
            transform={`rotate(${d} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="7.5" fill={palette.center} />
        <circle cx="32" cy="32" r="2.8" fill="#FFFDF6" fillOpacity="0.9" />
      </svg>
    </div>
  );
};

/* =========================================================
   LIGHTWEIGHT 3D THREE.JS AMBIENT SCENE (Instanced Petals + Rings)
   ========================================================= */
function WeddingThreeScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const getDims = () => ({
      w: Math.max(window.innerWidth, 1),
      h: Math.max(window.innerHeight, 1),
    });

    const { w, h } = getDims();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#FAF8F1', 6, 17);

    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 40);
    camera.position.set(0, 0.2, 8.2);

    const ambient = new THREE.AmbientLight('#FFFDF8', 1.15);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight('#FFEED1', 1.1);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);

    const sageLight = new THREE.HemisphereLight('#F2F7EE', '#EEDDD6', 0.85);
    scene.add(sageLight);

    /* Delicate interlocking champagne-gold rings + sage floral halo */
    const centerGroup = new THREE.Group();
    centerGroup.position.set(0, 0.4, -1.6);
    scene.add(centerGroup);

    const ringGeo = new THREE.TorusGeometry(1.45, 0.045, 16, 64);
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#D5B778',
      roughness: 0.28,
      metalness: 0.65,
      transparent: true,
      opacity: 0.42,
    });
    const sageHaloMat = new THREE.MeshStandardMaterial({
      color: '#9EB994',
      roughness: 0.65,
      metalness: 0.08,
      transparent: true,
      opacity: 0.24,
    });

    const ringA = new THREE.Mesh(ringGeo, goldMat);
    ringA.position.x = -0.58;
    ringA.rotation.set(0.35, 0.4, 0.2);

    const ringB = new THREE.Mesh(ringGeo, goldMat);
    ringB.position.x = 0.58;
    ringB.rotation.set(-0.35, -0.3, -0.2);

    const outerHaloGeo = new THREE.TorusGeometry(2.65, 0.018, 12, 72);
    const outerHalo = new THREE.Mesh(outerHaloGeo, sageHaloMat);
    outerHalo.rotation.x = 0.25;

    centerGroup.add(ringA, ringB, outerHalo);

    /* Single draw-call InstancedMesh of softly cupped floating 3D petals */
    const petalCount = window.innerWidth < 640 ? 38 : 64;
    const petalGeo = new THREE.PlaneGeometry(0.24, 0.34, 2, 2);
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      pos.setZ(i, -(px * px * 2.2) + py * 0.22);
    }
    petalGeo.computeVertexNormals();

    const petalMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.72,
      metalness: 0.0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.86,
    });

    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    const paletteHex = ['#F3C3C6', '#F8DF95', '#FFFDF5', '#C2D8B8', '#E2CEF2', '#F5CDD0'];
    const tempColor = new THREE.Color();

    const petalsData = [];
    for (let i = 0; i < petalCount; i++) {
      tempColor.set(paletteHex[i % paletteHex.length]);
      petalMesh.setColorAt(i, tempColor);
      petalsData.push({
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 11,
        z: (Math.random() - 0.5) * 6 - 1.2,
        speedY: 0.0045 + Math.random() * 0.007,
        swayAmp: 0.25 + Math.random() * 0.55,
        swaySpeed: 0.4 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() - 0.5) * 0.012,
        vry: (Math.random() - 0.5) * 0.014,
        scale: 0.55 + Math.random() * 0.75,
      });
    }
    if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
    scene.add(petalMesh);

    const dummy = new THREE.Object3D();
    let scrollProgress = 0;
    let targetScroll = 0;
    let paused = document.hidden;
    let rafId = 0;

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };

    const onResize = () => {
      const dims = getDims();
      camera.aspect = dims.w / dims.h;
      camera.updateProjectionMatrix();
      renderer.setSize(dims.w, dims.h);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    onScroll();

    let last = performance.now();
    const animate = (now) => {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - last) / 16.67, 2.2);
      last = now;
      const t = now * 0.001;

      scrollProgress += (targetScroll - scrollProgress) * 0.055;

      centerGroup.rotation.y = t * 0.14 + scrollProgress * 1.4;
      centerGroup.rotation.x = Math.sin(t * 0.25) * 0.12 + scrollProgress * 0.35;
      centerGroup.position.y = 0.55 - scrollProgress * 1.45;
      outerHalo.rotation.z = t * 0.12;

      camera.position.y = 0.2 - scrollProgress * 0.5;
      camera.position.z = 8.2 - Math.sin(scrollProgress * Math.PI) * 0.9;

      for (let i = 0; i < petalCount; i++) {
        const p = petalsData[i];
        p.y -= p.speedY * dt;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        if (p.y < -5.8) {
          p.y = 6.1;
          p.x = (Math.random() - 0.5) * 14;
        }
        dummy.position.set(p.x + Math.sin(t * p.swaySpeed + p.phase) * p.swayAmp, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      ringGeo.dispose();
      outerHaloGeo.dispose();
      petalGeo.dispose();
      goldMat.dispose();
      sageHaloMat.dispose();
      petalMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}

/* =========================================================
   EXPLOSIVE TOP FLOWER FOUNTAIN ("Phoolon Ka Fawwara")
   ========================================================= */
function FlowerFountainCanvas({ burstId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = width < 640 ? 125 : 185;

    const flowerPalette = [
      { petal: '#F4B8BA', center: '#F6D884' },
      { petal: '#F9D67A', center: '#DC8E30' },
      { petal: '#FFFDF6', center: '#E7C261' },
      { petal: '#F3C7D5', center: '#F7DD8B' },
      { petal: '#DDC9F0', center: '#F3D687' },
      { petal: '#C1DAB5', center: '#F7DF90' },
    ];
    const leafColors = ['#8FB287', '#A6C49D', '#799D73'];
    const particles = [];

    for (let i = 0; i < count; i++) {
      const originWave = i % 3;
      const startX =
        originWave === 0
          ? width * 0.5 + (Math.random() - 0.5) * 90
          : originWave === 1
          ? width * 0.25 + (Math.random() - 0.5) * 70
          : width * 0.75 + (Math.random() - 0.5) * 70;
      const startY = -12 + Math.random() * 24;
      const spreadX = (Math.random() - 0.5) * (width < 640 ? 8.5 : 13.5);
      const speedY = originWave === 0 ? -(1.2 + Math.random() * 2.2) : 0.8 + Math.random() * 3.8;
      const kind = Math.random() < 0.42 ? 'blossom' : Math.random() < 0.8 ? 'petal' : 'leaf';
      const colors = flowerPalette[Math.floor(Math.random() * flowerPalette.length)];
      particles.push({
        x: startX,
        y: startY,
        vx: spreadX,
        vy: speedY,
        gravity: kind === 'blossom' ? 0.088 + Math.random() * 0.04 : 0.068 + Math.random() * 0.036,
        drag: 0.992,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.11,
        swayFreq: 0.025 + Math.random() * 0.03,
        swayAmp: 0.5 + Math.random() * 1.4,
        age: -Math.floor(Math.random() * 26),
        size: kind === 'blossom' ? 9 + Math.random() * 9 : 7 + Math.random() * 7,
        kind,
        petalColor: colors.petal,
        centerColor: colors.center,
        leafColor: leafColors[Math.floor(Math.random() * leafColors.length)],
        opacity: 1,
      });
    }

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      let active = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.age += 1;
        if (p.age < 0) {
          active++;
          continue;
        }
        p.vx *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx + Math.sin(p.age * p.swayFreq) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > height - 90) {
          p.opacity = Math.max(0, 1 - (p.y - (height - 90)) / 130);
        }
        if (p.y > height + 50 || p.opacity <= 0.02) continue;

        active++;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === 'blossom') {
          ctx.fillStyle = p.petalColor;
          for (let k = 0; k < 5; k++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -p.size * 0.55, p.size * 0.38, p.size * 0.56, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = p.centerColor;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'petal') {
          ctx.fillStyle = p.petalColor;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.48, p.size * 0.88, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.leafColor;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size * 0.65, 0, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 0.65, 0, 0, -p.size);
          ctx.fill();
        }

        ctx.restore();
      }

      if (active > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [burstId]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40"
      aria-hidden="true"
    />
  );
}

/* =========================================================
   SMOOTH SCROLL REVEAL WRAPPER (Zero Lag IntersectionObserver)
   ========================================================= */
function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* =========================================================
   COUPLE PHOTO CARD (Supports real URLs + floral placeholder)
   ========================================================= */
function PhotoFrame({ photo, onSelect }) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(photo.src && !failed);

  return (
    <button
      type="button"
      onClick={() => hasImage && onSelect(photo)}
      className={`group relative overflow-hidden rounded-3xl border border-[#DCE8D5] bg-[#FFFDF8]/90 p-2.5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md ${
        hasImage ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <CornerBotanical position="top-right" size="sm" />
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#F4F8EF] via-[#FAF6EC] to-[#F7EAE8]">
        {hasImage ? (
          <img
            src={photo.src}
            alt={photo.caption}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFFDF8] border border-[#DCEAD5] shadow-sm">
              <MiniFlowerSVG color="#F2C0C3" center="#F5D787" size={38} />
            </div>
            <p className="text-sm font-medium text-[#5A7557]">Add Your Photo</p>
            <p className="mt-1 text-xs text-[#7D9179]">{photo.tag}</p>
          </div>
        )}
      </div>
      <p className="mt-2.5 px-1.5 text-center text-sm font-medium text-[#465F45]">
        {photo.caption}
      </p>
    </button>
  );
}

/* =========================================================
   MAIN APPLICATION COMPONENT
   ========================================================= */
export default function App() {
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [burstId, setBurstId] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const [activePhoto, setActivePhoto] = useState(null);
  const [toast, setToast] = useState('');

  /* RSVP state persisted cleanly in localStorage */
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState('attending');
  const [rsvpGuests, setRsvpGuests] = useState('2');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [wishes, setWishes] = useState(() => {
    try {
      const saved = localStorage.getItem('shubham_yogita_wishes_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const config = useMemo(() => DEFAULT_WEDDING_CONFIG, []);

  /* Dynamically load Edu SA Hand font into <head> for guaranteed Vite rendering */
  useEffect(() => {
    const id = 'edu-sa-hand-google-font';
    if (!document.getElementById(id)) {
      const preconnect1 = document.createElement('link');
      preconnect1.rel = 'preconnect';
      preconnect1.href = 'https://fonts.googleapis.com';
      document.head.appendChild(preconnect1);

      const preconnect2 = document.createElement('link');
      preconnect2.rel = 'preconnect';
      preconnect2.href = 'https://fonts.gstatic.com';
      preconnect2.crossOrigin = 'anonymous';
      document.head.appendChild(preconnect2);

      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Edu+SA+Hand:wght@400..700&display=swap';
      document.head.appendChild(link);
    }
    document.title = `${config.groom} & ${config.bride} — Wedding Invitation`;
  }, [config.groom, config.bride]);

  /* Lock scroll while ribbon curtain is closed */
  useEffect(() => {
    if (!isOpened) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpened]);

  /* Live countdown tick */
  useEffect(() => {
    const targetMs = new Date(config.weddingDateISO).getTime();
    const update = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [config.weddingDateISO]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  const triggerShower = useCallback(() => {
    setBurstId((prev) => prev + 1);
    if (soundEnabled) playSoftChime();
  }, [soundEnabled]);

  const handleOpenRibbon = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);
    setBurstId((prev) => prev + 1);
    if (soundEnabled) playSoftChime();
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 1150);
  };

  const handleReplayRibbon = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsOpened(false);
    setIsOpening(false);
  };

  const handleRSVPSubmit = (e) => {
    e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      showToast('Please enter your name first.');
      return;
    }
    const newEntry = {
      id: Date.now(),
      name: cleanName,
      status: rsvpStatus,
      guests: rsvpStatus === 'attending' ? rsvpGuests : '0',
      message: rsvpMessage.trim() || 'Wishing Shubham & Yogita a lifetime of joy and blossoms!',
    };
    const next = [newEntry, ...wishes].slice(0, 12);
    setWishes(next);
    try {
      localStorage.setItem('shubham_yogita_wishes_v1', JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
    setRsvpName('');
    setRsvpMessage('');
    triggerShower();
    showToast('Thank you! Your blessings have been saved.');
  };

  return (
    <div className="wedding-root relative min-h-[100dvh] overflow-x-clip bg-gradient-to-b from-[#FAF8F1] via-[#F2F7EE] to-[#FAF7EE] text-[#3F563D]">
      {/* Global CSS ensuring Edu SA Hand everywhere + silky smooth animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Edu+SA+Hand:wght@400..700&display=swap');

        html {
          scroll-behavior: smooth;
          background-color: #FAF8F1;
        }
        html, body, .wedding-root, .wedding-root * {
          font-family: 'Edu SA Hand', cursive !important;
        }

        @keyframes gentleSway {
          0%, 100% { transform: rotate(-1.6deg) translateY(0px); }
          50% { transform: rotate(1.6deg) translateY(2px); }
        }
        @keyframes softPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 10px 30px rgba(122, 154, 114, 0.25); }
          50% { transform: scale(1.06); box-shadow: 0 14px 36px rgba(199, 155, 114, 0.38); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(5deg); }
        }
        @keyframes floatBounce {
          0%, 100% { transform: translateY(0px); opacity: 0.72; }
          50% { transform: translateY(6px); opacity: 1; }
        }
        .animate-toran {
          animation: gentleSway 6.5s ease-in-out infinite;
          transform-origin: top center;
        }
        .animate-seal-pulse {
          animation: softPulse 2.8s ease-in-out infinite;
        }
        .animate-float-flower {
          animation: floatSlow 5.5s ease-in-out infinite;
        }
        .animate-scroll-cue {
          animation: floatBounce 2.1s ease-in-out infinite;
        }
        .glass-cream-card {
          background: rgba(255, 253, 247, 0.86);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
        .curtain-ease {
          transition: transform 1.08s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.85s ease;
        }
      `}</style>

      {/* Live Lightweight 3D WebGL Background */}
      <WeddingThreeScene />

      {/* Flower Fountain Overlay Canvas ("Phoolon Ka Fawwara") */}
      <FlowerFountainCanvas burstId={burstId} />

      {/* Tiny Discreet Corner Sound Button (No header bar, no nav tabs!) */}
      {isOpened && (
        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          aria-label={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
          className="fixed bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4E2CD] bg-[#FFFDF7]/90 text-[#4F6D4D] shadow-md backdrop-blur transition hover:scale-105"
        >
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} className="h-5 w-5" />
        </button>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C9DEC0] bg-[#FFFDF8]/95 px-5 py-2.5 text-sm font-medium text-[#3F5B3D] shadow-lg backdrop-blur">
          {toast}
        </div>
      )}

      {/* =========================================================
          SILK RIBBON OPENING OVERLAY (Full-Screen Cream & Sage)
          ========================================================= */}
      {!isOpened && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
          {/* Left Velvet-Paper Pastel Curtain */}
          <div
            className={`curtain-ease absolute inset-y-0 left-0 w-1/2 border-r border-[#DCE8D5]/70 bg-gradient-to-br from-[#FBF9F2] via-[#F2F7EE] to-[#E6F0E1] shadow-2xl ${
              isOpening ? '-translate-x-full' : 'translate-x-0'
            }`}
          >
            <CornerBotanical position="top-left" size="lg" />
            <CornerBotanical position="bottom-left" size="lg" />
          </div>

          {/* Right Velvet-Paper Pastel Curtain */}
          <div
            className={`curtain-ease absolute inset-y-0 right-0 w-1/2 border-l border-[#DCE8D5]/70 bg-gradient-to-bl from-[#FBF9F2] via-[#F2F7EE] to-[#E6F0E1] shadow-2xl ${
              isOpening ? 'translate-x-full' : 'translate-x-0'
            }`}
          >
            <CornerBotanical position="top-right" size="lg" />
            <CornerBotanical position="bottom-right" size="lg" />
          </div>

          {/* Hanging Floral Toran on Cover */}
          <div
            className={`curtain-ease pointer-events-none absolute top-0 left-0 right-0 z-20 ${
              isOpening ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            <FloralToran className="animate-toran" />
          </div>

          {/* Crossed Silk Satin Ribbons */}
          <div
            className={`curtain-ease pointer-events-none absolute inset-x-0 top-1/2 z-10 h-11 sm:h-14 -translate-y-1/2 bg-gradient-to-b from-[#EBD7A7] via-[#F7EBC7] to-[#D9BC7E] shadow-md ${
              isOpening ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-95'
            }`}
          />
          <div
            className={`curtain-ease pointer-events-none absolute inset-y-0 left-1/2 z-10 w-11 sm:w-14 -translate-x-1/2 bg-gradient-to-r from-[#D9BC7E] via-[#F7EBC7] to-[#EBD7A7] shadow-md ${
              isOpening ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-95'
            }`}
          />

          {/* Center Invitation Label + Wax Seal Bow Trigger */}
          <div
            className={`curtain-ease relative z-30 flex flex-col items-center px-6 text-center ${
              isOpening ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            <p className="mb-2 rounded-full border border-[#D8E5D1] bg-[#FFFDF8]/90 px-4 py-1 text-sm text-[#5B7A58] shadow-sm">
              {config.blessingLine}
            </p>
            <h1 className="mb-6 text-4xl font-bold tracking-wide text-[#395338] drop-shadow-sm sm:text-5xl">
              {config.groom} <span className="text-[#C89D54]">&amp;</span> {config.bride}
            </h1>

            <button
              type="button"
              onClick={handleOpenRibbon}
              aria-label="Open wedding invitation ribbon"
              className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
            >
              {/* Sculpted Silk Bow SVG */}
              <svg
                width="160"
                height="96"
                viewBox="0 0 180 108"
                className="pointer-events-none -mb-6 drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                fill="none"
                aria-hidden="true"
              >
                <path d="M90 54 C54 12 10 22 18 52 C24 72 58 68 90 54 Z" fill="#F2DFAC" stroke="#D3B26F" strokeWidth="2.5" />
                <path d="M90 54 C126 12 170 22 162 52 C156 72 122 68 90 54 Z" fill="#F2DFAC" stroke="#D3B26F" strokeWidth="2.5" />
                <path d="M84 58 L54 102 L72 95 L90 66 Z" fill="#E3C88B" stroke="#CAA863" strokeWidth="2" />
                <path d="M96 58 L126 102 L108 95 L90 66 Z" fill="#E3C88B" stroke="#CAA863" strokeWidth="2" />
                <circle cx="90" cy="54" r="16" fill="#C29C58" />
              </svg>

              {/* Interactive Wax Seal Crest */}
              <div className="animate-seal-pulse flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-4 border-[#F9ECC7] bg-gradient-to-br from-[#89AA83] via-[#6D9068] to-[#52734E] text-[#FFFDF7] transition-transform duration-300 group-active:scale-95">
                <div className="flex flex-col items-center">
                  <span className="text-2xl sm:text-3xl font-bold leading-none tracking-wide">
                    {config.monogram}
                  </span>
                  <span className="mt-1 text-[11px] opacity-90">Tap to Open</span>
                </div>
              </div>
            </button>

            <p className="mt-6 text-sm sm:text-base font-medium text-[#5A7557]">
              Tap the ribbon to open &amp; shower flowers
            </p>
          </div>
        </div>
      )}

      {/* =========================================================
          SEAMLESS VERTICAL SCROLL EXPERIENCE (No Header / No Tabs)
          ========================================================= */}
      <main className="relative z-10 w-full">
        {/* ---------- SECTION 1: HERO ---------- */}
        <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-14 text-center">
          <div className="pointer-events-none absolute top-0 left-0 right-0">
            <FloralToran className="animate-toran" />
          </div>
          <CornerBotanical position="bottom-left" size="lg" />
          <CornerBotanical position="bottom-right" size="lg" />

          {/* Floating Pastel Blossoms around Hero */}
          <div className="animate-float-flower pointer-events-none absolute top-36 left-[8%] hidden sm:block">
            <MiniFlowerSVG color="#F4C1C4" center="#F6D884" size={38} />
          </div>
          <div className="animate-float-flower pointer-events-none absolute top-44 right-[9%] hidden sm:block" style={{ animationDelay: '1.3s' }}>
            <MiniFlowerSVG color="#F7DA8C" center="#DF9F42" size={34} />
          </div>
          <div className="animate-float-flower pointer-events-none absolute bottom-32 left-[12%]" style={{ animationDelay: '2.1s' }}>
            <MiniFlowerSVG color="#FFFDF6" center="#E4C165" size={28} />
          </div>
          <div className="animate-float-flower pointer-events-none absolute bottom-28 right-[11%]" style={{ animationDelay: '0.8s' }}>
            <MiniFlowerSVG color="#DFCCEF" center="#F4D584" size={30} />
          </div>

          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4E3CC] bg-[#FFFDF8]/85 px-5 py-1.5 text-sm sm:text-base font-medium text-[#52704F] shadow-sm">
              <MiniFlowerSVG color="#F2B8B5" center="#F5D783" size={18} />
              <span>{config.blessingLine}</span>
              <MiniFlowerSVG color="#F2B8B5" center="#F5D783" size={18} />
            </p>

            <p className="mt-4 text-base sm:text-lg font-medium text-[#647F61]">
              Together with our families, we joyfully invite you to celebrate
            </p>

            <h1 className="mt-5 text-[clamp(3.2rem,11vw,5.6rem)] font-bold leading-[1.12] text-[#355034] drop-shadow-sm">
              {config.groom}
            </h1>

            <div className="my-2 flex items-center justify-center gap-3">
              <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#C9A86A]" />
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DFCE9E] bg-[#FFFDF6]/90 text-2xl font-bold text-[#C2984B] shadow-sm">
                &amp;
              </span>
              <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#C9A86A]" />
            </div>

            <h2 className="text-[clamp(3.2rem,11vw,5.6rem)] font-bold leading-[1.12] text-[#355034] drop-shadow-sm">
              {config.bride}
            </h2>

            <p className="mt-4 text-base sm:text-xl font-medium text-[#5C7A58]">
              {config.tagline}
            </p>

            <div className="mx-auto mt-7 inline-flex flex-col sm:flex-row items-center gap-2.5 sm:gap-5 rounded-3xl border border-[#D4E3CC] glass-cream-card px-6 py-4 text-[#435E41] shadow-sm">
              <span className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold">
                <Icon name="calendar" className="h-5 w-5 text-[#6E936A]" />
                {config.displayDate}
              </span>
              <span className="hidden sm:block h-4 w-[1px] bg-[#C9DAC2]" />
              <span className="inline-flex items-center gap-2 text-base sm:text-lg font-medium">
                <Icon name="pin" className="h-5 w-5 text-[#C2984B]" />
                {config.city}
              </span>
            </div>

            <div className="mt-10 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={triggerShower}
                className="inline-flex items-center gap-2 rounded-full border border-[#D9C48C] bg-gradient-to-r from-[#FFFDF7] to-[#F7F1DC] px-5 py-2 text-sm font-semibold text-[#6F5D2B] shadow-sm transition hover:scale-105 cursor-pointer"
              >
                <Icon name="sparkle" className="h-4 w-4 text-[#C69942]" />
                Shower More Flowers
              </button>

              <div className="animate-scroll-cue mt-4 flex flex-col items-center text-xs font-medium text-[#6C8868]">
                <span>Scroll gently to explore</span>
                <Icon name="down" className="h-5 w-5" />
              </div>
            </div>
          </div>
        </section>

        <FloralDivider />

        {/* ---------- SECTION 2: LOVE NOTE & LIVE COUNTDOWN ---------- */}
        <section className="relative mx-auto max-w-3xl px-5 py-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-[#D6E5CE] glass-cream-card px-6 py-10 sm:px-12 sm:py-12 text-center shadow-sm">
              <CornerBotanical position="top-left" size="sm" />
              <CornerBotanical position="top-right" size="sm" />
              <CornerBotanical position="bottom-left" size="sm" />
              <CornerBotanical position="bottom-right" size="sm" />

              <p className="relative z-10 mx-auto max-w-xl text-lg sm:text-xl leading-relaxed text-[#455F43]">
                “{config.coupleNote}”
              </p>

              <div className="relative z-10 mt-8">
                <p className="mb-4 text-base font-semibold text-[#5E7C5A]">
                  Counting Down to the Celebration
                </p>
                <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
                  {[
                    { label: 'Days', value: countdown.days },
                    { label: 'Hours', value: countdown.hours },
                    { label: 'Minutes', value: countdown.mins },
                    { label: 'Seconds', value: countdown.secs },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-[#DCE8D4] bg-gradient-to-b from-[#FFFFFF] to-[#F1F7ED] px-2 py-3.5 sm:py-4 shadow-sm"
                    >
                      <div className="text-2xl sm:text-4xl font-bold leading-none text-[#3C583B]">
                        {String(item.value).padStart(2, '0')}
                      </div>
                      <div className="mt-1.5 text-xs sm:text-sm font-medium text-[#6C8668]">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <FloralDivider />

        {/* ---------- SECTION 3: COUPLE MEMORIES GALLERY ---------- */}
        <section className="relative mx-auto max-w-5xl px-5 py-6">
          <Reveal className="text-center mb-8">
            <p className="text-sm sm:text-base font-semibold text-[#6E8E6A]">
              Blossoming Moments
            </p>
            <h2 className="mt-1 text-3xl sm:text-5xl font-bold text-[#385236]">
              {config.groom} &amp; {config.bride}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#667F63]">
              A few favourite snapshots before we begin our next chapter
            </p>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {config.couplePhotos.map((photo, idx) => (
              <Reveal key={photo.id} delay={idx * 70}>
                <PhotoFrame photo={photo} onSelect={setActivePhoto} />
              </Reveal>
            ))}
          </div>
        </section>

        <FloralDivider />

        {/* ---------- SECTION 4: ALL 6 CEREMONIES (Pure Smooth Scroll!) ---------- */}
        <section className="relative mx-auto max-w-4xl px-5 py-6">
          <Reveal className="text-center mb-10">
            <p className="text-sm sm:text-base font-semibold text-[#6E8E6A]">
              With Joy &amp; Blessings
            </p>
            <h2 className="mt-1 text-3xl sm:text-5xl font-bold text-[#385236]">
              Wedding Celebrations
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#657E62]">
              Every gathering painted in warmth, flowers, and togetherness
            </p>
          </Reveal>

          <div className="flex flex-col gap-7 sm:gap-8">
            {config.events.map((ev, index) => (
              <Reveal key={ev.id} delay={index * 45}>
                <article
                  style={{
                    background: ev.tintBg,
                    borderColor: ev.border,
                  }}
                  className="relative overflow-hidden rounded-[2rem] border p-6 sm:p-9 shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CornerBotanical position="top-right" size="sm" />
                  <CornerBotanical position="bottom-left" size="sm" />

                  <div className="relative z-10 flex flex-col items-center text-center">
                    <CeremonyFlowerBadge type={ev.flower} />

                    <h3
                      style={{ color: ev.accent }}
                      className="mt-3 text-4xl sm:text-5xl font-bold leading-tight"
                    >
                      {ev.title}
                    </h3>

                    <p className="mt-1 text-base sm:text-lg font-medium text-[#5C7359]">
                      {ev.subtitle}
                    </p>

                    <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#4C614A]">
                      {ev.description}
                    </p>

                    {/* Clean Details Row */}
                    <div className="mt-6 grid w-full max-w-xl grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/80 bg-white/65 px-3 py-3 shadow-sm">
                        <Icon name="calendar" className="h-4 w-4 text-[#6A8866] mb-1" />
                        <span className="text-sm font-semibold text-[#3C533B]">{ev.date}</span>
                        <span className="text-xs text-[#6B8069]">{ev.day}</span>
                      </div>

                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/80 bg-white/65 px-3 py-3 shadow-sm">
                        <Icon name="clock" className="h-4 w-4 text-[#C2984B] mb-1" />
                        <span className="text-sm font-semibold text-[#3C533B]">{ev.time}</span>
                        <span className="text-xs text-[#6B8069]">Dress: {ev.dressCode}</span>
                      </div>

                      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/80 bg-white/65 px-3 py-3 shadow-sm">
                        <Icon name="pin" className="h-4 w-4 text-[#B97268] mb-1" />
                        <span className="text-sm font-semibold text-[#3C533B]">{ev.venue}</span>
                        <span className="text-xs text-[#6B8069]">{ev.address}</span>
                      </div>
                    </div>

                    {/* Action Pills */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          downloadICS(ev, config.groom, config.bride);
                          showToast(`${ev.title} saved to your calendar!`);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E3CC] bg-[#FFFDF8]/90 px-4 py-2 text-sm font-semibold text-[#476445] shadow-sm transition hover:bg-[#EAF3E5] cursor-pointer"
                      >
                        <Icon name="download" className="h-4 w-4" />
                        Add to Calendar
                      </button>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${ev.venue}, ${ev.address}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D2AA] bg-[#FFFBF0]/90 px-4 py-2 text-sm font-semibold text-[#7A612B] shadow-sm transition hover:bg-[#F9F0D3]"
                      >
                        <Icon name="pin" className="h-4 w-4" />
                        View Map
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <FloralDivider />

        {/* ---------- SECTION 5: RSVP & BLESSINGS ---------- */}
        <section className="relative mx-auto max-w-2xl px-5 py-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-[#D4E3CC] glass-cream-card p-6 sm:p-10 shadow-sm">
              <CornerBotanical position="top-left" size="sm" />
              <CornerBotanical position="top-right" size="sm" />

              <div className="relative z-10 text-center">
                <MiniFlowerSVG color="#F2BCC0" center="#F5D57D" size={34} style={{ margin: '0 auto' }} />
                <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#385236]">
                  RSVP &amp; Warm Wishes
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-[#637C60]">
                  Please confirm your presence and leave a blessing for {config.groom} &amp; {config.bride}
                </p>
              </div>

              <form onSubmit={handleRSVPSubmit} className="relative z-10 mt-7 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#476145]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g., Rohit Sharma & Family"
                    className="w-full rounded-2xl border border-[#D5E4CE] bg-[#FFFFFF]/90 px-4 py-3 text-base text-[#395138] placeholder-[#94A791] focus:border-[#8BAE85] focus:outline-none focus:ring-2 focus:ring-[#D7E7D0]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#476145]">
                      Will you join us?
                    </label>
                    <select
                      value={rsvpStatus}
                      onChange={(e) => setRsvpStatus(e.target.value)}
                      className="w-full rounded-2xl border border-[#D5E4CE] bg-[#FFFFFF]/90 px-4 py-3 text-base text-[#395138] focus:border-[#8BAE85] focus:outline-none focus:ring-2 focus:ring-[#D7E7D0]"
                    >
                      <option value="attending">Joyfully Attending</option>
                      <option value="blessings">Sending Warm Blessings</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#476145]">
                      Number of Guests
                    </label>
                    <select
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(e.target.value)}
                      disabled={rsvpStatus !== 'attending'}
                      className="w-full rounded-2xl border border-[#D5E4CE] bg-[#FFFFFF]/90 px-4 py-3 text-base text-[#395138] disabled:opacity-50 focus:border-[#8BAE85] focus:outline-none focus:ring-2 focus:ring-[#D7E7D0]"
                    >
                      {['1', '2', '3', '4', '5+'].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === '1' ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#476145]">
                    Blessings / Message
                  </label>
                  <textarea
                    rows="3"
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    placeholder="Write a loving blessing for Shubham & Yogita..."
                    className="w-full resize-none rounded-2xl border border-[#D5E4CE] bg-[#FFFFFF]/90 px-4 py-3 text-base text-[#395138] placeholder-[#94A791] focus:border-[#8BAE85] focus:outline-none focus:ring-2 focus:ring-[#D7E7D0]"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7AA074] via-[#688E63] to-[#567B52] px-6 py-3.5 text-base font-bold text-[#FFFDF7] shadow-md transition hover:brightness-105 active:scale-[0.99] cursor-pointer"
                >
                  <Icon name="check" className="h-5 w-5" />
                  Send Wishes &amp; Confirm RSVP
                </button>
              </form>

              {wishes.length > 0 && (
                <div className="relative z-10 mt-8 border-t border-[#DFEBDA] pt-6">
                  <p className="mb-3 text-center text-sm font-semibold text-[#5A7857]">
                    Recent Blessings
                  </p>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {wishes.map((w) => (
                      <div
                        key={w.id}
                        className="rounded-2xl border border-[#E2ECE0] bg-[#FFFFFF]/80 px-4 py-3 text-sm text-[#435C41]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#375135]">{w.name}</span>
                          <span className="rounded-full bg-[#EBF4E7] px-2.5 py-0.5 text-xs font-medium text-[#4F704D]">
                            {w.status === 'attending' ? `Attending (${w.guests})` : 'Blessings'}
                          </span>
                        </div>
                        <p className="mt-1 text-[#5A7058]">{w.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        {/* ---------- SECTION 6: FLORAL FOOTER ---------- */}
        <footer className="relative mt-12 overflow-hidden pt-10 pb-20 text-center">
          <div className="pointer-events-none mx-auto mb-5 flex items-center justify-center gap-3">
            <MiniFlowerSVG color="#F7DA8C" center="#DFAA49" size={26} />
            <MiniFlowerSVG color="#F3C0C3" center="#F5D783" size={38} />
            <MiniFlowerSVG color="#FFFDF6" center="#DFB856" size={26} />
            <MiniFlowerSVG color="#DCCAEF" center="#F4D584" size={32} />
            <MiniFlowerSVG color="#C6DEC0" center="#E9C86C" size={26} />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#375236]">
            {config.groom} &amp; {config.bride}
          </h2>
          <p className="mt-2 inline-flex items-center gap-1.5 text-base text-[#5E785B]">
            Made with love &amp; blossoms
            <Icon name="heart" className="h-4 w-4 text-[#DF9499]" />
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 px-4">
            <button
              type="button"
              onClick={triggerShower}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E3CC] bg-[#FFFDF8]/90 px-5 py-2 text-sm font-semibold text-[#4B6948] shadow-sm transition hover:bg-[#EAF3E5] cursor-pointer"
            >
              <Icon name="sparkle" className="h-4 w-4 text-[#C69B46]" />
              Flower Shower
            </button>
            <button
              type="button"
              onClick={handleReplayRibbon}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D2AA] bg-[#FFFBF0]/90 px-5 py-2 text-sm font-semibold text-[#7A612B] shadow-sm transition hover:bg-[#F9F0D3] cursor-pointer"
            >
              Replay Ribbon Opening
            </button>
          </div>

          <div className="pointer-events-none mt-8 opacity-90 rotate-180">
            <FloralToran />
          </div>
        </footer>
      </main>

      {/* Lightbox Modal when a real couple photo is clicked */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#233222]/55 p-4 backdrop-blur-sm"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative max-w-lg w-full rounded-3xl border border-[#DCE8D5] bg-[#FFFDF8] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photo"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8]/90 text-[#3F593D] shadow"
            >
              <Icon name="close" className="h-5 w-5" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.caption}
              className="max-h-[75vh] w-full rounded-2xl object-cover"
            />
            <p className="py-3 text-center text-base font-medium text-[#425B40]">
              {activePhoto.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}