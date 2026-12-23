import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import * as THREE from 'three';

/* ============================================================================
   EDITABLE WEDDING CONFIGURATION
   Update dates, venues, Google Maps links, or photo URLs right here in 10 sec!
   ============================================================================ */
const DEFAULT_WEDDING_CONFIG = {
  groom: 'Shubham',
  bride: 'Yogita',
  monogram: 'S & Y',
  tagline: 'Two souls, one timeless journey of love & laughter',
  blessingLine: '|| Shree Ganeshaya Namah ||',
  dateDisplay: '14 February 2027',
  weddingIsoDate: '2027-02-14T19:00:00+05:30',
  city: 'Bhopal, Madhya Pradesh',
  mainVenue: 'The Courtyard Heritage Gardens',
  groomFamily: 'With warm blessings from the family of Shri & Smt. Sharma',
  brideFamily: 'Together with the loving family of Shri & Smt. Verma',
  // Drop real image URLs (e.g. '/photos/couple1.jpg' or https://...) here anytime.
  // When empty string, graceful botanical SVG artwork is displayed with zero errors.
  couplePhotos: {
    heroPortrait: '',
    moments: [
      { url: '', caption: 'The First Smile', subtitle: 'Where forever quietly began' },
      { url: '', caption: 'Promise of Togetherness', subtitle: 'Hand in hand through every season' },
      { url: '', caption: 'Shubham & Yogita', subtitle: 'Counting down to our big day' },
    ],
  },
};

const CEREMONIES = [
  {
    id: 'matapujan',
    title: 'Mata Pujan',
    fontClass: 'font-pinyon',
    date: '12 February 2027',
    time: '09:30 AM',
    venue: 'Sacred Family Courtyard',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Traditional Cream & Gold',
    note: 'Seeking divine grace, auspicious blessings, and the warmth of our elders as our sacred celebrations begin.',
    bgTint: 'bg-[#FCF8EE]',
    accentHex: '#C5A059',
    badgeBg: 'bg-[#F3E9D2]',
    badgeText: 'text-[#6A5222]',
    motif: 'diya',
  },
  {
    id: 'haldi',
    title: 'Haldi',
    fontClass: 'font-great-vibes',
    date: '12 February 2027',
    time: '12:00 PM',
    venue: 'Sunlit Marigold Lawn',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Sunshine Yellow & Ivory',
    note: 'A radiant morning filled with golden turmeric, joyful laughter, marigold showers, and sunlit memories.',
    bgTint: 'bg-[#FEF9E7]',
    accentHex: '#D8A328',
    badgeBg: 'bg-[#FAEDC3]',
    badgeText: 'text-[#7A5908]',
    motif: 'marigold',
  },
  {
    id: 'mehndi',
    title: 'Mehndi',
    fontClass: 'font-alex-brush',
    date: '13 February 2027',
    time: '03:30 PM',
    venue: 'Botanical Sage Veranda',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Pastel Green & Floral',
    note: 'Delicate henna swirls, fresh jasmine breezes, soulful folk melodies, and sweet afternoon conversations.',
    bgTint: 'bg-[#F1F7F0]',
    accentHex: '#6F9270',
    badgeBg: 'bg-[#DCE8D8]',
    badgeText: 'text-[#2E4C32]',
    motif: 'leaf',
  },
  {
    id: 'sangeet',
    title: 'Sangeet',
    fontClass: 'font-great-vibes',
    date: '13 February 2027',
    time: '07:30 PM',
    venue: 'Champagne Glass Pavilion',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Champagne, Sage & Glam',
    note: 'An enchanting evening of music, choreographed love stories, twinkling lights, and endless dancing.',
    bgTint: 'bg-[#F5F2F9]',
    accentHex: '#9C82B8',
    badgeBg: 'bg-[#EAE2F3]',
    badgeText: 'text-[#4F3B68]',
    motif: 'star',
  },
  {
    id: 'baraat',
    title: 'Baraat',
    fontClass: 'font-pinyon',
    date: '14 February 2027',
    time: '05:00 PM',
    venue: 'Heritage Rose Avenue',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Royal Pastel & Safa',
    note: 'Vibrant dhol rhythms, rose-petal swirls, and joyous celebration as Shubham arrives to wed Yogita.',
    bgTint: 'bg-[#FCF2F0]',
    accentHex: '#C98A82',
    badgeBg: 'bg-[#F6DFDB]',
    badgeText: 'text-[#733D37]',
    motif: 'lotus',
  },
  {
    id: 'reception',
    title: 'Reception',
    fontClass: 'font-alex-brush',
    date: '14 February 2027',
    time: '08:00 PM',
    venue: 'The Courtyard Grand Lawn',
    mapUrl: 'https://maps.google.com/?q=Bhopal+Madhya+Pradesh',
    attire: 'Evening Elegance',
    note: 'Toast under the stars with gourmet feasts, heartfelt wishes, and timeless elegance celebrating the newlyweds.',
    bgTint: 'bg-[#F4F7F3]',
    accentHex: '#C5A059',
    badgeBg: 'bg-[#E2EAD9]',
    badgeText: 'text-[#2D4530]',
    motif: 'arch',
  },
];

/* ============================================================================
   HELPER: Generate & Download Real .ics Calendar Invite
   ============================================================================ */
