import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import * as THREE from 'three';

/* =====================================================================
   WEDDING CONFIG (Dates, venues & real photo URLs yahan se update karein)
   ===================================================================== */
const WEDDING_CONFIG = {
  groom: 'Shubham',
  bride: 'Yogita',
  monogramLeft: 'S',
  monogramRight: 'Y',
  displayDate: '19 – 20 February 2027',
  city: 'Bhopal, Madhya Pradesh',
  weddingISO: '2027-02-20T18:00:00+05:30',
  /* Real photo links ya /images/yogita.jpg /images/shubham.jpg daal sakte hain */
  bridePhoto: '',
  groomPhoto: '',
  brideNote: 'Grace, laughter & warm sunshine in every step.',
  groomNote: 'Calm strength, kind heart & endless adventure.',
  scheduleDays: [
    {
      dayLabel: 'Thursday · 18 February 2027',
      items: [
        {
          id: 'mata-pujan',
          title: 'Mata Pujan',
          time: '10:30 AM',
          venueId: 'residence',
          venue: 'Arera Courtyard',
          dress: 'Ivory & Soft Peach',
          startISO: '2027-02-18T10:30:00+05:30',
          endISO: '2027-02-18T12:30:00+05:30',
        },
      ],
    },
    {
      dayLabel: 'Friday · 19 February 2027',
      items: [
        {
          id: 'haldi',
          title: 'Haldi',
          time: '10:00 AM',
          venueId: 'lakeview',
          venue: 'Lakeview Lawn',
          dress: 'Yellow, Cream & Floral',
          startISO: '2027-02-19T10:00:00+05:30',
          endISO: '2027-02-19T12:30:00+05:30',
        },
        {
          id: 'mehndi',
          title: 'Mehndi',
          time: '02:30 PM',
          venueId: 'lakeview',
          venue: 'Sage Pavilion Terrace',
          dress: 'Pastel Mint & Sage',
          startISO: '2027-02-19T14:30:00+05:30',
          endISO: '2027-02-19T17:30:00+05:30',
        },
        {
          id: 'sangeet',
          title: 'Sangeet',
          time: '07:00 PM',
          venueId: 'lakeview',
          venue: 'Glasshouse Banquet',
          dress: 'Pastel Blue & Shimmer',
          startISO: '2027-02-19T19:00:00+05:30',
          endISO: '2027-02-19T23:00:00+05:30',
        },
      ],
    },
    {
      dayLabel: 'Saturday · 20 February 2027',
      items: [
        {
          id: 'baraat',
          title: 'Baraat',
          time: '06:00 PM',
          venueId: 'meadows',
          venue: 'Emerald Botanical Gate',
          dress: 'Cream, Gold & Blush',
          startISO: '2027-02-20T18:00:00+05:30',
          endISO: '2027-02-20T20:00:00+05:30',
        },
        {
          id: 'reception',
          title: 'Reception',
          time: '08:00 PM',
          venueId: 'meadows',
          venue: 'Emerald Meadows Grand Lawn',
          dress: 'Champagne & Classic Ethnic',
          startISO: '2027-02-20T20:00:00+05:30',
          endISO: '2027-02-20T23:30:00+05:30',
        },
      ],
    },
  ],
  venues: [
    {
      id: 'lakeview',
      label: 'Lakeview Garden Estate',
      sub: 'Haldi · Mehndi · Sangeet',
      address: 'Upper Lake Road, Bhopal, MP',
      x: 52,
      y: 44,
    },
    {
      id: 'meadows',
      label: 'Emerald Meadows Resort',
      sub: 'Baraat · Reception',
      address: 'Kolar Road Estate, Bhopal, MP',
      x: 34,
      y: 70,
    },
    {
      id: 'residence',
      label: 'Arera Family Courtyard',
      sub: 'Mata Pujan',
      address: 'Arera Colony, Bhopal, MP',
      x: 68,
      y: 28,
    },
  ],
};

const ALL_EVENTS = WEDDING_CONFIG.scheduleDays.flatMap((d) =>
  d.items.map((ev) => ({ ...ev, dayLabel: d.dayLabel }))
);

/* =====================================================================
   UTILITIES (Calendar .ics export + soft Web Audio chime)
   ===================================================================== */
function toICSDate(isoStr) {
  return new Date(isoStr).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function downloadEventICS(ev, groom, bride) {
  const esc = (s = '') => String(s).replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Shubham and Yogita Wedding//EN',
    'BEGIN:VEVENT',
    `UID:${ev.id}-shubham-yogita@wedding`,
    `DTSTAMP:${toICSDate(new Date().toISOString())}`,
    `DTSTART:${toICSDate(ev.startISO)}`,
    `DTEND:${toICSDate(ev.endISO)}`,
    `SUMMARY:${esc(`${ev.title} — ${groom} & ${bride}`)}`,
    `LOCATION:${esc(`${ev.venue}, ${WEDDING_CONFIG.city}`)}`,
    `DESCRIPTION:${esc(`Dress Code: ${ev.dress}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.id}-${groom.toLowerCase()}-${bride.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.1);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.04, now + idx * 0.1 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.95);
    });
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, 1500);
  } catch {
    /* ignore blocked autoplay */
  }
}

/* =====================================================================
   INLINE MINIMAL ICONS (Zero lucide-react dependency)
   ===================================================================== */
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  switch (name) {
    case 'pin':
      return (
        <svg {...props}>
          <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'sound-on':
      return (
        <svg {...props}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg {...props}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M22 9l-6 6M16 9l6 6" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...props}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
        </svg>
      );
    case 'rotate':
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...props} fill="currentColor" stroke="none">
          <path d="M12 20.5s-7.5-4.8-9.3-9.3C1.4 7.8 3.6 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.4 0 5.6 3.3 4.3 6.7-1.8 4.5-9.3 9.3-9.3 9.3z" />
        </svg>
      );
    default:
      return null;
  }
};

/* =====================================================================
   OPTIMIZED THREE.JS 3D AMBIENT SCENE (Instanced Petals + Halo Ring)
   ===================================================================== */