function downloadWeddingICS(config) {
  const start = new Date(config.weddingIsoDate);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const fmt = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubham and Yogita Wedding//EN',
    'BEGIN:VEVENT',
    `SUMMARY:Wedding of ${config.groom} & ${config.bride}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `LOCATION:${config.mainVenue}, ${config.city}`,
    `DESCRIPTION:${config.tagline}. We joyfully invite you to celebrate with us!`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${config.groom}-${config.bride}-Wedding.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ============================================================================
   TINY INLINE SVG ICONS (Zero external icon library dependency!)
   ============================================================================ */
const Icons = {
  Calendar: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  Clock: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  MapPin: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  ),
  Sparkle: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2c.7 5.2 4.8 9.3 10 10-5.2.7-9.3 4.8-10 10-.7-5.2-4.8-9.3-10-10 5.2-.7 9.3-4.8 10-10Z" />
    </svg>
  ),
  ChevronDown: ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  MusicOn: ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  ),
  MusicOff: ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
      <path d="M3 3l18 18" />
    </svg>
  ),
  Heart: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.4 3 4.8 6.8 4.8c2 0 3.7 1.1 5.2 2.8 1.5-1.7 3.2-2.8 5.2-2.8 3.8 0 5.9 3.6 4.4 7C19.5 16.3 12 21 12 21Z" />
    </svg>
  ),
  Check: ({ className = 'w-5 h-5' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  Share: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  ),
  Replay: ({ className = 'w-4 h-4' }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  ),
};

/* ============================================================================
   REUSABLE BOTANICAL INLINE SVG ARTWORK
   (Zero downloads, razor-sharp on retina mobile screens!)
   ============================================================================ */
const FloralCornerSVG = memo(({ className = '', flipX = false, flipY = false }) => (
  <svg
    viewBox="0 0 180 180"
    className={`pointer-events-none select-none ${className}`}
    style={{ transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` }}
    aria-hidden="true"
  >
    {/* Soft sage eucalyptus vines */}
    <path
      d="M8,10 Q60,25 100,65 Q130,95 162,102"
      fill="none"
      stroke="#8FA98E"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M10,20 Q30,75 72,118 Q98,142 120,168"
      fill="none"
      stroke="#9EB69C"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Pastel sage leaves */}
    <ellipse cx="48" cy="24" rx="16" ry="7" transform="rotate(-22 48 24)" fill="#DCE8D8" stroke="#9AB598" strokeWidth="0.8" />
    <ellipse cx="78" cy="40" rx="15" ry="6.5" transform="rotate(28 78 40)" fill="#C9DEC4" stroke="#8CA88B" strokeWidth="0.8" />
    <ellipse cx="114" cy="78" rx="14" ry="6" transform="rotate(-18 114 78)" fill="#DCE8D8" stroke="#9AB598" strokeWidth="0.8" />
    <ellipse cx="144" cy="96" rx="13" ry="5.5" transform="rotate(14 144 96)" fill="#B7CEB2" opacity="0.85" />
    <ellipse cx="26" cy="56" rx="15" ry="6.5" transform="rotate(64 26 56)" fill="#C9DEC4" stroke="#8CA88B" strokeWidth="0.8" />
    <ellipse cx="46" cy="90" rx="14" ry="6" transform="rotate(18 46 90)" fill="#DCE8D8" stroke="#9AB598" strokeWidth="0.8" />
    <ellipse cx="78" cy="126" rx="13" ry="5.5" transform="rotate(52 78 126)" fill="#B7CEB2" opacity="0.8" />
    {/* Soft blush rose blossom */}
    <g transform="translate(36,36)">
      <circle cx="0" cy="-10" r="10" fill="#F6DFE0" />
      <circle cx="9" cy="-3" r="10" fill="#F3D4D6" />
      <circle cx="6" cy="8" r="10" fill="#F8E7E8" />
      <circle cx="-6" cy="8" r="10" fill="#F4D7D8" />
      <circle cx="-9" cy="-3" r="10" fill="#F6DFE0" />
      <circle cx="0" cy="0" r="6" fill="#E8B4B8" />
      <circle cx="0" cy="0" r="2.6" fill="#DFC48A" />
    </g>
    {/* Creamy jasmine / mogra blossom */}
    <g transform="translate(88,68)">
      <circle cx="0" cy="-7" r="6.5" fill="#FFFDF8" stroke="#EADFC8" strokeWidth="0.6" />
      <circle cx="6.5" cy="-2" r="6.5" fill="#FFFBF0" stroke="#EADFC8" strokeWidth="0.6" />
      <circle cx="4" cy="5.5" r="6.5" fill="#FFFDF8" stroke="#EADFC8" strokeWidth="0.6" />
      <circle cx="-4" cy="5.5" r="6.5" fill="#FFFBF0" stroke="#EADFC8" strokeWidth="0.6" />
      <circle cx="-6.5" cy="-2" r="6.5" fill="#FFFDF8" stroke="#EADFC8" strokeWidth="0.6" />
      <circle cx="0" cy="0" r="3" fill="#DFC48A" />
    </g>
    {/* Soft marigold bud */}
    <g transform="translate(56,106)">
      <circle cx="0" cy="0" r="8" fill="#F7D98A" />
      <circle cx="-2" cy="-2" r="5" fill="#FBE8B2" />
      <circle cx="1" cy="1" r="2.5" fill="#D9A338" />
    </g>
    {/* Delicate gold berries */}
    <circle cx="128" cy="84" r="2.6" fill="#C5A059" opacity="0.85" />
    <circle cx="102" cy="144" r="2.4" fill="#C5A059" opacity="0.8" />
    <circle cx="20" cy="96" r="2.2" fill="#DFC48A" />
  </svg>
));

const HangingToranSVG = memo(() => (
  <svg
    viewBox="0 0 1200 120"
    preserveAspectRatio="xMidYMin slice"
    className="w-full h-20 sm:h-28 md:h-32 pointer-events-none select-none"
    aria-hidden="true"
  >
    {/* Delicate scalloped sage vine */}
    <path
      d="M0,12 Q150,74 300,12 Q450,74 600,12 Q750,74 900,12 Q1050,74 1200,12"
      fill="none"
      stroke="#8FA98E"
      strokeWidth="2.2"
    />
    <path
      d="M0,18 Q150,86 300,18 Q450,86 600,18 Q750,86 900,18 Q1050,86 1200,18"
      fill="none"
      stroke="#DFC48A"
      strokeWidth="1.2"
      strokeDasharray="4 6"
    />
    {/* Hanging blossoms along the garland */}
    {[75, 150, 225, 375, 450, 525, 675, 750, 825, 975, 1050, 1125].map((x, idx) => {
      const y = idx % 3 === 1 ? 56 : 42;
      const isMarigold = idx % 2 === 0;
      return (
        <g key={x} transform={`translate(${x}, ${y})`}>
          <line x1="0" y1="-26" x2="0" y2="0" stroke="#9EB69C" strokeWidth="1" />
          <ellipse cx="-10" cy="-10" rx="9" ry="4" transform="rotate(-35 -10 -10)" fill="#C9DEC4" />
          <ellipse cx="10" cy="-10" rx="9" ry="4" transform="rotate(35 10 -10)" fill="#DCE8D8" />
          <circle cx="0" cy="0" r={idx % 3 === 1 ? 11 : 8.5} fill={isMarigold ? '#F7D78C' : '#F6DFE0'} />
          <circle cx="0" cy="0" r={idx % 3 === 1 ? 6 : 4.5} fill={isMarigold ? '#FBE9BD' : '#FFFDF8'} />
          <circle cx="0" cy="0" r="2.2" fill="#C5A059" />
          {idx % 3 === 1 && (
            <g transform="translate(0, 18)">
              <circle cx="0" cy="0" r="4" fill="#FFFDF8" stroke="#E8DEC8" strokeWidth="0.6" />
              <circle cx="0" cy="9" r="3" fill="#DFC48A" />
            </g>
          )}
        </g>
      );
    })}
    {/* Center anchor blossoms */}
    {[300, 600, 900].map((x) => (
      <g key={x} transform={`translate(${x}, 16)`}>
        <ellipse cx="-16" cy="4" rx="12" ry="5" transform="rotate(-20 -16 4)" fill="#B7CEB2" />
        <ellipse cx="16" cy="4" rx="12" ry="5" transform="rotate(20 16 4)" fill="#B7CEB2" />
        <circle cx="0" cy="4" r="10" fill="#FFFDF8" stroke="#EADFC8" strokeWidth="0.8" />
        <circle cx="0" cy="4" r="4.5" fill="#DFC48A" />
      </g>
    ))}
  </svg>
));

const FloralDividerSVG = memo(() => (
  <div className="flex items-center justify-center gap-3 py-6 select-none" aria-hidden="true">
    <span className="h-px w-14 sm:w-28 bg-gradient-to-r from-transparent to-[#C5A059]/60" />
    <svg viewBox="0 0 84 36" className="w-20 h-9">
      <ellipse cx="22" cy="18" rx="12" ry="4.8" transform="rotate(-18 22 18)" fill="#DCE8D8" stroke="#8FA98E" strokeWidth="0.7" />
      <ellipse cx="62" cy="18" rx="12" ry="4.8" transform="rotate(18 62 18)" fill="#DCE8D8" stroke="#8FA98E" strokeWidth="0.7" />
      <path d="M42,6 C47,12 49,22 42,29 C35,22 37,12 42,6 Z" fill="#F6DFE0" stroke="#C98A82" strokeWidth="0.7" />
      <path d="M42,10 C50,11 54,19 42,28 C30,19 34,11 42,10 Z" fill="#FFFBF2" fillOpacity="0.85" stroke="#C5A059" strokeWidth="0.7" />
      <circle cx="42" cy="20" r="2.2" fill="#C5A059" />
    </svg>
    <span className="h-px w-14 sm:w-28 bg-gradient-to-l from-transparent to-[#C5A059]/60" />
  </div>
));

const CeremonyMotifSVG = memo(({ type, color }) => {
  switch (type) {
    case 'diya':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none">
          <path d="M32 10c4 7 6 12 6 16a6 6 0 1 1-12 0c0-4 2-9 6-16Z" fill="#F5D27A" stroke={color} strokeWidth="1.2" />
          <path d="M12 36h40c-2 10-10 16-20 16s-18-6-20-16Z" fill="#EFE1C2" stroke={color} strokeWidth="1.4" />
          <path d="M22 44c3 2 7 3 10 3s7-1 10-3" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'marigold':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx="32" cy="18" rx="7" ry="12" transform={`rotate(${a} 32 32)`} fill="#F7D98A" stroke="#DFB453" strokeWidth="0.8" />
          ))}
          <circle cx="32" cy="32" r="9" fill="#EBB949" />
          <circle cx="32" cy="32" r="4" fill="#FFF7DC" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none">
          <path d="M16 50C18 28 32 14 50 12c-2 18-16 32-34 38Z" fill="#DCE8D8" stroke={color} strokeWidth="1.4" />
          <path d="M16 50L44 20" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M26 39l8 2M33 32l7 1.5M26 39l-2-8" stroke={color} strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none">
          <path d="M32 8l5 16 16 5-16 5-5 16-5-16-16-5 16-5 5-16Z" fill="#EAE2F3" stroke={color} strokeWidth="1.3" />
          <circle cx="32" cy="29" r="3.5" fill="#DFC48A" />
        </svg>
      );
    case 'lotus':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none">
          <path d="M32 14c7 8 10 18 0 28-10-10-7-20 0-28Z" fill="#F6DFE0" stroke={color} strokeWidth="1.2" />
          <path d="M32 42c-12-2-18-10-18-18 8 2 14 8 18 18Z" fill="#F8EBEB" stroke={color} strokeWidth="1.1" />
          <path d="M32 42c12-2 18-10 18-18-8 2-14 8-18 18Z" fill="#F8EBEB" stroke={color} strokeWidth="1.1" />
          <path d="M14 46h36" stroke="#C5A059" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11" fill="none">
          <path d="M14 52V28C14 17 22 10 32 10s18 7 18 18v24" stroke={color} strokeWidth="1.4" fill="#F8FBF6" />
          <circle cx="32" cy="28" r="5" fill="#F6DFE0" stroke={color} strokeWidth="1" />
          <path d="M10 52h44" stroke="#C5A059" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
});

/* ============================================================================
   HIGH-FPS 2D CANVAS FLOWER FOUNTAIN (PHOOLON KA FAWWARA)
   Draws realistic marigold blossoms, blush roses, mogra jasmine, lotus petals,
   sage eucalyptus leaves & gold sparkles. Stops rAF automatically once cleared!
   ============================================================================ */