function AmbientThreeCanvas() {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 40);
    camera.position.set(0, 0, 8.6);

    scene.add(new THREE.AmbientLight('#FFFDF8', 1.2));
    const keyLight = new THREE.DirectionalLight('#FFEEDB', 0.9);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);
    scene.add(new THREE.HemisphereLight('#EAF5FC', '#F6E8DE', 0.65));

    /* Subtle 3D interlocking golden + coastal-blue halo rings */
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.25, -2.5);
    scene.add(ringGroup);

    const ringGeo = new THREE.TorusGeometry(2.15, 0.02, 12, 72);
    const ringMatBlue = new THREE.MeshStandardMaterial({
      color: '#6AA7CC',
      metalness: 0.35,
      roughness: 0.35,
      transparent: true,
      opacity: 0.16,
    });
    const ringMatGold = new THREE.MeshStandardMaterial({
      color: '#D5B56E',
      metalness: 0.55,
      roughness: 0.3,
      transparent: true,
      opacity: 0.2,
    });
    const r1 = new THREE.Mesh(ringGeo, ringMatBlue);
    r1.rotation.set(0.35, 0.25, 0);
    const r2 = new THREE.Mesh(ringGeo, ringMatGold);
    r2.scale.setScalar(0.82);
    r2.rotation.set(-0.3, -0.45, 0.3);
    ringGroup.add(r1, r2);

    /* Single draw-call InstancedMesh for petals + light sparkles */
    const count = w < 640 ? 28 : 48;
    const petalGeo = new THREE.PlaneGeometry(0.16, 0.24, 2, 2);
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      pos.setZ(i, -(px * px * 2.5) + py * 0.18);
    }
    petalGeo.computeVertexNormals();

    const petalMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.7,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });

    const mesh = new THREE.InstancedMesh(petalGeo, petalMat, count);
    const colors = ['#F4C6CB', '#9CCCE8', '#F8DF95', '#FFFDF8', '#BFD9B8'];
    const cTmp = new THREE.Color();
    const items = [];
    for (let i = 0; i < count; i++) {
      cTmp.set(colors[i % colors.length]);
      mesh.setColorAt(i, cTmp);
      items.push({
        x: (Math.random() - 0.5) * 12,
        y: (Math.random() - 0.5) * 10,
        z: (Math.random() - 0.5) * 4 - 1.2,
        vy: 0.0038 + Math.random() * 0.005,
        sway: 0.2 + Math.random() * 0.4,
        speed: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() - 0.5) * 0.012,
        vry: (Math.random() - 0.5) * 0.012,
        s: 0.55 + Math.random() * 0.7,
      });
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);

    const dummy = new THREE.Object3D();
    let targetScroll = 0;
    let scrollLerp = 0;
    let pointerX = 0;
    let pointerY = 0;
    let paused = document.hidden;
    let rafId = 0;

    const onScroll = () => {
      const maxS = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = Math.min(Math.max(window.scrollY / maxS, 0), 1);
    };
    const onPointer = (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const onVis = () => {
      paused = document.hidden;
      if (!paused && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    onScroll();

    let last = performance.now();
    const tick = (now) => {
      if (paused) {
        rafId = 0;
        return;
      }
      const dt = Math.min((now - last) / 16.67, 2);
      last = now;
      const t = now * 0.001;

      scrollLerp += (targetScroll - scrollLerp) * 0.05;
      ringGroup.rotation.y = t * 0.14 + scrollLerp * 1.4 + pointerX * 0.4;
      ringGroup.rotation.x = Math.sin(t * 0.25) * 0.1 + pointerY * 0.3 + scrollLerp * 0.4;
      ringGroup.position.y = 0.25 - scrollLerp * 1.2;

      for (let i = 0; i < count; i++) {
        const p = items[i];
        p.y -= p.vy * dt;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        if (p.y < -5.5) {
          p.y = 5.6;
          p.x = (Math.random() - 0.5) * 12;
        }
        dummy.position.set(p.x + Math.sin(t * p.speed + p.phase) * p.sway, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      ringGeo.dispose();
      ringMatBlue.dispose();
      ringMatGold.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}

/* =====================================================================
   BURST CANVAS (Petals + tiny hearts on card flip / RSVP submit)
   ===================================================================== */
function CelebrationCanvas({ burstKey }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!burstKey) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = w < 640 ? 75 : 120;
    const palette = ['#D95B55', '#58A0C9', '#F4C96B', '#F2BAC0', '#97C5A0', '#FFFDF8'];
    const particles = Array.from({ length: count }, (_, i) => ({
      x: i % 2 === 0 ? w * 0.5 + (Math.random() - 0.5) * 90 : Math.random() * w,
      y: i % 2 === 0 ? h * 0.35 : -20,
      vx: (Math.random() - 0.5) * 9,
      vy: i % 2 === 0 ? -(2 + Math.random() * 6) : 1 + Math.random() * 3.5,
      g: 0.11 + Math.random() * 0.05,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.14,
      size: 6 + Math.random() * 7,
      color: palette[i % palette.length],
      alpha: 1,
    }));

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= 0.99;
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > h - 80) p.alpha = Math.max(0, 1 - (p.y - (h - 80)) / 100);
        if (p.alpha <= 0.02 || p.y > h + 30) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.48, p.size * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (alive > 0) rafId = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, w, h);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [burstKey]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50" aria-hidden="true" />;
}

/* =====================================================================
   MINI WOODEN BOAT SVG (Matches video loader & floating lake boat)
   ===================================================================== */
function RivaBoatSVG({ size = 84 }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
      {/* Gentle waves underneath */}
      <path d="M10 64 Q26 58 42 64 T74 64 T110 64" stroke="#6BB6DD" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M18 73 Q34 68 50 73 T82 73 T104 73" stroke="#A7D8F0" strokeWidth="2.2" strokeLinecap="round" />
      {/* Tiny flag */}
      <line x1="25" y1="30" x2="25" y2="44" stroke="#6E492D" strokeWidth="2" />
      <path d="M25 30 L12 34 L25 38 Z" fill="#D94F48" />
      {/* Wooden hull */}
      <path d="M18 46 L104 42 L94 59 Q58 64 24 58 Z" fill="#D97332" stroke="#8C4218" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M21 51 L99 47" stroke="#F9EAD4" strokeWidth="2.4" strokeLinecap="round" />
      {/* Cabin / Seats */}
      <path d="M36 45 L44 33 L74 32 L82 43 Z" fill="#FAF2E4" stroke="#B68B5A" strokeWidth="1.6" />
      <path d="M46 35 L72 34 L77 42 L42 43 Z" fill="#63B2DB" fillOpacity="0.88" />
      <rect x="28" y="42" width="12" height="4" rx="2" fill="#DC514A" />
      {/* Sun reflection dot */}
      <circle cx="52" cy="37" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
    </svg>
  );
}

/* =====================================================================
   FLORAL ENTWINED MONOGRAM ("S & Y" like video hero crest)
   ===================================================================== */
function HeroMonogramSVG({ left = 'S', right = 'Y' }) {
  return (
    <div className="relative mx-auto flex h-40 w-64 sm:h-48 sm:w-80 items-center justify-center select-none">
      {/* Decorative botanical wreath svg behind/around monogram */}
      <svg viewBox="0 0 320 190" className="absolute inset-0 h-full w-full pointer-events-none" fill="none" aria-hidden="true">
        {/* Soft eucalyptus vines */}
        <path d="M78 128 C58 84 82 34 150 28" stroke="#6F9D85" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M242 62 C264 106 238 156 172 162" stroke="#6F9D85" strokeWidth="2.2" strokeLinecap="round" />
        {/* Sage Leaves */}
        <path d="M84 96 C60 88 54 64 74 58 C88 68 90 84 84 96 Z" fill="#85B399" fillOpacity="0.9" />
        <path d="M112 52 C98 28 118 10 134 22 C132 38 124 46 112 52 Z" fill="#A5CBB3" fillOpacity="0.88" />
        <path d="M236 96 C262 104 268 128 248 134 C234 124 230 108 236 96 Z" fill="#85B399" fillOpacity="0.9" />
        <path d="M206 138 C222 160 202 178 186 168 C186 152 194 144 206 138 Z" fill="#A5CBB3" fillOpacity="0.88" />
        {/* Top-Right Coral Rose */}
        <g transform="translate(226, 46)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="0" cy="-9" rx="7" ry="10" fill="#E88A82" fillOpacity="0.92" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="5" fill="#F7D27A" />
        </g>
        {/* Bottom-Left Blush Peony */}
        <g transform="translate(92, 134)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="0" cy="-9" rx="7.5" ry="10.5" fill="#F3B7B9" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="4.8" fill="#F6D57C" />
        </g>
        {/* Tiny Accent Yellow & White Buds */}
        <g transform="translate(154, 24)">
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} cx="0" cy="-5" rx="4" ry="6" fill="#F7D77F" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="2.8" fill="#D98F34" />
        </g>
        <circle cx="198" cy="158" r="4.5" fill="#9ACCE8" />
        <circle cx="116" cy="40" r="3.8" fill="#FFFDF6" stroke="#C5D9C7" strokeWidth="1" />
        <circle cx="242" cy="76" r="3.2" fill="#F7D77F" />
        <circle cx="76" cy="112" r="3.5" fill="#9ACCE8" />
      </svg>

      {/* Big Coastal-Teal Serif Interlocked Monogram */}
      <div className="relative z-10 flex items-center justify-center leading-none">
        <span
          className="font-serif-display text-[92px] sm:text-[116px] font-semibold text-[#3C88AE] -mr-4 sm:-mr-5"
          style={{ textShadow: '0 6px 24px rgba(60,136,174,0.16)' }}
        >
          {left}
        </span>
        <span className="font-hand text-3xl sm:text-4xl text-[#C89B54] translate-y-4 z-20 px-1">
          &amp;
        </span>
        <span
          className="font-serif-display text-[88px] sm:text-[110px] font-semibold text-[#4B98B6] -ml-3 sm:-ml-4 translate-y-2"
          style={{ textShadow: '0 6px 24px rgba(75,152,182,0.15)' }}
        >
          {right}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   HERO PARALLAX LAKESIDE VILLA ILLUSTRATION (Vector Painterly 3D Layers)
   ===================================================================== */
function HeroVillaScene({ scrollY }) {
  const backShift = Math.min(scrollY * 0.08, 45);
  const midShift = Math.min(scrollY * 0.14, 70);
  const boatShift = Math.min(scrollY * 0.19, 85);

  return (
    <div className="relative w-full h-[54vh] min-h-[340px] max-h-[520px] overflow-hidden select-none">
      {/* Distant sky & hazy hills layer */}
      <svg
        viewBox="0 0 1200 540"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full will-change-transform"
        style={{ transform: `translate3d(0, ${backShift}px, 0)` }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBFBF8" />
            <stop offset="55%" stopColor="#EBF5FB" />
            <stop offset="100%" stopColor="#C9E5F4" />
          </linearGradient>
          <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9ABCA6" />
            <stop offset="100%" stopColor="#6D947E" />
          </linearGradient>
          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6DBCE2" />
            <stop offset="45%" stopColor="#3B94C2" />
            <stop offset="100%" stopColor="#26719D" />
          </linearGradient>
          <linearGradient id="villaWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7B6" />
            <stop offset="100%" stopColor="#EBC67E" />
          </linearGradient>
        </defs>
        <rect width="1200" height="540" fill="url(#skyGrad)" />
        {/* Soft sunlit mountain silhouettes */}
        <path d="M0 320 Q180 185 400 250 T860 220 T1200 270 L1200 540 L0 540 Z" fill="#C4D8D2" />
        <path d="M0 330 Q220 225 460 275 T940 245 T1200 295 L1200 540 L0 540 Z" fill="url(#hillBack)" />
      </svg>

      {/* Midground lush cypress hillside + cream-ochre heritage villa */}
      <svg
        viewBox="0 0 1200 540"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full will-change-transform"
        style={{ transform: `translate3d(0, ${midShift * 0.45}px, 0)` }}
        aria-hidden="true"
      >
        {/* Terraced lush peninsula */}
        <path d="M0 345 C220 265 440 250 690 295 C920 335 1070 315 1200 285 L1200 415 L0 415 Z" fill="#598249" />
        <path d="M0 375 C210 315 470 310 730 345 C960 375 1100 355 1200 335 L1200 420 L0 420 Z" fill="#466F39" />

        {/* Autumn golden trees accenting the green (just like video!) */}
        {[
          { x: 180, y: 315, r: 34, c: '#E1B145' },
          { x: 245, y: 300, r: 42, c: '#CF9336' },
          { x: 960, y: 308, r: 38, c: '#D8A23C' },
          { x: 1030, y: 295, r: 48, c: '#8BA652' },
          { x: 870, y: 325, r: 32, c: '#E3B84E' },
        ].map((tr, i) => (
          <circle key={i} cx={tr.x} cy={tr.y} r={tr.r} fill={tr.c} fillOpacity="0.9" />
        ))}

        {/* Iconic tall Italian Cypress trees */}
        {[120, 152, 315, 342, 420, 745, 780, 825, 920, 1085, 1120].map((cx, i) => {
          const h = i % 3 === 0 ? 115 : i % 2 === 0 ? 94 : 78;
          const base = i % 2 === 0 ? 378 : 362;
          return (
            <ellipse key={cx} cx={cx} cy={base - h * 0.45} rx={i % 2 === 0 ? 12 : 10} ry={h * 0.55} fill="#2A4D2A" />
          );
        })}

        {/* Grand Cream-Ochre Villa perched over lake */}
        <g transform="translate(465, 215)">
          {/* Shadow */}
          <rect x="-12" y="138" width="295" height="24" rx="8" fill="#2B4828" fillOpacity="0.4" />
          {/* Side Wing Left */}
          <rect x="0" y="68" width="84" height="80" fill="#F2D79B" stroke="#AE884A" strokeWidth="1.5" />
          <polygon points="-8,70 42,42 92,70" fill="#C96B42" />
          {/* Side Wing Right */}
          <rect x="184" y="62" width="90" height="86" fill="#ECCF8F" stroke="#AE884A" strokeWidth="1.5" />
          <polygon points="176,64 229,34 282,64" fill="#BD5E38" />
          {/* Center Tower Mansion */}
          <rect x="74" y="34" width="122" height="116" fill="#FCEAC2" stroke="#AE884A" strokeWidth="1.8" />
          <polygon points="62,38 135,-4 208,38" fill="#C5623A" />
          {/* Upper Arched Windows */}
          {[94, 126, 158].map((wx) => (
            <g key={wx}>
              <path d={`M${wx} 82 L${wx} 62 A8 8 0 0 1 ${wx + 16} 62 L${wx + 16} 82 Z`} fill="#496859" />
              <rect x={wx - 4} y="62" width="4" height="20" fill="#5D8468" />
              <rect x={wx + 16} y="62" width="4" height="20" fill="#5D8468" />
            </g>
          ))}
          {/* Loggia Arches Ground Floor */}
          {[88, 122, 156].map((ax) => (
            <path key={`a-${ax}`} d={`M${ax} 148 L${ax} 112 A11 11 0 0 1 ${ax + 22} 112 L${ax + 22} 148 Z`} fill="#3E4E42" />
          ))}
          {/* Wing Windows */}
          {[18, 48].map((wx) => (
            <rect key={`lw-${wx}`} x={wx} y="92" width="16" height="26" rx="2" fill="#4E6D5D" />
          ))}
          {[206, 238].map((wx) => (
            <rect key={`rw-${wx}`} x={wx} y="88" width="16" height="26" rx="2" fill="#4E6D5D" />
          ))}
          {/* Terracotta stone balustrade overlooking water */}
          <rect x="-24" y="148" width="320" height="16" fill="#E6D8B8" stroke="#9B865B" strokeWidth="1.2" />
        </g>

        {/* Bright foreground greenery frames */}
        <path d="M0 390 Q80 350 185 385 Q280 355 375 398 L0 418 Z" fill="#3B6232" />
        <path d="M840 395 Q940 355 1045 385 Q1135 340 1200 370 L1200 420 L840 420 Z" fill="#345A2D" />
      </svg>

      {/* Foreground Lake Water + Shimmer + Bobbing Boat */}
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 right-0 h-[31%] w-full"
        aria-hidden="true"
      >
        <rect width="1200" height="180" fill="url(#waterGrad)" />
        {/* Villa water reflection */}
        <rect x="465" y="12" width="270" height="58" rx="18" fill="#FCE5B0" fillOpacity="0.22" />
        {/* Gentle animated water shimmer lines */}
        <g className="water-shimmer">
          <path d="M120 42 H290 M420 28 H620 M760 54 H960 M220 92 H410 M580 112 H810 M890 128 H1080 M95 142 H240" stroke="#D8F1FC" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
          <path d="M310 66 H480 M640 76 H770 M470 148 H660" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Tiny cute floating wooden boat drifting gently on the lake */}
      <div
        className="absolute bottom-[9%] right-[16%] sm:right-[24%] boat-bob will-change-transform drop-shadow-md"
        style={{ transform: `translate3d(-${boatShift * 0.6}px, 0, 0)` }}
      >
        <RivaBoatSVG size={78} />
      </div>
    </div>
  );
}

/* =====================================================================
   3D FLIPPABLE PLAYING CARD (Bride = Queen of Hearts, Groom = King of Hearts)
   ===================================================================== */
function PlayingCard3D({
  role,
  rank,
  name,
  monogram,
  photoSrc,
  note,
  accent,
  flipped,
  onToggle,
}) {
  const [imgErr, setImgErr] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const hasImg = Boolean(photoSrc && !imgErr);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 12 });
  };

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onToggle}
        onPointerMove={handleMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        aria-label={`${role} playing card — tap to flip`}
        className="group relative h-[325px] w-[228px] sm:h-[360px] sm:w-[252px] cursor-pointer focus:outline-none"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative h-full w-full transition-transform duration-700 will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
          }}
        >
          {/* FRONT FACE: Ornate Luxury Card Back with Q♥ / K♥ Corners */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-[20px] border border-[#D4E2EA] bg-[#FFFFFF] p-3 shadow-[0_18px_38px_rgba(45,86,112,0.14)]"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            {/* Top-left rank */}
            <div className="absolute left-3 top-2.5 flex flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-xl font-bold">{rank}</span>
              <span className="text-sm">♥</span>
            </div>
            {/* Bottom-right rotated rank */}
            <div className="absolute bottom-2.5 right-3 flex rotate-180 flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-xl font-bold">{rank}</span>
              <span className="text-sm">♥</span>
            </div>

            {/* Intricate Patterned Inner Card Frame */}
            <div
              className="relative flex h-[86%] w-[78%] flex-col items-center justify-center overflow-hidden rounded-[14px] border border-[#DFC994]"
              style={{
                background:
                  role === 'THE BRIDE'
                    ? 'repeating-linear-gradient(45deg, #EDF5FA 0px, #EDF5FA 8px, #FFFFFF 8px, #FFFFFF 16px)'
                    : 'repeating-linear-gradient(-45deg, #F6F1E4 0px, #F6F1E4 8px, #FFFFFF 8px, #FFFFFF 16px)',
              }}
            >
              <div className="absolute inset-2 rounded-[10px] border border-dashed border-[#8EB8D1]" />
              <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#D9C082] bg-[#FFFDF8] shadow-md transition-transform duration-300 group-hover:scale-105">
                <span className="font-serif-display text-5xl font-semibold leading-none" style={{ color: accent }}>
                  {monogram}
                </span>
              </div>
              <p className="relative z-10 mt-4 rounded-full bg-[#FFFFFF]/90 px-3 py-0.5 text-xs font-semibold text-[#567C94] shadow-sm">
                Tap to reveal
              </p>
            </div>
          </div>

          {/* BACK FACE: Reveals Bride / Groom Photo & Script Name */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-between rounded-[20px] border border-[#D4E2EA] bg-[#FFFDF9] p-3.5 shadow-[0_18px_38px_rgba(45,86,112,0.16)]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            {/* Corners */}
            <div className="absolute left-3 top-2.5 flex flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-lg font-bold">{rank}</span>
              <span className="text-xs">♥</span>
            </div>
            <div className="absolute bottom-2.5 right-3 flex rotate-180 flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-lg font-bold">{rank}</span>
              <span className="text-xs">♥</span>
            </div>

            <span className="mt-0.5 text-[11px] font-semibold tracking-[0.18em] text-[#6D8B9D]">
              {rank === 'Q' ? 'BRIDE' : 'GROOM'}
            </span>

            {/* Portrait Window */}
            <div className="relative my-2 h-[68%] w-[82%] overflow-hidden rounded-2xl border border-[#DFD2B2] bg-gradient-to-b from-[#EDF5FA] via-[#FAF6EE] to-[#F7ECE8]">
              {hasImg ? (
                <img
                  src={photoSrc}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgErr(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
                  {/* Artistic floral silhouette avatar */}
                  <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#FFFFFF]/80 shadow-sm">
                    <svg viewBox="0 0 80 80" className="h-16 w-16" fill="none" aria-hidden="true">
                      <circle cx="40" cy="30" r="14" fill={rank === 'Q' ? '#F1BFC3' : '#9CC4DC'} />
                      <path
                        d={rank === 'Q' ? 'M16 70 C18 48 62 48 64 70 Z' : 'M15 70 L28 48 L52 48 L65 70 Z'}
                        fill={rank === 'Q' ? '#E49DA3' : '#588EB0'}
                      />
                      <circle cx="40" cy="27" r="9" fill="#FFFDF6" fillOpacity="0.45" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-[#567A8E]">Add {name}&apos;s Photo</p>
                  <p className="mt-0.5 text-[10px] text-[#7F99A8]">in WEDDING_CONFIG</p>
                </div>
              )}
            </div>

            <div className="text-center pb-1">
              <p className="font-hand text-2xl font-bold leading-none" style={{ color: accent }}>
                {name}
              </p>
              <p className="mt-1 px-4 text-[11px] leading-snug text-[#687E8C]">{note}</p>
            </div>
          </div>
        </div>
      </button>

      <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold tracking-[0.22em] text-[#5B7789]">
        <span>{role}</span>
      </div>
    </div>
  );
}

/* =====================================================================
   ORDER OF THE DAY — STRIPED BG + SELF-DRAWING ROPE FRAME + TURTLE
   ===================================================================== */
function OrderOfTheDaySection({ onDownloadICS }) {
  const sectionRef = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDrawn(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.16 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-16 px-4 sm:px-6"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, #FBF9F2 0px, #FBF9F2 18px, #E6F1F8 18px, #E6F1F8 28px)',
      }}
    >
      <div className="relative mx-auto max-w-md sm:max-w-xl">
        {/* Card Container with animated hand-drawn coastal blue rope border */}
        <div className="relative rounded-[28px] bg-[#FCFBF7]/90 px-7 py-14 sm:px-12 sm:py-16 shadow-[0_14px_40px_rgba(52,102,135,0.08)]">
          {/* Self-drawing curlicue rope border SVG */}
          <svg
            viewBox="0 0 420 760"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="
                M 38 30
                C 95 16, 155 44, 210 26
                C 265 10, 325 42, 382 28
                C 406 22, 412 50, 392 56
                C 372 62, 372 34, 392 42
                C 404 95, 398 340, 400 704
                C 402 728, 374 736, 368 716
                C 362 696, 390 696, 382 716
                C 325 742, 265 712, 210 732
                C 155 748, 95 714, 38 730
                C 14 736, 8 708, 28 702
                C 48 696, 48 724, 28 716
                C 16 655, 22 410, 20 56
                C 18 32, 46 24, 52 44
                C 58 64, 30 64, 38 44
                Z
              "
              pathLength="100"
              stroke="#4D93BC"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 100,
                strokeDashoffset: drawn ? 0 : 100,
                transition: 'stroke-dashoffset 2.1s cubic-bezier(0.25, 0.85, 0.35, 1)',
              }}
            />
          </svg>

          {/* Left side watercolor lemons / yellow blossoms */}
          <svg
            viewBox="0 0 80 180"
            className="pointer-events-none absolute -left-5 top-[22%] w-16 sm:w-20 transition-all duration-700"
            style={{
              opacity: drawn ? 1 : 0,
              transform: drawn ? 'scale(1)' : 'scale(0.65)',
              transitionDelay: '900ms',
            }}
            fill="none"
            aria-hidden="true"
          >
            <path d="M22 140 C16 112 36 86 58 76" stroke="#6E9A74" strokeWidth="2.2" />
            <ellipse cx="44" cy="60" rx="14" ry="18" fill="#F7D560" transform="rotate(-18 44 60)" />
            <ellipse cx="26" cy="96" rx="12" ry="15" fill="#F2C849" transform="rotate(22 26 96)" />
            <path d="M40 94 C58 84 68 96 62 110 C48 110 42 104 40 94 Z" fill="#85AD82" />
            <g transform="translate(52, 42)">
              {[0, 72, 144, 216, 288].map((d) => (
                <ellipse key={d} cx="0" cy="-6" rx="4" ry="6" fill="#FFFFFF" stroke="#D7E4E8" strokeWidth="0.9" transform={`rotate(${d})`} />
              ))}
              <circle cx="0" cy="0" r="3" fill="#E8B94A" />
            </g>
            <g transform="translate(24, 134)">
              {[0, 72, 144, 216, 288].map((d) => (
                <ellipse key={d} cx="0" cy="-6" rx="4" ry="6" fill="#FCE085" transform={`rotate(${d})`} />
              ))}
              <circle cx="0" cy="0" r="2.6" fill="#CF8D2E" />
            </g>
          </svg>

          {/* Bottom-Right Blue Sea Turtle Motif (matches video frame 00:22–00:25) */}
          <svg
            viewBox="0 0 110 110"
            className="pointer-events-none absolute -bottom-4 -right-3 w-24 sm:w-28 transition-all duration-700"
            style={{
              opacity: drawn ? 1 : 0,
              transform: drawn ? 'scale(1) rotate(-8deg)' : 'scale(0.6) rotate(12deg)',
              transitionDelay: '1200ms',
            }}
            fill="none"
            aria-hidden="true"
          >
            {/* Seaweed sprigs */}
            <path d="M84 82 Q76 62 86 44 M94 86 Q98 68 90 54" stroke="#7BA693" strokeWidth="2.2" strokeLinecap="round" />
            {/* Tiny bubbles */}
            <circle cx="24" cy="28" r="3" stroke="#5EA1C8" strokeWidth="1.5" />
            <circle cx="34" cy="18" r="2" fill="#9FD0EC" />
            {/* Turtle Flippers & Head */}
            <ellipse cx="48" cy="34" rx="8" ry="10" fill="#7AB7DC" stroke="#2D6D95" strokeWidth="1.8" />
            <path d="M36 48 C18 40 10 52 24 62 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.8" />
            <path d="M62 48 C80 40 88 52 74 62 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.8" />
            <path d="M40 76 L32 90 L44 84 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.6" />
            <path d="M58 76 L66 90 L54 84 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.6" />
            {/* Shell */}
            <ellipse cx="49" cy="60" rx="18" ry="22" fill="#4E95BF" stroke="#275F84" strokeWidth="2" />
            <ellipse cx="49" cy="59" rx="10" ry="12" fill="#89C3E3" stroke="#275F84" strokeWidth="1.4" />
            <path d="M49 38 V47 M49 71 V82 M31 59 H39 M59 59 H67" stroke="#275F84" strokeWidth="1.3" />
            <circle cx="45" cy="31" r="1.4" fill="#1C4259" />
            <circle cx="51" cy="31" r="1.4" fill="#1C4259" />
          </svg>

          {/* Content Inside Rope Frame */}
          <div className="relative z-10 text-center">
            <h2 className="font-hand text-4xl sm:text-5xl font-bold text-[#3C88AE]">
              Order of the Day
            </h2>
            <p className="mt-1 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#6E8B9B]">
              {WEDDING_CONFIG.displayDate}
            </p>

            <div className="mt-8 space-y-7">
              {WEDDING_CONFIG.scheduleDays.map((day) => (
                <div key={day.dayLabel}>
                  <p className="mb-3 inline-block border-b border-[#D9C38F] pb-1 text-xs sm:text-sm font-semibold tracking-wide text-[#9A7A3A]">
                    {day.dayLabel}
                  </p>

                  <div className="space-y-4">
                    {day.items.map((ev) => (
                      <div
                        key={ev.id}
                        className="group rounded-2xl bg-[#FFFFFF]/75 px-4 py-3 border border-[#E5EFF5] transition hover:border-[#B6D4E6] hover:bg-[#FFFFFF]"
                      >
                        <div className="flex items-center justify-between gap-2 text-left">
                          <div>
                            <h3 className="font-hand text-2xl font-bold text-[#2F5E79] leading-tight">
                              {ev.title}
                            </h3>
                            <p className="text-xs text-[#647F8F] mt-0.5">
                              {ev.venue} · <span className="text-[#8B7A4A]">{ev.dress}</span>
                            </p>
                          </div>

                          <div className="flex flex-col items-end shrink-0">
                            <span className="rounded-full bg-[#EDF5FA] px-2.5 py-0.5 text-xs font-semibold text-[#3C7EA4]">
                              {ev.time}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDownloadICS(ev)}
                              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#608AA1] hover:text-[#2D6E94] cursor-pointer"
                            >
                              <Icon name="calendar" className="h-3 w-3" />
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   INTERACTIVE WATERCOLOR MAP SECTION (Matches video map + pin tap)
   ===================================================================== */
function VenueMapSection() {
  const [selectedId, setSelectedId] = useState(WEDDING_CONFIG.venues[0].id);
  const activeVenue =
    WEDDING_CONFIG.venues.find((v) => v.id === selectedId) || WEDDING_CONFIG.venues[0];

  return (
    <section className="relative bg-[#FBFBF8]/90 px-5 py-16 text-center">
      <div className="mx-auto max-w-md sm:max-w-lg">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7C98A8]">
          Find the Celebrations
        </p>
        <h2 className="mt-1 font-hand text-4xl font-bold text-[#3C88AE]">
          Wedding Venues
        </h2>

        {/* Hand-drawn Y-shaped lake map illustration */}
        <div className="relative mx-auto mt-7 aspect-[4/4.2] w-full max-w-[360px] overflow-hidden rounded-[28px] border border-[#DCE8EF] bg-[#F5F4EE] shadow-[0_16px_38px_rgba(48,96,128,0.1)]">
          <svg viewBox="0 0 360 380" className="h-full w-full" fill="none" aria-hidden="true">
            {/* Soft watercolor land patches */}
            <path d="M0 0 H360 V380 H0 Z" fill="#F6F5EF" />
            <ellipse cx="64" cy="95" rx="75" ry="60" fill="#EAECE1" />
            <ellipse cx="305" cy="285" rx="88" ry="70" fill="#E9ECE0" />
            {/* Iconic coastal Y-shaped Lake Water */}
            <path
              d="M170 20 C205 60 220 120 198 188 C184 228 158 295 142 365 L92 365 C106 300 132 238 148 190 C130 140 100 92 75 40 L118 22 C136 62 156 104 168 144 C174 102 162 60 142 20 Z"
              fill="#7FC1E6"
            />
            <path
              d="M198 188 C236 232 268 288 292 356 L246 365 C224 306 196 258 172 220 Z"
              fill="#7FC1E6"
            />
            {/* Delicate water shimmer */}
            <path d="M162 175 Q176 170 190 175 M138 258 Q154 252 168 258 M218 265 Q234 260 248 265" stroke="#DFF3FD" strokeWidth="2.5" strokeLinecap="round" />
            {/* Golden-brown dashed scenic road linking venues */}
            <path d="M244 106 Q205 145 186 168 Q150 218 122 266" stroke="#C8A565" strokeWidth="2" strokeDasharray="5 5" />
            {/* Tiny olive dots for trees */}
            {[
              [60, 140], [82, 210], [268, 178], [295, 140], [225, 315], [75, 315], [278, 72],
            ].map(([tx, ty], i) => (
              <circle key={i} cx={tx} cy={ty} r={6 + (i % 3) * 2} fill="#9DB68F" fillOpacity="0.6" />
            ))}
          </svg>

          {/* Interactive Red Map Pins */}
          {WEDDING_CONFIG.venues.map((v) => {
            const isSel = v.id === selectedId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedId(v.id)}
                style={{ left: `${v.x}%`, top: `${v.y}%` }}
                aria-label={`Select ${v.label}`}
                className="group absolute -translate-x-1/2 -translate-y-full cursor-pointer focus:outline-none"
              >
                {isSel && (
                  <span className="absolute left-1/2 top-3 -z-10 h-9 w-9 -translate-x-1/2 rounded-full bg-[#D64B46]/25 animate-ping" />
                )}
                <div
                  className={`flex flex-col items-center transition-transform duration-300 ${
                    isSel ? 'scale-125' : 'scale-100 hover:scale-110'
                  }`}
                >
                  <span className="mb-0.5 whitespace-nowrap rounded-full border border-[#D4E2EA] bg-[#FFFFFF]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#2E5D79] shadow-sm">
                    {v.label.split(' ')[0]}
                  </span>
                  <Icon
                    name="pin"
                    className={`h-7 w-7 drop-shadow ${isSel ? 'text-[#D64B46]' : 'text-[#4B8FB8]'}`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Venue Info Card + Google Maps Pill Button */}
        <div className="mt-6">
          <p className="font-hand text-2xl font-bold text-[#2F5E79]">
            {activeVenue.label}
          </p>
          <p className="text-xs font-semibold tracking-wide text-[#7E94A0] mt-0.5">
            {activeVenue.sub} · {activeVenue.address}
          </p>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${activeVenue.label}, ${activeVenue.address}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D4E2EA] bg-[#FFFFFF] px-6 py-2.5 text-sm font-semibold text-[#2E5D79] shadow-sm transition hover:-translate-y-0.5 hover:border-[#99C3DC] hover:shadow-md"
          >
            <Icon name="pin" className="h-4 w-4 text-[#D64B46]" />
            Open in Maps
          </a>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   FOOTER GRAND YELLOW HERITAGE VILLA (Matches video end card)
   ===================================================================== */
function GrandVillaFooter({ onReplay, onBurst }) {
  return (
    <footer className="relative overflow-hidden bg-[#274627] pt-14 text-center text-[#FFFDF8]">
      {/* Dark emerald canopy behind title */}
      <div className="relative z-10 px-5 pb-6">
        <h2 className="font-serif-display text-2xl sm:text-3xl tracking-[0.22em] font-semibold uppercase text-[#FFFDF7] drop-shadow">
          {WEDDING_CONFIG.groom} &amp; {WEDDING_CONFIG.bride}
        </h2>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E1ECD8]">
          Made with love
          <Icon name="heart" className="h-3.5 w-3.5 text-[#E5584F]" />
        </p>

        <div className="mt-4 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onBurst}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#96B992]/60 bg-[#FFFFFF]/10 px-4 py-1.5 text-xs font-semibold text-[#F4F8EF] backdrop-blur transition hover:bg-[#FFFFFF]/20 cursor-pointer"
          >
            <Icon name="sparkle" className="h-3.5 w-3.5 text-[#F6D377]" />
            Shower Petals
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#96B992]/60 bg-[#FFFFFF]/10 px-4 py-1.5 text-xs font-semibold text-[#F4F8EF] backdrop-blur transition hover:bg-[#FFFFFF]/20 cursor-pointer"
          >
            <Icon name="rotate" className="h-3.5 w-3.5" />
            Replay Intro
          </button>
        </div>
      </div>

      {/* Sunlit Yellow Palace Villa framed by lush green gardens */}
      <svg
        viewBox="0 0 900 320"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-56 sm:h-68 block"
        aria-hidden="true"
      >
        {/* Layered emerald garden hills */}
        <path d="M0 95 Q190 40 450 85 T900 70 L900 320 L0 320 Z" fill="#325930" />
        <path d="M0 150 Q220 90 450 130 T900 115 L900 320 L0 320 Z" fill="#3F6B36" />
        {/* Tall cypress flanking trees */}
        {[95, 138, 180, 725, 765, 810].map((cx, i) => (
          <ellipse key={cx} cx={cx} cy={140 + (i % 2) * 14} rx="18" ry="86" fill="#213D1F" />
        ))}
        {/* Sunlit Yellow Palace Facade */}
        <g transform="translate(260, 48)">
          {/* Terracotta Hipped Roof */}
          <polygon points="-14,48 48,14 332,14 394,48" fill="#B86238" />
          {/* Main Building */}
          <rect x="0" y="48" width="380" height="202" fill="#F5CB54" stroke="#B68A2D" strokeWidth="2" />
          {/* Subtle Architectural pilasters */}
          {[76, 152, 228, 304].map((px) => (
            <rect key={px} x={px} y="48" width="8" height="202" fill="#E8B93F" />
          ))}
          {/* Upper Floor Shuttered Windows */}
          {[28, 104, 180, 256, 332].map((wx) => (
            <g key={`u-${wx}`}>
              <rect x={wx} y="76" width="24" height="44" rx="2" fill="#5A6F50" />
              <rect x={wx + 4} y="80" width="16" height="36" fill="#FFF1BF" fillOpacity="0.4" />
            </g>
          ))}
          {/* Ground Floor Arched Doorways */}
          {[28, 104, 180, 256, 332].map((wx) => (
            <path key={`g-${wx}`} d={`M${wx} 214 L${wx} 166 A12 12 0 0 1 ${wx + 24} 166 L${wx + 24} 214 Z`} fill="#495A42" />
          ))}
          {/* Warm stone terrace */}
          <rect x="-24" y="214" width="428" height="20" fill="#EAD7B0" />
        </g>
        {/* Foreground lush shrubs */}
        <path d="M0 245 Q120 190 250 240 Q450 220 650 245 Q780 195 900 235 L900 320 L0 320 Z" fill="#4A7A3A" />
        <path d="M0 278 Q180 240 420 282 T900 264 L900 320 L0 320 Z" fill="#32572B" />
      </svg>
    </footer>
  );
}

/* =====================================================================
   MAIN APP COMPONENT
   ===================================================================== */
export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [toast, setToast] = useState('');

  /* Playing Card 3D Flip States */
  const [brideFlipped, setBrideFlipped] = useState(false);
  const [groomFlipped, setGroomFlipped] = useState(false);

  /* Countdown Timer */
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });

  /* RSVP State */
  const [attending, setAttending] = useState('yes');
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestCount, setGuestCount] = useState('2');
  const [selectedEvents, setSelectedEvents] = useState(() => ALL_EVENTS.map((e) => e.id));
  const [guestNote, setGuestNote] = useState('');
  const [wishes, setWishes] = useState(() => {
    try {
      const saved = localStorage.getItem('sy_video_rsvp_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const config = useMemo(() => WEDDING_CONFIG, []);

  /* Inject Edu SA Hand + Cormorant Garamond cleanly (no Vite CSS warning) */
  useEffect(() => {
    const id = 'sy-wedding-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Edu+SA+Hand:wght@400..700&display=swap';
      document.head.appendChild(link);
    }
    document.title = `${config.groom} & ${config.bride} — Wedding Invitation`;
  }, [config.groom, config.bride]);

  /* Auto-dismiss boat loader smoothly after ~1.6s (user can also tap immediately) */
  useEffect(() => {
    if (introDone) return;
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => setIntroFading(true), 1500);
    const t2 = setTimeout(() => {
      setIntroDone(true);
      document.body.style.overflow = '';
    }, 2150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
  }, [introDone]);

  /* Lightweight throttled scroll tracking for hero parallax */
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Countdown tick */
  useEffect(() => {
    const target = new Date(config.weddingISO).getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [config.weddingISO]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  const triggerCelebration = useCallback(() => {
    setBurstKey((k) => k + 1);
    if (soundOn) playChime();
  }, [soundOn]);

  const handleSkipIntro = () => {
    setIntroFading(true);
    if (soundOn) playChime();
    setTimeout(() => {
      setIntroDone(true);
      setBurstKey((k) => k + 1);
    }, 450);
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIntroFading(false);
    setIntroDone(false);
  };

  const toggleEventCheck = (id) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRSVPSubmit = (e) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    if (!cleanName) {
      showToast('Please apna naam enter karein.');
      return;
    }
    const entry = {
      id: Date.now(),
      name: cleanName,
      attending,
      guests: attending === 'yes' ? guestCount : '0',
      eventsCount: attending === 'yes' ? selectedEvents.length : 0,
      note: guestNote.trim() || `Wishing ${config.groom} & ${config.bride} endless happiness!`,
    };
    const updated = [entry, ...wishes].slice(0, 10);
    setWishes(updated);
    try {
      localStorage.setItem('sy_video_rsvp_v1', JSON.stringify(updated));
    } catch {
      /* ignore quota */
    }
    setGuestName('');
    setGuestContact('');
    setGuestNote('');
    triggerCelebration();
    showToast('Shukriya! Aapka RSVP save ho gaya.');
  };

  return (
    <div className="wedding-app relative min-h-[100dvh] overflow-x-clip bg-[#FBFBF8] text-[#2E4D60]">
      <style>{`
        html {
          scroll-behavior: smooth;
          background-color: #FBFBF8;
        }
        .font-hand {
          font-family: 'Edu SA Hand', cursive !important;
        }
        .font-serif-display {
          font-family: 'Cormorant Garamond', Georgia, serif !important;
        }
        .wedding-app {
          font-family: 'Edu SA Hand', cursive;
        }
        @keyframes boatBob {
          0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
          50% { transform: translateY(-6px) rotate(1.5deg); }
        }
        @keyframes shimmerWave {
          0%, 100% { opacity: 0.45; transform: translateX(0px); }
          50% { opacity: 0.85; transform: translateX(8px); }
        }
        @keyframes loaderBar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .boat-bob {
          animation: boatBob 3.4s ease-in-out infinite;
        }
        .water-shimmer {
          animation: shimmerWave 4.2s ease-in-out infinite;
        }
        .loader-fill {
          transform-origin: left center;
          animation: loaderBar 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Optimized 3D Ambient Background */}
      <AmbientThreeCanvas />

      {/* Celebratory Petal Burst Canvas */}
      <CelebrationCanvas burstKey={burstKey} />

      {/* Discreet Corner Sound Button */}
      {introDone && (
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute chimes' : 'Enable chimes'}
          className="fixed bottom-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2EA] bg-[#FFFFFF]/90 text-[#3C7EA4] shadow-md backdrop-blur transition hover:scale-105 cursor-pointer"
        >
          <Icon name={soundOn ? 'sound-on' : 'sound-off'} className="h-4 w-4" />
        </button>
      )}

      {/* Toast Message */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C6DCE8] bg-[#FFFFFF]/95 px-5 py-2 text-sm font-semibold text-[#2E5D79] shadow-lg backdrop-blur">
          {toast}
        </div>
      )}

      {/* =========================================================
          LOADER INTRO (Matches video 00:00 – 00:04 Bobbing Boat)
          ========================================================= */}
      {!introDone && (
        <div
          onClick={handleSkipIntro}
          className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#FBFBF8] transition-opacity duration-500 ${
            introFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="boat-bob">
            <RivaBoatSVG size={112} />
          </div>
          <p className="mt-4 font-hand text-xl font-semibold text-[#3C88AE]">
            {config.groom} &amp; {config.bride}
          </p>
          <p className="mt-1 text-xs tracking-[0.2em] uppercase text-[#7C97A7]">
            Setting sail to forever
          </p>
          <div className="mt-5 h-1 w-36 overflow-hidden rounded-full bg-[#E5EFF5]">
            <div className="loader-fill h-full w-full rounded-full bg-gradient-to-r from-[#56A0C9] via-[#E8BA55] to-[#D95B55]" />
          </div>
          <span className="mt-5 text-[11px] text-[#8EA5B3]">Tap anywhere to open</span>
        </div>
      )}

      {/* =========================================================
          SEAMLESS VERTICAL EXPERIENCE (No Header / No Tab Clutter)
          ========================================================= */}
      <main className="relative z-10 w-full">
        {/* ---------- 1. HERO SECTION (Monogram + Villa Scene) ---------- */}
        <section className="relative flex min-h-[100dvh] flex-col justify-between bg-[#FBFBF8]/80 pt-10 sm:pt-14">
          <div className="relative z-10 px-5 text-center">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#7E98A7]">
              With the blessings of our families
            </p>

            <div className="mt-3">
              <HeroMonogramSVG left={config.monogramLeft} right={config.monogramRight} />
            </div>

            <h1 className="font-serif-display text-2xl sm:text-4xl font-semibold tracking-[0.2em] uppercase text-[#2E5D79]">
              {config.groom} &amp; {config.bride}
            </h1>

            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#6C899A]">
              {config.displayDate} · {config.city}
            </p>

            {/* Compact Live Countdown */}
            <div className="mx-auto mt-5 inline-flex items-center gap-3.5 sm:gap-5 rounded-full border border-[#DCE8EF] bg-[#FFFFFF]/85 px-5 py-2 shadow-sm backdrop-blur-sm">
              {[
                { k: 'D', v: countdown.d },
                { k: 'H', v: countdown.h },
                { k: 'M', v: countdown.m },
                { k: 'S', v: countdown.s },
              ].map((it) => (
                <div key={it.k} className="flex items-baseline gap-0.5">
                  <span className="font-serif-display text-lg sm:text-xl font-bold text-[#2F6280]">
                    {String(it.v).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-semibold text-[#849EAC]">{it.k}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Full-bleed parallax lakeside villa illustration */}
          <div className="mt-6">
            <HeroVillaScene scrollY={scrollY} />
          </div>
        </section>

        {/* ---------- 2. 3D FLIPPABLE PLAYING CARDS SECTION ---------- */}
        <section className="relative bg-[#FBFBF8]/88 px-5 py-20 text-center">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7D99A8]">
              Meet the Couple
            </p>
            <p className="mt-1 font-hand text-xl text-[#4E83A3]">
              Tap each card to flip in 3D
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-8 sm:flex-row sm:gap-12">
              <PlayingCard3D
                role="THE BRIDE"
                rank="Q"
                name={config.bride}
                monogram={config.monogramRight}
                photoSrc={config.bridePhoto}
                note={config.brideNote}
                accent="#3C88AE"
                flipped={brideFlipped}
                onToggle={() => {
                  setBrideFlipped((f) => !f);
                  triggerCelebration();
                }}
              />

              {/* Centered Heart Seal Crest (matches video between cards) */}
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DFCCA0] bg-[#FFFDF7] text-[#C89B54] shadow-sm">
                <Icon name="heart" className="h-5 w-5 text-[#D64B46]" />
              </div>

              <PlayingCard3D
                role="THE GROOM"
                rank="K"
                name={config.groom}
                monogram={config.monogramLeft}
                photoSrc={config.groomPhoto}
                note={config.groomNote}
                accent="#2F5E79"
                flipped={groomFlipped}
                onToggle={() => {
                  setGroomFlipped((f) => !f);
                  triggerCelebration();
                }}
              />
            </div>
          </div>
        </section>

        {/* ---------- 3. STRIPED ORDER OF THE DAY + ROPE FRAME ---------- */}
        <OrderOfTheDaySection
          onDownloadICS={(ev) => {
            downloadEventICS(ev, config.groom, config.bride);
            showToast(`${ev.title} calendar mein save ho gaya!`);
          }}
        />

        {/* ---------- 4. INTERACTIVE WATERCOLOR MAP ---------- */}
        <VenueMapSection />

        {/* ---------- 5. RSVP SECTION (Matches video 00:34 – 00:38) ---------- */}
        <section className="relative bg-[#FBFBF8]/92 px-5 pb-20 pt-8">
          <div className="mx-auto max-w-md sm:max-w-lg">
            {/* Header with round boat stamp on left */}
            <div className="flex items-center justify-center gap-4 text-left">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D4E2EA] bg-[#EDF5FA] shadow-sm">
                <RivaBoatSVG size={48} />
              </div>
              <div>
                <h2 className="font-hand text-4xl font-bold leading-none text-[#3C88AE]">
                  RSVP
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#698393]">
                  Kindly confirm your attendance before 10 Feb 2027
                </p>
              </div>
            </div>

            <form
              onSubmit={handleRSVPSubmit}
              className="mt-7 space-y-5 rounded-[26px] border border-[#DCE8EF] bg-[#FFFFFF]/90 p-6 sm:p-8 shadow-[0_14px_34px_rgba(48,96,128,0.08)]"
            >
              {/* Radio yes / no */}
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-[#4D6D80]">
                  Will you attend?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { val: 'yes', label: "Yes, I'll be there" },
                    { val: 'no', label: 'Sending wishes' },
                  ].map((opt) => (
                    <label
                      key={opt.val}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                        attending === opt.val
                          ? 'border-[#4D93BC] bg-[#EDF6FB] text-[#2B6689]'
                          : 'border-[#DCE8EF] bg-[#FAFBFD] text-[#6E8695]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="attending"
                        value={opt.val}
                        checked={attending === opt.val}
                        onChange={() => setAttending(opt.val)}
                        className="sr-only"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4D6D80]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g., Rohit Sharma"
                    className="w-full rounded-xl border border-[#D4E2EA] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#2A4C61] placeholder-[#94AAB7] focus:border-[#4D93BC] focus:outline-none focus:ring-2 focus:ring-[#D7EAF5]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4D6D80]">
                    Phone / Email
                  </label>
                  <input
                    type="text"
                    value={guestContact}
                    onChange={(e) => setGuestContact(e.target.value)}
                    placeholder="+91 98XXXXXX"
                    className="w-full rounded-xl border border-[#D4E2EA] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#2A4C61] placeholder-[#94AAB7] focus:border-[#4D93BC] focus:outline-none focus:ring-2 focus:ring-[#D7EAF5]"
                  />
                </div>
              </div>

              {attending === 'yes' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#4D6D80]">
                      Number of Guests
                    </label>
                    <select
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="w-full rounded-xl border border-[#D4E2EA] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#2A4C61] focus:border-[#4D93BC] focus:outline-none focus:ring-2 focus:ring-[#D7EAF5]"
                    >
                      {['1', '2', '3', '4', '5+'].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === '1' ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#4D6D80]">
                      Confirm celebrations you&apos;ll attend:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {ALL_EVENTS.map((ev) => {
                        const checked = selectedEvents.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => toggleEventCheck(ev.id)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                              checked
                                ? 'border-[#5CA2CA] bg-[#EEF7FC] text-[#286387]'
                                : 'border-[#E0EBF1] bg-[#FFFFFF] text-[#7A909D]'
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                checked
                                  ? 'border-[#3C88AE] bg-[#3C88AE] text-white'
                                  : 'border-[#C7DAE5]'
                              }`}
                            >
                              {checked && <Icon name="check" className="h-3 w-3" />}
                            </span>
                            <span className="truncate">{ev.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4D6D80]">
                  Message for {config.groom} &amp; {config.bride}
                </label>
                <textarea
                  rows="3"
                  value={guestNote}
                  onChange={(e) => setGuestNote(e.target.value)}
                  placeholder="Write your blessings or warm wishes..."
                  className="w-full resize-none rounded-xl border border-[#D4E2EA] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#2A4C61] placeholder-[#94AAB7] focus:border-[#4D93BC] focus:outline-none focus:ring-2 focus:ring-[#D7EAF5]"
                />
              </div>

              <button
                type="submit"
                className="relative flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#58A3CD] to-[#3B84AD] px-6 py-3.5 text-sm font-bold tracking-[0.14em] uppercase text-[#FFFFFF] shadow-[0_10px_24px_rgba(60,136,174,0.28)] transition hover:brightness-105 active:scale-[0.99] cursor-pointer"
              >
                <Icon name="check" className="h-4 w-4" />
                Send RSVP
              </button>
            </form>

            {wishes.length > 0 && (
              <div className="mt-8 space-y-3">
                <p className="text-center font-hand text-2xl font-bold text-[#3C88AE]">
                  Recent Wishes
                </p>
                {wishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-[#DCE8EF] bg-[#FFFFFF]/88 px-4 py-3 text-sm shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#2F5E79]">{w.name}</span>
                      <span className="rounded-full bg-[#EDF5FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B80A7]">
                        {w.attending === 'yes'
                          ? `Attending · ${w.guests} (${w.eventsCount} events)`
                          : 'Warm Wishes'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#647E8E]">{w.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ---------- 6. GRAND YELLOW HERITAGE VILLA FOOTER ---------- */}
        <GrandVillaFooter onReplay={handleReplay} onBurst={triggerCelebration} />
      </main>
    </div>
  );
}