const FlowerFountainCanvas = memo(({ burstSignal }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burstSignal) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const isMobile = w < 640;
    const count = burstSignal.intensity === 'mini' ? (isMobile ? 75 : 110) : (isMobile ? 165 : 225);

    const types = ['marigold', 'rose', 'jasmine', 'lotus', 'leaf', 'petal', 'gold'];
    const particles = [];

    for (let i = 0; i < count; i++) {
      const originX =
        burstSignal.intensity === 'mini'
          ? w * 0.5 + (Math.random() - 0.5) * w * 0.35
          : w * 0.5 + (Math.random() - 0.5) * Math.min(180, w * 0.25);
      const originY = burstSignal.intensity === 'mini' ? h * 0.72 : h * 0.58;

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = (isMobile ? 11 : 13.5) + Math.random() * 14;
      const kind = types[Math.floor(Math.random() * types.length)];

      particles.push({
        kind,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed * (0.75 + Math.random() * 0.6),
        vy: Math.sin(angle) * speed - Math.random() * 3.5,
        gravity: 0.21 + Math.random() * 0.14,
        drag: 0.991,
        size:
          kind === 'gold'
            ? 2.2 + Math.random() * 2.5
            : kind === 'petal' || kind === 'leaf'
            ? 7 + Math.random() * 6
            : 8 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.5 + Math.random() * 1.4,
        opacity: 1,
        fadeRate: 0.002 + Math.random() * 0.0025,
        delay: Math.floor(Math.random() * (burstSignal.intensity === 'mini' ? 12 : 26)),
        color:
          kind === 'rose'
            ? ['#F4BFC3', '#EFA6AD', '#F7D2D5'][i % 3]
            : kind === 'marigold'
            ? ['#F6C244', '#F8D470', '#F0A830'][i % 3]
            : kind === 'lotus'
            ? ['#F5C6CE', '#F8DCE0', '#EFAEB9'][i % 3]
            : kind === 'leaf'
            ? ['#A9C5A4', '#BBD4B6', '#8FAF8B'][i % 3]
            : '#FFFDF7',
      });
    }

    const drawParticle = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.opacity);

      if (p.kind === 'gold') {
        ctx.fillStyle = '#D9B664';
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'leaf') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'petal' || p.kind === 'lotus') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.85, -p.size * 0.1, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.85, -p.size * 0.1, 0, -p.size);
        ctx.fill();
      } else if (p.kind === 'jasmine') {
        ctx.fillStyle = '#FFFDF6';
        for (let k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -p.size * 0.55, p.size * 0.34, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#DFC48A';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'marigold') {
        ctx.fillStyle = p.color;
        for (let k = 0; k < 6; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.arc(0, -p.size * 0.45, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFF0BE';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Rose blossom
        ctx.fillStyle = p.color;
        for (let k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.arc(0, -p.size * 0.38, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#E59BA4';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    let rafId;
    let frame = 0;

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      let activeCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (frame < p.delay) {
          activeCount += 1;
          continue;
        }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx + Math.sin(frame * 0.045 + p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.vy > 0 && p.y > h * 0.7) {
          p.opacity -= p.fadeRate * 2.5;
        } else {
          p.opacity -= p.fadeRate * 0.4;
        }

        if (p.opacity > 0.02 && p.y < h + 40) {
          drawParticle(p);
          activeCount += 1;
        }
      }

      if (activeCount > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      ctx.clearRect(0, 0, w, h);
    };
  }, [burstSignal]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
});

/* ============================================================================
   ULTRA-LIGHTWEIGHT 3D THREE.JS BACKGROUND SCENE
   Interlocking champagne-gold wedding rings + minimalist lotus halo +
   InstancedMesh translucent floating petals. Pauses when tab is hidden!
   ============================================================================ */
const BotanicalThreeBackground = memo(() => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let scene;
    let camera;
    let rafId;
    let cleanup = () => {};

    try {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobile = width < 768;

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
      camera.position.set(0, 0, isMobile ? 11 : 8.5);

      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
      renderer.setSize(width, height);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Gentle warm daylight lighting
      const ambient = new THREE.AmbientLight('#fffdf6', 1.35);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight('#f8e6be', 1.15);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const softRim = new THREE.DirectionalLight('#d7e7d3', 0.85);
      softRim.position.set(-5, -3, 3);
      scene.add(softRim);

      // Hero center rings & delicate lotus halo
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      const goldMat = new THREE.MeshStandardMaterial({
        color: '#d4b46c',
        metalness: 0.72,
        roughness: 0.28,
        transparent: true,
        opacity: 0.42,
      });

      const sageMat = new THREE.MeshStandardMaterial({
        color: '#a8c3a3',
        metalness: 0.15,
        roughness: 0.65,
        transparent: true,
        opacity: 0.28,
      });

      const ringGeo = new THREE.TorusGeometry(1.45, 0.045, 12, 56);
      const ring1 = new THREE.Mesh(ringGeo, goldMat);
      ring1.position.x = -0.58;
      ring1.rotation.set(0.32, 0.4, 0.18);
      heroGroup.add(ring1);

      const ring2 = new THREE.Mesh(ringGeo, goldMat);
      ring2.position.x = 0.58;
      ring2.rotation.set(-0.32, -0.4, -0.18);
      heroGroup.add(ring2);

      const haloGeo = new THREE.TorusGeometry(2.85, 0.015, 8, 64);
      const halo = new THREE.Mesh(haloGeo, sageMat);
      heroGroup.add(halo);

      // Lightweight lotus diamond petals around halo
      const lotusGeo = new THREE.OctahedronGeometry(0.18, 0);
      lotusGeo.scale(0.55, 1.5, 0.14);
      const lotusCount = 10;
      const lotusGroup = new THREE.Group();
      for (let i = 0; i < lotusCount; i++) {
        const a = (i / lotusCount) * Math.PI * 2;
        const m = new THREE.Mesh(lotusGeo, i % 2 === 0 ? goldMat : sageMat);
        m.position.set(Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0);
        m.rotation.z = a - Math.PI / 2;
        lotusGroup.add(m);
      }
      heroGroup.add(lotusGroup);

      // Instanced floating soft petals (single draw call!)
      const petalCount = isMobile ? 28 : 48;
      const petalGeo = new THREE.CircleGeometry(0.11, 5);
      const petalMat = new THREE.MeshBasicMaterial({
        color: '#f2d0d3',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const petalsMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
      scene.add(petalsMesh);

      const petalData = [];
      const dummy = new THREE.Object3D();
      for (let i = 0; i < petalCount; i++) {
        petalData.push({
          x: (Math.random() - 0.5) * 14,
          y: (Math.random() - 0.5) * 14,
          z: (Math.random() - 0.5) * 6 - 1,
          speed: 0.18 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          scale: 0.65 + Math.random() * 0.9,
        });
      }

      let isHidden = document.hidden;
      const onVisibility = () => {
        isHidden = document.hidden;
      };
      document.addEventListener('visibilitychange', onVisibility);

      let scrollRatio = 0;
      const onScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollRatio = Math.min(1, Math.max(0, window.scrollY / max));
      };
      window.addEventListener('scroll', onScroll, { passive: true });

      const onResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.position.z = w < 768 ? 11 : 8.5;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize, { passive: true });

      const clock = new THREE.Clock();
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (isHidden) return;

        const t = clock.getElapsedTime();
        heroGroup.rotation.y = t * 0.12 + scrollRatio * 1.4;
        heroGroup.rotation.x = Math.sin(t * 0.28) * 0.08;
        heroGroup.position.y = scrollRatio * 1.6 - 0.2;
        lotusGroup.rotation.z = -t * 0.08;

        for (let i = 0; i < petalCount; i++) {
          const pd = petalData[i];
          const py = ((pd.y - t * pd.speed + 7) % 14) - 7;
          dummy.position.set(
            pd.x + Math.sin(t * 0.6 + pd.phase) * 0.45,
            py,
            pd.z
          );
          dummy.rotation.set(t * 0.4 + pd.phase, t * 0.3, pd.phase);
          dummy.scale.setScalar(pd.scale);
          dummy.updateMatrix();
          petalsMesh.setMatrixAt(i, dummy.matrix);
        }
        petalsMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
      };
      animate();

      cleanup = () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        cancelAnimationFrame(rafId);
        ringGeo.dispose();
        haloGeo.dispose();
        lotusGeo.dispose();
        petalGeo.dispose();
        goldMat.dispose();
        sageMat.dispose();
        petalMat.dispose();
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    } catch {
      // Graceful fallback if WebGL is disabled or unavailable
    }

    return () => cleanup();
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
});

/* ============================================================================
   OPENING SCREEN: LIGHT CREAM & PASTEL SAGE SILK RIBBON COVER
   ============================================================================ */
const SilkRibbonCover = memo(({ isOpen, onUntie, config }) => {
  const [phase, setPhase] = useState('idle'); // 'idle' -> 'parting' -> 'done'

  useEffect(() => {
    if (isOpen) setPhase('idle');
  }, [isOpen]);

  if (!isOpen && phase === 'done') return null;

  const handleOpen = () => {
    if (phase !== 'idle') return;
    setPhase('parting');
    onUntie();
    setTimeout(() => {
      setPhase('done');
    }, 950);
  };

  const parting = phase === 'parting' || phase === 'done';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleOpen();
      }}
      aria-label="Tap to open ribbon and view Shubham & Yogita wedding invitation"
      className={`fixed inset-0 z-40 overflow-hidden cursor-pointer select-none transition-opacity duration-700 ${
        phase === 'done' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ height: '100dvh' }}
    >
      {/* Left Cream-Sage Silk Panel */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 transition-transform duration-[950ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          background: 'linear-gradient(135deg, #FDFBF5 0%, #F0F5EC 55%, #E4EEE0 100%)',
          boxShadow: 'inset -12px 0 32px rgba(62,92,66,0.08)',
          transform: parting ? 'translateX(-100%)' : 'translateX(0%)',
        }}
      >
        <FloralCornerSVG className="absolute top-0 left-0 w-36 h-36 sm:w-52 sm:h-52 opacity-90" />
        <FloralCornerSVG className="absolute bottom-0 left-0 w-36 h-36 sm:w-52 sm:h-52 opacity-85" flipY />
      </div>

      {/* Right Cream-Sage Silk Panel */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 transition-transform duration-[950ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          background: 'linear-gradient(225deg, #FDFBF5 0%, #F0F5EC 55%, #E4EEE0 100%)',
          boxShadow: 'inset 12px 0 32px rgba(62,92,66,0.08)',
          transform: parting ? 'translateX(100%)' : 'translateX(0%)',
        }}
      >
        <FloralCornerSVG className="absolute top-0 right-0 w-36 h-36 sm:w-52 sm:h-52 opacity-90" flipX />
        <FloralCornerSVG className="absolute bottom-0 right-0 w-36 h-36 sm:w-52 sm:h-52 opacity-85" flipX flipY />
      </div>

      {/* Horizontal Champagne-Gold & Sage Satin Ribbon */}
      <div
        className="absolute top-1/2 left-0 w-1/2 h-11 sm:h-14 -translate-y-1/2 pointer-events-none transition-transform duration-700 ease-out"
        style={{
          background: 'linear-gradient(180deg, #D9E5D5 0%, #C5A059 18%, #F4E6C3 50%, #C5A059 82%, #D9E5D5 100%)',
          boxShadow: '0 8px 22px rgba(62,92,66,0.16)',
          transform: parting ? 'translate(-115%, -50%)' : 'translate(0%, -50%)',
        }}
      />
      <div
        className="absolute top-1/2 right-0 w-1/2 h-11 sm:h-14 -translate-y-1/2 pointer-events-none transition-transform duration-700 ease-out"
        style={{
          background: 'linear-gradient(180deg, #D9E5D5 0%, #C5A059 18%, #F4E6C3 50%, #C5A059 82%, #D9E5D5 100%)',
          boxShadow: '0 8px 22px rgba(62,92,66,0.16)',
          transform: parting ? 'translate(115%, -50%)' : 'translate(0%, -50%)',
        }}
      />

      {/* Vertical Champagne-Gold & Sage Satin Ribbon */}
      <div
        className="absolute left-1/2 top-0 h-1/2 w-11 sm:w-14 -translate-x-1/2 pointer-events-none transition-transform duration-700 ease-out"
        style={{
          background: 'linear-gradient(90deg, #D9E5D5 0%, #C5A059 18%, #F4E6C3 50%, #C5A059 82%, #D9E5D5 100%)',
          boxShadow: '8px 0 22px rgba(62,92,66,0.12)',
          transform: parting ? 'translate(-50%, -115%)' : 'translate(-50%, 0%)',
        }}
      />
      <div
        className="absolute left-1/2 bottom-0 h-1/2 w-11 sm:w-14 -translate-x-1/2 pointer-events-none transition-transform duration-700 ease-out"
        style={{
          background: 'linear-gradient(90deg, #D9E5D5 0%, #C5A059 18%, #F4E6C3 50%, #C5A059 82%, #D9E5D5 100%)',
          boxShadow: '8px 0 22px rgba(62,92,66,0.12)',
          transform: parting ? 'translate(-50%, 115%)' : 'translate(-50%, 0%)',
        }}
      />

      {/* Center Sculpted Bow + Wax Seal Crest + Subtle Hint */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center px-4 text-center transition-all duration-500 ${
          parting ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <p className="font-great-vibes text-4xl sm:text-5xl text-[#3E5C42] mb-10 sm:mb-12 drop-shadow-sm px-2">
          {config.groom} &amp; {config.bride}
        </p>

        {/* Sculpted Satin Bow & Seal */}
        <div className="relative flex items-center justify-center">
          {/* Left Loop */}
          <div
            className="w-24 h-16 sm:w-32 sm:h-20 rounded-full -mr-6"
            style={{
              background: 'linear-gradient(135deg, #FFF7E0 0%, #DFC48A 48%, #B8934A 100%)',
              transform: 'rotate(-16deg)',
              boxShadow: '0 10px 24px rgba(62,92,66,0.22), inset 0 2px 10px rgba(255,255,255,0.85)',
            }}
          />
          {/* Right Loop */}
          <div
            className="w-24 h-16 sm:w-32 sm:h-20 rounded-full -ml-6"
            style={{
              background: 'linear-gradient(225deg, #FFF7E0 0%, #DFC48A 48%, #B8934A 100%)',
              transform: 'rotate(16deg)',
              boxShadow: '0 10px 24px rgba(62,92,66,0.22), inset 0 2px 10px rgba(255,255,255,0.85)',
            }}
          />
          {/* Delicate rosebud accent on left */}
          <span className="absolute -left-5 -top-3 w-5 h-5 rounded-full bg-[#F3CBD0] border border-white/80 shadow-sm" />
          <span className="absolute -right-5 -bottom-2 w-4 h-4 rounded-full bg-[#FFFDF6] border border-[#E5DAC2] shadow-sm" />

          {/* Wax Seal Monogram */}
          <div
            className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #FFFDF8 0%, #F1E5C8 65%, #DFC48A 100%)',
              border: '2.5px solid #C5A059',
              boxShadow: '0 12px 30px rgba(62,92,66,0.25), inset 0 0 12px rgba(197,160,89,0.25)',
            }}
          >
            <div className="w-[82%] h-[82%] rounded-full border border-[#C5A059]/60 flex items-center justify-center">
              <span className="font-cormorant text-xl sm:text-2xl font-semibold tracking-wider text-[#3E5C42]">
                {config.monogram}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-12 sm:mt-14 font-jakarta text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#5B6E5C] bg-[#FDFBF5]/85 px-5 py-2 rounded-full border border-[#DCE8D8] shadow-sm animate-pulse">
          Tap to open ribbon
        </p>
      </div>
    </div>
  );
});

/* ============================================================================
   ISOLATED LIVE COUNTDOWN TIMER (Only this component ticks every second!)
   ============================================================================ */
const LiveCountdown = memo(({ targetIso }) => {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  const units = [
    { label: 'Days', val: time.d },
    { label: 'Hours', val: time.h },
    { label: 'Minutes', val: time.m },
    { label: 'Seconds', val: time.s },
  ];

  return (
    <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-lg mx-auto">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-t-full rounded-b-2xl bg-[#FDFBF5] border border-[#DCE8D8] py-4 sm:py-6 px-2 shadow-[0_10px_28px_rgba(62,92,66,0.06)] flex flex-col items-center"
        >
          <span className="font-cormorant text-2xl sm:text-4xl font-semibold text-[#263829] tabular-nums leading-none">
            {String(u.val).padStart(2, '0')}
          </span>
          <span className="font-jakarta text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[#6F9270] mt-2">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
});

/* ============================================================================
   CEREMONY CARD (Subtle 3D Tilt on Desktop, Silky Scroll-Lift on Mobile)
   ============================================================================ */
const CeremonySection = memo(({ ceremony, index }) => {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const isEven = index % 2 === 0;

  const handleMove = (e) => {
    if (window.innerWidth < 768 || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - y) * 5, ry: (x - 0.5) * 5 });
  };

  return (
    <section
      className={`relative py-16 sm:py-24 px-5 sm:px-8 overflow-hidden ${ceremony.bgTint}/85 reveal-section`}
    >
      {/* Abundant light corner botanicals */}
      <FloralCornerSVG
        className={`absolute top-0 ${isEven ? 'left-0' : 'right-0'} w-28 h-28 sm:w-44 sm:h-44 opacity-80`}
        flipX={!isEven}
      />
      <FloralCornerSVG
        className={`absolute bottom-0 ${isEven ? 'right-0' : 'left-0'} w-28 h-28 sm:w-44 sm:h-44 opacity-70`}
        flipX={isEven}
        flipY
      />

      <div className="relative z-10 max-w-3xl mx-auto">
        <div
          ref={cardRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="rounded-3xl bg-[#FDFBF5]/92 border border-[#DCE8D8] p-7 sm:p-11 text-center shadow-[0_14px_40px_rgba(62,92,66,0.07)] transition-transform duration-200 ease-out"
          style={{ transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
        >
          <div className="flex justify-center mb-3">
            <div className="w-16 h-16 rounded-full bg-[#F8F6EE] border border-[#E5DEC9] flex items-center justify-center">
              <CeremonyMotifSVG type={ceremony.motif} color={ceremony.accentHex} />
            </div>
          </div>

          <p className="font-jakarta text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#6F9270] mb-1">
            Celebration 0{index + 1} · {ceremony.date}
          </p>

          <h2
            className={`${ceremony.fontClass} text-5xl sm:text-7xl text-[#263829] leading-[1.15] px-2 py-1 mb-3`}
          >
            {ceremony.title}
          </h2>

          <p className="font-cormorant text-lg sm:text-xl italic text-[#5B6E5C] max-w-xl mx-auto leading-relaxed mb-7">
            {ceremony.note}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto mb-6 text-left">
            <div className="flex items-center gap-3 rounded-2xl bg-[#F4F7F0] px-4 py-3 border border-[#E1EBD9]">
              <Icons.Clock className="w-4 h-4 text-[#6F9270] shrink-0" />
              <div>
                <div className="font-jakarta text-[9px] uppercase tracking-widest text-[#6F9270]">Time</div>
                <div className="font-cormorant text-lg font-semibold text-[#263829] leading-tight">
                  {ceremony.time} onwards
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-[#F4F7F0] px-4 py-3 border border-[#E1EBD9]">
              <Icons.MapPin className="w-4 h-4 text-[#6F9270] shrink-0" />
              <div>
                <div className="font-jakarta text-[9px] uppercase tracking-widest text-[#6F9270]">Venue</div>
                <div className="font-cormorant text-lg font-semibold text-[#263829] leading-tight">
                  {ceremony.venue}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-jakarta text-[11px] font-medium ${ceremony.badgeBg} ${ceremony.badgeText}`}
            >
              <Icons.Sparkle className="w-3 h-3" />
              Attire: {ceremony.attire}
            </span>
            <a
              href={ceremony.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-jakarta text-[11px] font-medium text-[#3E5C42] border border-[#B7CEB2] hover:bg-[#EBF3E6] transition-colors"
            >
              <Icons.MapPin className="w-3.5 h-3.5" />
              View Map
            </a>
          </div>
        </div>
      </div>
    </section>
  );
});

/* ============================================================================
   MAIN APPLICATION
   NO HEADER · NO NAVBAR · NO TABS · PURE SMOOTH VERTICAL SCROLL STORY
   ============================================================================ */
export default function App() {
  const [config, setConfig] = useState(DEFAULT_WEDDING_CONFIG);
  const [ribbonOpen, setRibbonOpen] = useState(true);
  const [fountainSignal, setFountainSignal] = useState(null);
  const [musicOn, setMusicOn] = useState(false);
  const [shareToast, setShareToast] = useState('');
  const [showCustomize, setShowCustomize] = useState(false);

  // RSVP State persisted in localStorage
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpAttending, setRsvpAttending] = useState(true);
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpSaved, setRsvpSaved] = useState(() => {
    try {
      const s = localStorage.getItem('sy_wedding_rsvp_v1');
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });

  // Web Audio gentle chime
  const audioCtxRef = useRef(null);
  const chimeTimerRef = useRef(null);

  const playSoftChord = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const notes = [261.63, 329.63, 392.0, 493.88];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.025, ctx.currentTime + idx * 0.08 + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.08 + 2.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 2.6);
      });
    } catch {
      // Ignore audio block errors silently
    }
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicOn) {
      clearInterval(chimeTimerRef.current);
      setMusicOn(false);
    } else {
      playSoftChord();
      chimeTimerRef.current = setInterval(playSoftChord, 4200);
      setMusicOn(true);
    }
  }, [musicOn, playSoftChord]);

  useEffect(() => () => clearInterval(chimeTimerRef.current), []);

  // Inject Google Fonts cleanly
  useEffect(() => {
    const id = 'sy-wedding-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Great+Vibes&family=Pinyon+Script&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Single lightweight IntersectionObserver for scroll reveal
  useEffect(() => {
    const els = document.querySelectorAll('.reveal-section');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const triggerFountain = useCallback((intensity = 'full') => {
    setFountainSignal({ id: Date.now(), intensity });
  }, []);

  const handleRibbonUntie = useCallback(() => {
    triggerFountain('full');
    playSoftChord();
    setTimeout(() => setRibbonOpen(false), 980);
  }, [triggerFountain, playSoftChord]);

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setRibbonOpen(true);
  }, []);

  const handleShare = useCallback(async () => {
    const text = `You are warmly invited to the wedding of ${config.groom} & ${config.bride} on ${config.dateDisplay} in ${config.city}!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${config.groom} & ${config.bride} Wedding`, text, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${text} ${window.location.href}`);
        setShareToast('Invite link copied!');
        setTimeout(() => setShareToast(''), 2500);
      }
    } catch {
      // User cancelled share
    }
  }, [config]);

  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    const entry = {
      name: rsvpName.trim(),
      guests: rsvpGuests,
      attending: rsvpAttending,
      note: rsvpNote.trim(),
    };
    setRsvpSaved(entry);
    triggerFountain('mini');
    try {
      localStorage.setItem('sy_wedding_rsvp_v1', JSON.stringify(entry));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#FDFBF5] text-[#263829] font-cormorant selection:bg-[#DCE8D8] selection:text-[#263829]">
      {/* Global Typography, Scroll Smoothness & Botanical Radial Washes */}
      <style>{`
        html { scroll-behavior: smooth; }
        body { background-color: #FDFBF5; }
        .font-great-vibes { font-family: 'Great Vibes', cursive; }
        .font-pinyon { font-family: 'Pinyon Script', cursive; }
        .font-alex-brush { font-family: 'Alex Brush', cursive; }
        .font-cormorant { font-family: 'Cormorant Garamond', Georgia, serif; }
        .font-jakarta { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        .watercolor-bg {
          background-image:
            radial-gradient(circle at 12% 18%, #EBF3E6 0%, transparent 42%),
            radial-gradient(circle at 88% 30%, #FCF6EA 0%, transparent 45%),
            radial-gradient(circle at 18% 72%, #F7E9E6 0%, transparent 42%),
            radial-gradient(circle at 85% 82%, #EBF3E6 0%, transparent 45%);
        }
        .reveal-section {
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1), transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        .reveal-section.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .gold-script-gradient {
          background: linear-gradient(135deg, #263829 0%, #3E5C42 45%, #8D6E33 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      {/* Soft Lightweight Watercolor Base */}
      <div className="fixed inset-0 z-0 watercolor-bg pointer-events-none" aria-hidden="true" />

      {/* Ultra-Lightweight 3D WebGL Background (Interlocking Rings + Floating Petals) */}
      <BotanicalThreeBackground />

      {/* 2D Canvas Explosive Flower Fountain (Phoolon Ka Fawwara) */}
      <FlowerFountainCanvas burstSignal={fountainSignal} />

      {/* Opening Silk Ribbon Gate */}
      <SilkRibbonCover isOpen={ribbonOpen} onUntie={handleRibbonUntie} config={config} />

      {/* =====================================================================
          CONTINUOUS VERTICAL SCROLL STORY (NO HEADER · NO NAVBAR · NO TABS)
          ===================================================================== */}
      <main className="relative z-10 w-full">
        {/* 1. HERO SECTION */}
        <section className="relative min-h-[100dvh] flex flex-col items-center justify-between text-center px-5 pb-10 overflow-hidden">
          {/* Hanging Floral Toran/Garland across the top edge */}
          <div className="w-screen -mx-5">
            <HangingToranSVG />
          </div>

          <div className="my-auto py-8 max-w-2xl mx-auto">
            <p className="font-jakarta text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#6F9270] mb-4">
              {config.blessingLine}
            </p>

            {/* Giant Flowing Calligraphy Couple Names */}
            <h1 className="font-great-vibes text-[3.8rem] sm:text-[6.2rem] md:text-[7.2rem] leading-[1.12] px-3 py-1 gold-script-gradient">
              {config.groom}
              <span className="block sm:inline text-[2.4rem] sm:text-[4rem] text-[#C5A059] mx-0 sm:mx-4 leading-none">
                &amp;
              </span>
              {config.bride}
            </h1>

            <p className="font-cormorant text-lg sm:text-2xl italic text-[#5B6E5C] max-w-md mx-auto mt-3 mb-7 leading-relaxed">
              {config.tagline}
            </p>

            {/* Botanical Circular Crest Frame (Ready for Hero Portrait!) */}
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 mx-auto mb-7">
              <div className="absolute inset-0 rounded-full border-2 border-[#C5A059]/60 bg-[#FDFBF5]/90 shadow-[0_14px_36px_rgba(62,92,66,0.12)] overflow-hidden flex items-center justify-center">
                {config.couplePhotos.heroPortrait ? (
                  <img
                    src={config.couplePhotos.heroPortrait}
                    alt={`${config.groom} and ${config.bride}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <CeremonyMotifSVG type="lotus" color="#C5A059" />
                    <span className="font-pinyon text-4xl text-[#3E5C42] leading-none mt-1">
                      {config.monogram}
                    </span>
                    <span className="font-jakarta text-[9px] uppercase tracking-[0.22em] text-[#6F9270] mt-1">
                      Forever Begins
                    </span>
                  </div>
                )}
              </div>
              <FloralCornerSVG className="absolute -bottom-5 -right-5 w-20 h-20" flipX flipY />
              <FloralCornerSVG className="absolute -top-5 -left-5 w-20 h-20" />
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-5 py-2 rounded-full bg-[#FDFBF5]/90 border border-[#DCE8D8] shadow-sm">
              <span className="font-jakarta text-xs uppercase tracking-[0.18em] text-[#3E5C42] font-medium">
                {config.dateDisplay}
              </span>
              <span className="text-[#C5A059]">•</span>
              <span className="font-cormorant text-base sm:text-lg text-[#5B6E5C]">
                {config.city}
              </span>
            </div>
          </div>

          {/* Gentle Scroll Down Cue */}
          <div className="flex flex-col items-center gap-1 text-[#6F9270]/85 animate-bounce">
            <span className="font-jakarta text-[10px] uppercase tracking-[0.26em]">
              Scroll gently
            </span>
            <Icons.ChevronDown className="w-4 h-4" />
          </div>
        </section>

        {/* 2. LIVE COUNTDOWN & SAVE THE DATE */}
        <section className="relative py-16 sm:py-22 px-5 bg-[#F4F7F0]/80 border-y border-[#E3ECE0] text-center reveal-section">
          <div className="max-w-2xl mx-auto">
            <p className="font-jakarta text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6F9270] mb-1">
              Counting Down Every Moment
            </p>
            <h2 className="font-pinyon text-5xl sm:text-6xl text-[#263829] leading-[1.2] mb-7">
              Save the Date
            </h2>

            <LiveCountdown targetIso={config.weddingIsoDate} />

            <div className="mt-8">
              <button
                onClick={() => downloadWeddingICS(config)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3E5C42] hover:bg-[#314A35] text-[#FDFBF5] font-jakarta text-xs uppercase tracking-[0.16em] shadow-md transition-colors cursor-pointer"
              >
                <Icons.Calendar className="w-4 h-4" />
                Add to Calendar (.ics)
              </button>
            </div>
          </div>
        </section>

        <FloralDividerSVG />

        {/* 3. ALL 6 WEDDING CELEBRATIONS (Pure Vertical Scroll Flow, ZERO Tabs!) */}
        <div className="text-center px-5 pt-4 pb-6 reveal-section">
          <p className="font-jakarta text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6F9270]">
            Three Days of Joy &amp; Tradition
          </p>
          <h2 className="font-great-vibes text-5xl sm:text-7xl text-[#263829] leading-[1.2] px-2">
            The Wedding Celebrations
          </h2>
        </div>

        <div className="divide-y divide-[#E4ECE1]/70">
          {CEREMONIES.map((ceremony, idx) => (
            <CeremonySection key={ceremony.id} ceremony={ceremony} index={idx} />
          ))}
        </div>

        <FloralDividerSVG />

        {/* 4. ARCHED PHOTO SHOWCASE */}
        <section className="relative py-16 sm:py-24 px-5 max-w-5xl mx-auto text-center reveal-section">
          <p className="font-jakarta text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6F9270] mb-1">
            Beautiful Moments
          </p>
          <h2 className="font-great-vibes text-5xl sm:text-6xl text-[#263829] leading-[1.2] px-2 mb-10">
            {config.groom} &amp; {config.bride}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8">
            {config.couplePhotos.moments.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="relative w-full max-w-[290px] aspect-[3/4] rounded-t-full rounded-b-3xl bg-[#F4F7F0] border-2 border-[#C5A059]/45 shadow-[0_14px_34px_rgba(62,92,66,0.08)] overflow-hidden flex items-center justify-center">
                  {item.url ? (
                    <img
                      src={item.url}
                      alt={item.caption}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 flex flex-col items-center justify-center text-center">
                      <CeremonyMotifSVG
                        type={idx === 0 ? 'marigold' : idx === 1 ? 'lotus' : 'leaf'}
                        color="#6F9270"
                      />
                      <span className="font-pinyon text-3xl text-[#3E5C42] mt-3">
                        {config.monogram}
                      </span>
                      <span className="font-jakarta text-[10px] uppercase tracking-[0.18em] text-[#6F9270]/80 mt-2">
                        Photo Frame 0{idx + 1}
                      </span>
                    </div>
                  )}
                  <FloralCornerSVG className="absolute -bottom-3 -right-3 w-16 h-16 opacity-80" flipX flipY />
                </div>
                <h3 className="font-cormorant text-xl font-semibold text-[#263829] mt-4">
                  {item.caption}
                </h3>
                <p className="font-cormorant text-base italic text-[#5B6E5C]">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. FAMILY BLESSINGS */}
        <section className="relative py-16 sm:py-22 px-5 bg-[#F4F7F0]/85 border-y border-[#E2ECE0] text-center reveal-section">
          <div className="max-w-2xl mx-auto">
            <p className="font-jakarta text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#6F9270] mb-2">
              With Love &amp; Blessings
            </p>
            <h2 className="font-pinyon text-5xl sm:text-6xl text-[#263829] leading-[1.2] mb-5">
              Our Families
            </h2>
            <p className="font-cormorant text-lg sm:text-xl text-[#3E5C42] leading-relaxed mb-3">
              {config.groomFamily}
            </p>
            <span className="text-[#C5A059] text-xl">&amp;</span>
            <p className="font-cormorant text-lg sm:text-xl text-[#3E5C42] leading-relaxed mt-3 mb-5">
              {config.brideFamily}
            </p>
            <p className="font-cormorant text-base sm:text-lg italic text-[#5B6E5C]">
              Your presence and heartfelt blessings will make our celebration truly complete.
            </p>
          </div>
        </section>

        <FloralDividerSVG />

        {/* 6. RSVP SECTION */}
        <section className="relative py-16 sm:py-24 px-5 max-w-xl mx-auto reveal-section">
          <div className="relative rounded-3xl bg-[#FDFBF5]/95 border border-[#DCE8D8] p-7 sm:p-10 shadow-[0_16px_44px_rgba(62,92,66,0.08)] overflow-hidden">
            <FloralCornerSVG className="absolute top-0 right-0 w-24 h-24 opacity-65" flipX />

            <div className="relative z-10 text-center mb-7">
              <p className="font-jakarta text-[10px] uppercase tracking-[0.26em] text-[#6F9270] mb-1">
                Kindly Respond
              </p>
              <h2 className="font-great-vibes text-5xl sm:text-6xl text-[#263829] leading-[1.2]">
                RSVP
              </h2>
            </div>

            {rsvpSaved ? (
              <div className="relative z-10 text-center py-4 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#DCE8D8] text-[#3E5C42] flex items-center justify-center">
                  <Icons.Check className="w-7 h-7" />
                </div>
                <h3 className="font-cormorant text-2xl font-semibold text-[#263829]">
                  Thank you, {rsvpSaved.name}!
                </h3>
                <p className="font-cormorant text-lg text-[#5B6E5C]">
                  {rsvpSaved.attending
                    ? `We are thrilled to welcome you (${rsvpSaved.guests} guest${rsvpSaved.guests > 1 ? 's' : ''})!`
                    : 'Thank you for sending your warm wishes from afar.'}
                </p>
                {rsvpSaved.note && (
                  <p className="font-cormorant italic text-base text-[#3E5C42] bg-[#F4F7F0] rounded-2xl p-4 border border-[#E2ECE0]">
                    &ldquo;{rsvpSaved.note}&rdquo;
                  </p>
                )}
                <button
                  onClick={() => {
                    setRsvpSaved(null);
                    try {
                      localStorage.removeItem('sy_wedding_rsvp_v1');
                    } catch {
                      // ignore
                    }
                  }}
                  className="px-5 py-2 rounded-full border border-[#B7CEB2] font-jakarta text-[11px] uppercase tracking-wider text-[#3E5C42] hover:bg-[#F1F7F0] cursor-pointer"
                >
                  Update Response
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="relative z-10 space-y-4 font-jakarta">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#6F9270] mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g. Rohan & Priya"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FAF6] border border-[#D8E5D4] focus:border-[#6F9270] outline-none text-sm text-[#263829] placeholder:text-[#8E9E8E]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#6F9270] mb-1.5">
                    Attendance
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRsvpAttending(true)}
                      className={`py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        rsvpAttending
                          ? 'bg-[#3E5C42] text-white border-[#3E5C42]'
                          : 'bg-[#F8FAF6] text-[#5B6E5C] border-[#D8E5D4]'
                      }`}
                    >
                      Joyfully Attending
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpAttending(false)}
                      className={`py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        !rsvpAttending
                          ? 'bg-[#3E5C42] text-white border-[#3E5C42]'
                          : 'bg-[#F8FAF6] text-[#5B6E5C] border-[#D8E5D4]'
                      }`}
                    >
                      Warm Wishes
                    </button>
                  </div>
                </div>

                {rsvpAttending && (
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-[#6F9270] mb-1.5">
                      Number of Guests
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRsvpGuests(num)}
                          className={`py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            rsvpGuests === num
                              ? 'bg-[#DCE8D8] text-[#263829] border-[#6F9270]'
                              : 'bg-[#F8FAF6] text-[#5B6E5C] border-[#D8E5D4]'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#6F9270] mb-1.5">
                    Wishes for {config.groom} &amp; {config.bride}
                  </label>
                  <textarea
                    rows={3}
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                    placeholder="Write a warm blessing..."
                    className="w-full p-4 rounded-xl bg-[#F8FAF6] border border-[#D8E5D4] focus:border-[#6F9270] outline-none text-sm text-[#263829] placeholder:text-[#8E9E8E] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#3E5C42] hover:bg-[#314A35] text-[#FDFBF5] font-jakarta text-xs uppercase tracking-[0.2em] font-semibold shadow-md transition-colors cursor-pointer"
                >
                  Send Blessings &amp; RSVP
                </button>
              </form>
            )}
          </div>
        </section>

        {/* 7. MINIMAL BOTANICAL FOOTER */}
        <footer className="relative z-10 py-14 px-5 text-center bg-[#F4F7F0]/90 border-t border-[#E1EBD9]">
          <FloralDividerSVG />
          <p className="font-cormorant text-xl sm:text-2xl italic text-[#3E5C42] mb-1">
            Can&apos;t wait to celebrate with you
          </p>
          <p className="font-great-vibes text-4xl sm:text-5xl text-[#263829] leading-[1.2] mb-6">
            {config.groom} &amp; {config.bride}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 font-jakarta">
            <button
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#B7CEB2] bg-[#FDFBF5] text-[#3E5C42] text-xs hover:bg-[#EBF3E6] cursor-pointer"
            >
              <Icons.Replay className="w-3.5 h-3.5" />
              Replay Ribbon &amp; Flowers
            </button>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#B7CEB2] bg-[#FDFBF5] text-[#3E5C42] text-xs hover:bg-[#EBF3E6] cursor-pointer"
            >
              <Icons.Share className="w-3.5 h-3.5" />
              Share Invite
            </button>
            <button
              onClick={() => setShowCustomize((s) => !s)}
              className="px-4 py-2 rounded-full border border-[#D8E5D4] text-[#5B6E5C] text-xs hover:bg-[#FDFBF5] cursor-pointer"
            >
              {showCustomize ? 'Hide Customize' : 'Customize Details'}
            </button>
          </div>

          {shareToast && (
            <p className="font-jakarta text-xs text-[#3E5C42] mt-3">{shareToast}</p>
          )}

          {showCustomize && (
            <div className="max-w-md mx-auto mt-6 p-5 rounded-2xl bg-[#FDFBF5] border border-[#DCE8D8] text-left space-y-3 font-jakarta text-xs">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#6F9270] mb-1">
                  Wedding Date Display
                </label>
                <input
                  value={config.dateDisplay}
                  onChange={(e) => setConfig({ ...config, dateDisplay: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8E5D4] bg-[#F8FAF6] text-[#263829] outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#6F9270] mb-1">
                  City
                </label>
                <input
                  value={config.city}
                  onChange={(e) => setConfig({ ...config, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8E5D4] bg-[#F8FAF6] text-[#263829] outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#6F9270] mb-1">
                  Main Venue
                </label>
                <input
                  value={config.mainVenue}
                  onChange={(e) => setConfig({ ...config, mainVenue: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8E5D4] bg-[#F8FAF6] text-[#263829] outline-none"
                />
              </div>
            </div>
          )}

          <p className="font-jakarta text-[10px] text-[#6F9270] mt-8 flex items-center justify-center gap-1">
            Made with <Icons.Heart className="w-3 h-3 text-[#C98A82]" /> for {config.groom} &amp; {config.bride}
          </p>
        </footer>
      </main>

      {/* ONLY ONE Tiny Floating Utility Button: Music Chime Toggle */}
      <button
        onClick={toggleMusic}
        aria-label={musicOn ? 'Mute soft wedding chime' : 'Play soft wedding chime'}
        title={musicOn ? 'Mute Chimes' : 'Play Soft Chimes'}
        className="fixed bottom-4 right-4 z-30 w-11 h-11 rounded-full bg-[#FDFBF5]/92 border border-[#C5A059]/60 text-[#3E5C42] shadow-[0_8px_22px_rgba(62,92,66,0.18)] flex items-center justify-center hover:bg-[#EBF3E6] transition-colors cursor-pointer"
      >
        {musicOn ? <Icons.MusicOn className="w-4 h-4" /> : <Icons.MusicOff className="w-4 h-4 opacity-75" />}
      </button>
    </div>
  );
}