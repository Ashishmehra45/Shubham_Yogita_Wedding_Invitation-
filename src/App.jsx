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
          flowerColor: '#F3B7B9',
          flowerCenter: '#F6D57C',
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
          flowerColor: '#F9D66A',
          flowerCenter: '#D6892B',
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
          flowerColor: '#B8D9B5',
          flowerCenter: '#E8C15D',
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
          flowerColor: '#A9D2EC',
          flowerCenter: '#F7D67C',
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
          flowerColor: '#EF9FA8',
          flowerCenter: '#F8DA85',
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
          flowerColor: '#DAC7EE',
          flowerCenter: '#F4D584',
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

const ROPE_BORDER_PATH =
  'M 38 30 C 95 16, 155 44, 210 26 C 265 10, 325 42, 382 28 C 406 22, 412 50, 392 56 C 372 62, 372 34, 392 42 C 404 95, 398 340, 400 704 C 402 728, 374 736, 368 716 C 362 696, 390 696, 382 716 C 325 742, 265 712, 210 732 C 155 748, 95 714, 38 730 C 14 736, 8 708, 28 702 C 48 696, 48 724, 28 716 C 16 655, 22 410, 20 56 C 18 32, 46 24, 52 44 C 58 64, 30 64, 38 44 Z';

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
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    const now = ctx.currentTime;
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.085);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.036, now + idx * 0.085 + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 1.0);
    });
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, 1600);
  } catch {
    /* ignore blocked audio */
  }
}

/* =====================================================================
   MINIMAL INLINE ICONS & FLOWERS (Zero lucide-react dependency)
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
    case 'down':
      return (
        <svg {...props}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    default:
      return null;
  }
};

function MiniBloomSVG({ color = '#F3B7B9', center = '#F7D560', size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((d) => (
        <ellipse
          key={d}
          cx="32"
          cy="17"
          rx="8.5"
          ry="13"
          fill={color}
          fillOpacity="0.95"
          transform={`rotate(${d} 32 32)`}
        />
      ))}
      {[30, 90, 150, 210, 270, 330].map((d) => (
        <ellipse
          key={`i-${d}`}
          cx="32"
          cy="22"
          rx="5"
          ry="8.5"
          fill="#FFFFFF"
          fillOpacity="0.28"
          transform={`rotate(${d} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="7.5" fill={center} />
      <circle cx="30" cy="30" r="2.6" fill="#FFFDF6" fillOpacity="0.85" />
    </svg>
  );
}

/* =====================================================================
   SCROLL-DRIVEN REVEAL HELPER (Smooth spring-like entrance)
   ===================================================================== */
function Reveal({ children, delay = 0, className = '', yOffset = 34 }) {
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
      { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0,0,0) scale(1)' : `translate3d(0,${yOffset}px,0) scale(0.96)`,
        transition: `opacity 0.78s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 0.78s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}

/* =====================================================================
   OPTIMIZED THREE.JS 3D GARDEN SCENE (Spinning Full Flowers + Petals + Bokeh)
   ===================================================================== */
function buildLayeredFlowerGeometry() {
  const positions = [];
  const addPetal = (angle, rMid, rTip, halfWidth, zLift, zMid) => {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const cL = Math.cos(angle - halfWidth);
    const sL = Math.sin(angle - halfWidth);
    const cR = Math.cos(angle + halfWidth);
    const sR = Math.sin(angle + halfWidth);

    const b = [0, 0, zLift - 0.015];
    const l = [cL * rMid, sL * rMid, zMid];
    const r = [cR * rMid, sR * rMid, zMid];
    const t = [ca * rTip, sa * rTip, zLift + 0.02];

    positions.push(...b, ...l, ...t);
    positions.push(...b, ...t, ...r);
  };

  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    addPetal(a, 0.145, 0.255, 0.44, 0, 0.06);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 + Math.PI / 5;
    addPetal(a, 0.095, 0.17, 0.42, 0.045, 0.085);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function createGlowTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 248, 214, 1)');
  g.addColorStop(0.35, 'rgba(248, 210, 118, 0.65)');
  g.addColorStop(1, 'rgba(248, 210, 118, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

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

    const isMobile = window.innerWidth < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 45);
    camera.position.set(0, 0, 9.2);

    scene.add(new THREE.AmbientLight('#FFFDF8', 1.25));
    const keyLight = new THREE.DirectionalLight('#FFEEDB', 1.0);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);
    scene.add(new THREE.HemisphereLight('#EAF5FC', '#F8DFD6', 0.72));

    /* Layer 1: Interlocking 3D Gold + Coastal Blue Halo Rings */
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.2, -3.2);
    scene.add(ringGroup);

    const ringGeo = new THREE.TorusGeometry(2.5, 0.022, 12, 72);
    const ringMatBlue = new THREE.MeshStandardMaterial({
      color: '#5CA2CC',
      metalness: 0.4,
      roughness: 0.3,
      transparent: true,
      opacity: 0.22,
    });
    const ringMatGold = new THREE.MeshStandardMaterial({
      color: '#DAB464',
      metalness: 0.6,
      roughness: 0.25,
      transparent: true,
      opacity: 0.28,
    });
    const r1 = new THREE.Mesh(ringGeo, ringMatBlue);
    r1.rotation.set(0.35, 0.25, 0);
    const r2 = new THREE.Mesh(ringGeo, ringMatGold);
    r2.scale.setScalar(0.8);
    r2.rotation.set(-0.35, -0.45, 0.4);
    const r3 = new THREE.Mesh(ringGeo, ringMatBlue);
    r3.scale.setScalar(1.18);
    r3.rotation.set(0.75, 0.1, -0.2);
    ringGroup.add(r1, r2, r3);

    /* Layer 2: 3D Instanced MULTI-LAYERED SPINNING FULL FLOWERS + Golden Centers */
    const flowerCount = isMobile ? 22 : 38;
    const flowerGeo = buildLayeredFlowerGeometry();
    const flowerMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);

    const centerGeo = new THREE.OctahedronGeometry(0.062, 0);
    const centerMat = new THREE.MeshStandardMaterial({
      color: '#F5C445',
      roughness: 0.32,
      metalness: 0.3,
    });
    const centerMesh = new THREE.InstancedMesh(centerGeo, centerMat, flowerCount);

    const flowerPalette = [
      '#F4A7AE',
      '#F9D66A',
      '#8DC5E6',
      '#FFF9EC',
      '#EE8B84',
      '#D6BFEF',
      '#F5C0C6',
    ];
    const tmpColor = new THREE.Color();
    const flowers = [];

    for (let i = 0; i < flowerCount; i++) {
      tmpColor.set(flowerPalette[i % flowerPalette.length]);
      flowerMesh.setColorAt(i, tmpColor);
      flowers.push({
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 11,
        z: (Math.random() - 0.5) * 5 - 1.2,
        vy: 0.0045 + Math.random() * 0.006,
        vxDrift: (Math.random() - 0.5) * 0.004,
        sway: 0.35 + Math.random() * 0.65,
        freq: 0.55 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() - 0.5) * 0.018,
        vry: (Math.random() - 0.5) * 0.02,
        vrz: (Math.random() - 0.5) * 0.028,
        s: 0.72 + Math.random() * 0.85,
      });
    }
    if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
    scene.add(flowerMesh, centerMesh);

    /* Layer 3: 3D Instanced Tumbling Individual Petals */
    const petalCount = isMobile ? 42 : 72;
    const petalGeo = new THREE.PlaneGeometry(0.18, 0.28, 2, 2);
    const pAttr = petalGeo.attributes.position;
    for (let i = 0; i < pAttr.count; i++) {
      const px = pAttr.getX(i);
      const py = pAttr.getY(i);
      pAttr.setZ(i, -(px * px * 2.8) + py * 0.2);
    }
    petalGeo.computeVertexNormals();

    const petalMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.66,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    const petalPalette = ['#F6B8C0', '#9DD0EC', '#FBE086', '#FFFFFF', '#B7D9B4', '#E58F89'];
    const petals = [];
    for (let i = 0; i < petalCount; i++) {
      tmpColor.set(petalPalette[i % petalPalette.length]);
      petalMesh.setColorAt(i, tmpColor);
      petals.push({
        x: (Math.random() - 0.5) * 14,
        y: (Math.random() - 0.5) * 11,
        z: (Math.random() - 0.5) * 4.5 - 0.8,
        vy: 0.0065 + Math.random() * 0.0085,
        sway: 0.3 + Math.random() * 0.7,
        freq: 0.6 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        vrx: (Math.random() - 0.5) * 0.032,
        vry: (Math.random() - 0.5) * 0.028,
        s: 0.5 + Math.random() * 0.75,
      });
    }
    if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
    scene.add(petalMesh);

    /* Layer 4: Floating Golden Glow Bokeh Particles */
    const sparkCount = isMobile ? 38 : 66;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkSpeed = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 14;
      sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
      sparkSpeed[i] = 0.004 + Math.random() * 0.008;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const glowTex = createGlowTexture();
    const sparkMat = new THREE.PointsMaterial({
      size: isMobile ? 0.32 : 0.38,
      map: glowTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparks);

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
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.6;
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
      const dt = Math.min((now - last) / 16.67, 2.2);
      last = now;
      const t = now * 0.001;

      scrollLerp += (targetScroll - scrollLerp) * 0.06;

      /* Subtle camera sway reacting to pointer & scroll */
      camera.position.x += (pointerX * 0.55 - camera.position.x) * 0.04;
      camera.position.y += (-pointerY * 0.35 - scrollLerp * 0.45 - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollLerp * 0.4, -1.5);

      ringGroup.rotation.y = t * 0.22 + scrollLerp * 2.4;
      ringGroup.rotation.x = Math.sin(t * 0.35) * 0.16 + scrollLerp * 0.6;
      r3.rotation.z = -t * 0.26;
      ringGroup.position.y = 0.2 - scrollLerp * 1.1;

      /* Animate 3D spinning full flowers */
      for (let i = 0; i < flowerCount; i++) {
        const f = flowers[i];
        f.y -= f.vy * dt;
        f.x += f.vxDrift * dt;
        f.rx += f.vrx * dt;
        f.ry += f.vry * dt;
        f.rz += f.vrz * dt;
        if (f.y < -6.2) {
          f.y = 6.2;
          f.x = (Math.random() - 0.5) * 14;
        }
        if (f.x > 7.6) f.x = -7.6;
        if (f.x < -7.6) f.x = 7.6;
        const pulse = f.s * (1 + Math.sin(t * 1.8 + f.phase) * 0.08);
        dummy.position.set(f.x + Math.sin(t * f.freq + f.phase) * f.sway, f.y, f.z);
        dummy.rotation.set(f.rx, f.ry, f.rz);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        flowerMesh.setMatrixAt(i, dummy.matrix);
        centerMesh.setMatrixAt(i, dummy.matrix);
      }
      flowerMesh.instanceMatrix.needsUpdate = true;
      centerMesh.instanceMatrix.needsUpdate = true;

      /* Animate tumbling petals */
      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        p.y -= p.vy * dt;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        if (p.y < -6.2) {
          p.y = 6.2;
          p.x = (Math.random() - 0.5) * 14;
        }
        dummy.position.set(p.x + Math.sin(t * p.freq + p.phase) * p.sway, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      /* Animate rising golden sparkles */
      const spArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        spArr[i * 3 + 1] += sparkSpeed[i] * dt;
        spArr[i * 3] += Math.sin(t + i) * 0.0025;
        if (spArr[i * 3 + 1] > 6.2) {
          spArr[i * 3 + 1] = -6.0;
          spArr[i * 3] = (Math.random() - 0.5) * 14;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;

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
      flowerGeo.dispose();
      flowerMat.dispose();
      centerGeo.dispose();
      centerMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}

/* =====================================================================
   IMPERATIVE FLOWER FOUNTAIN & TAP-BURST CANVAS (Zero React Re-renders!)
   ===================================================================== */
function CelebrationCanvas({ apiRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = [];
    const maxParticles = 360;
    const flowerThemes = [
      { p: '#F4A9B0', c: '#F7D560' },
      { p: '#F9D66A', c: '#D6892B' },
      { p: '#91C8E8', c: '#FFF5CC' },
      { p: '#FFFDF6', c: '#E7BE54' },
      { p: '#EE8B84', c: '#FCE08A' },
      { p: '#DCC6F2', c: '#F7DC88' },
      { p: '#B5DBB2', c: '#F5D678' },
    ];
    let rafId = 0;

    const drawLoop = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.age += 1;
        if (pt.age < 0) continue;

        pt.vx *= pt.drag;
        pt.vy += pt.g;
        pt.x += pt.vx + Math.sin(pt.age * pt.swayFreq) * pt.swayAmp;
        pt.y += pt.vy;
        pt.rot += pt.vr;

        if (pt.life && pt.age > pt.life) {
          pt.alpha -= 0.032;
        } else if (pt.y > h - 90) {
          pt.alpha = Math.max(0, 1 - (pt.y - (h - 90)) / 120);
        }

        if (pt.alpha <= 0.02 || pt.y > h + 70) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);

        if (pt.kind === 'blossom') {
          ctx.fillStyle = pt.p;
          for (let k = 0; k < 5; k++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -pt.size * 0.54, pt.size * 0.36, pt.size * 0.58, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = pt.c;
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === 'heart') {
          const s = pt.size * 0.72;
          ctx.fillStyle = pt.p;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.5);
          ctx.bezierCurveTo(-s, -s * 0.25, -s * 0.9, -s, 0, -s * 0.35);
          ctx.bezierCurveTo(s * 0.9, -s, s, -s * 0.25, 0, s * 0.5);
          ctx.fill();
        } else if (pt.kind === 'leaf') {
          ctx.fillStyle = '#7AA67D';
          ctx.beginPath();
          ctx.moveTo(0, -pt.size);
          ctx.quadraticCurveTo(pt.size * 0.65, 0, 0, pt.size);
          ctx.quadraticCurveTo(-pt.size * 0.65, 0, 0, -pt.size);
          ctx.fill();
        } else {
          ctx.fillStyle = pt.p;
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size * 0.45, pt.size * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(drawLoop);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(drawLoop);
    };

    const pushParticle = (pt) => {
      if (particles.length >= maxParticles) particles.shift();
      particles.push(pt);
    };

    const api = {
      /* Giant multi-source Phoolon Ka Fawwara! */
      shower(intensity = 'mega') {
        const count =
          intensity === 'mega' ? (w < 640 ? 130 : 210) : w < 640 ? 60 : 95;
        for (let i = 0; i < count; i++) {
          const lane = i % 4;
          const theme = flowerThemes[Math.floor(Math.random() * flowerThemes.length)];
          const isFountain = lane < 2;
          const startX =
            lane === 0
              ? w * 0.18 + (Math.random() - 0.5) * 80
              : lane === 1
              ? w * 0.82 + (Math.random() - 0.5) * 80
              : w * 0.5 + (Math.random() - 0.5) * 140;
          const startY = isFountain ? h + 15 : -20;
          const vx = isFountain
            ? (lane === 0 ? 1 : -1) * (1.8 + Math.random() * 5.2)
            : (Math.random() - 0.5) * (w < 640 ? 9 : 14);
          const vy = isFountain
            ? -(10 + Math.random() * (w < 640 ? 7.5 : 10.5))
            : -(0.5 + Math.random() * 3.5);
          const r = Math.random();
          const kind = r < 0.42 ? 'blossom' : r < 0.7 ? 'petal' : r < 0.88 ? 'heart' : 'leaf';
          pushParticle({
            x: startX,
            y: startY,
            vx,
            vy,
            g: isFountain ? 0.165 + Math.random() * 0.045 : 0.088 + Math.random() * 0.04,
            drag: 0.991,
            swayFreq: 0.025 + Math.random() * 0.03,
            swayAmp: 0.6 + Math.random() * 1.4,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.13,
            age: -Math.floor(Math.random() * 20),
            size: kind === 'blossom' ? 9 + Math.random() * 10 : 7 + Math.random() * 8,
            kind,
            p: kind === 'heart' && i % 3 === 0 ? '#D9514C' : theme.p,
            c: theme.c,
            alpha: 1,
          });
        }
        ensureLoop();
      },
      /* Cute radial flower burst at any tap or card flip coordinate */
      pop(x, y, count = 10) {
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const speed = 2.2 + Math.random() * 3.8;
          const theme = flowerThemes[Math.floor(Math.random() * flowerThemes.length)];
          pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.4,
            g: 0.11,
            drag: 0.96,
            swayFreq: 0.05,
            swayAmp: 0.4,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.16,
            age: 0,
            life: 44 + Math.floor(Math.random() * 24),
            size: 6 + Math.random() * 6,
            kind: i % 3 === 0 ? 'blossom' : i % 3 === 1 ? 'heart' : 'petal',
            p: theme.p,
            c: theme.c,
            alpha: 1,
          });
        }
        ensureLoop();
      },
    };

    if (apiRef) apiRef.current = api;
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (apiRef) apiRef.current = null;
    };
  }, [apiRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}

/* =====================================================================
   AMBIENT FLAPPING BUTTERFLIES & DRIFTING CORNER FLORAL GARLANDS
   ===================================================================== */
function LivingFloralAtmosphere() {
  const butterflies = [
    { top: '24%', color: '#83BFE2', dur: '17s', delay: '0s', scale: 0.95 },
    { top: '58%', color: '#F2ABB2', dur: '21s', delay: '5s', scale: 0.85 },
    { top: '76%', color: '#F7D560', dur: '19s', delay: '9s', scale: 0.78 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {/* Swaying hanging mini floral garlands framing top viewport corners */}
      <svg
        viewBox="0 0 180 180"
        className="absolute -top-2 -left-2 w-24 sm:w-36 sway-corner-left opacity-90"
        fill="none"
      >
        <path d="M-8 10 Q48 48 118 22" stroke="#6E9A74" strokeWidth="2.5" />
        <path d="M12 -4 Q32 70 20 132" stroke="#85AD82" strokeWidth="2" />
        <path d="M24 38 C8 22 24 2 44 18 C40 34 32 40 24 38 Z" fill="#8BB38A" />
        <path d="M62 34 C56 12 78 2 92 18 C82 32 72 36 62 34 Z" fill="#A5CBB3" />
        <g transform="translate(26, 28)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="0" cy="-9" rx="6.5" ry="9.5" fill="#F2B4B9" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#F7D560" />
        </g>
        <g transform="translate(78, 22)">
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} cx="0" cy="-6" rx="4.5" ry="6.5" fill="#FCE085" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="3" fill="#D58E30" />
        </g>
        <g transform="translate(22, 86)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="0" cy="-6" rx="4" ry="6" fill="#9DD0EC" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="2.8" fill="#FFFDF6" />
        </g>
        <circle cx="20" cy="126" r="4.2" fill="#F2B4B9" />
      </svg>

      <svg
        viewBox="0 0 180 180"
        className="absolute -top-2 -right-2 w-24 sm:w-36 sway-corner-right opacity-90 scale-x-[-1]"
        fill="none"
      >
        <path d="M-8 10 Q48 48 118 22" stroke="#6E9A74" strokeWidth="2.5" />
        <path d="M12 -4 Q32 70 20 132" stroke="#85AD82" strokeWidth="2" />
        <path d="M24 38 C8 22 24 2 44 18 C40 34 32 40 24 38 Z" fill="#8BB38A" />
        <g transform="translate(28, 30)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <ellipse key={d} cx="0" cy="-9" rx="6.5" ry="9.5" fill="#F7D560" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#D48E2E" />
        </g>
        <g transform="translate(76, 20)">
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} cx="0" cy="-6" rx="4.5" ry="6.5" fill="#EE8B84" transform={`rotate(${d})`} />
          ))}
          <circle cx="0" cy="0" r="3" fill="#FFF5C2" />
        </g>
        <circle cx="22" cy="116" r="4.5" fill="#F4C1C4" />
        <circle cx="24" cy="78" r="3.8" fill="#FFFDF6" stroke="#C5DAE4" strokeWidth="1" />
      </svg>

      {/* Flapping Watercolor Butterflies drifting lazily across the screen */}
      {butterflies.map((b, idx) => (
        <div
          key={idx}
          className="absolute -left-12 butterfly-flight"
          style={{
            top: b.top,
            animationDuration: b.dur,
            animationDelay: b.delay,
          }}
        >
          <div style={{ transform: `scale(${b.scale})` }} className="relative flex items-center justify-center w-9 h-7">
            <svg viewBox="0 0 24 30" className="w-4 h-6 wing-left -mr-0.5" fill="none">
              <path d="M22 14 C10 2 0 6 4 16 C0 24 12 28 22 18 Z" fill={b.color} fillOpacity="0.86" />
              <circle cx="11" cy="12" r="2.2" fill="#FFFDF6" fillOpacity="0.65" />
            </svg>
            <span className="h-4 w-0.5 rounded-full bg-[#4B6877]" />
            <svg viewBox="0 0 24 30" className="w-4 h-6 wing-right -ml-0.5 scale-x-[-1]" fill="none">
              <path d="M22 14 C10 2 0 6 4 16 C0 24 12 28 22 18 Z" fill={b.color} fillOpacity="0.86" />
              <circle cx="11" cy="12" r="2.2" fill="#FFFDF6" fillOpacity="0.65" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =====================================================================
   WOODEN BOAT SVG + SAILBOAT SVG
   ===================================================================== */
function RivaBoatSVG({ size = 84, showWake = false }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 130 86" fill="none" aria-hidden="true">
      {showWake && (
        <g className="wake-pulse">
          <path d="M0 59 Q12 56 26 59" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.85" />
          <path d="M6 68 Q18 65 32 68" stroke="#D5F0FD" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
        </g>
      )}
      <path d="M16 64 Q32 58 48 64 T80 64 T118 64" stroke="#6BB6DD" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M22 73 Q38 68 54 73 T86 73 T112 73" stroke="#A7D8F0" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="33" y1="30" x2="33" y2="44" stroke="#6E492D" strokeWidth="2" />
      <path d="M33 30 L18 34 L33 38 Z" fill="#D94F48" className="flag-flutter" />
      <path d="M26 46 L112 42 L102 59 Q66 64 32 58 Z" fill="#D97332" stroke="#8C4218" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M29 51 L107 47" stroke="#F9EAD4" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44 45 L52 33 L82 32 L90 43 Z" fill="#FAF2E4" stroke="#B68B5A" strokeWidth="1.6" />
      <path d="M54 35 L80 34 L85 42 L50 43 Z" fill="#63B2DB" fillOpacity="0.88" />
      <rect x="36" y="42" width="12" height="4" rx="2" fill="#DC514A" />
      <circle cx="60" cy="37" r="2.2" fill="#FFFFFF" fillOpacity="0.82" />
    </svg>
  );
}

function SailBoatSVG({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <line x1="30" y1="8" x2="30" y2="44" stroke="#6B5139" strokeWidth="2" />
      <path d="M31 10 L48 39 L31 39 Z" fill="#FFFDF8" stroke="#D8E5EE" strokeWidth="1" />
      <path d="M28 16 L16 39 L28 39 Z" fill="#F6E9D2" />
      <path d="M12 42 L48 42 L42 50 L18 50 Z" fill="#3B84AD" />
    </svg>
  );
}

/* =====================================================================
   HERO MONOGRAM ("S & Y" WITH BREATHING, BLOOMING FLOWERS & SHIMMER)
   ===================================================================== */
function HeroMonogramSVG({ left = 'S', right = 'Y' }) {
  return (
    <div className="relative mx-auto flex h-44 w-72 sm:h-52 sm:w-88 items-center justify-center select-none">
      <svg viewBox="0 0 340 200" className="absolute inset-0 h-full w-full pointer-events-none" fill="none" aria-hidden="true">
        {/* Soft eucalyptus vines */}
        <path d="M74 134 C54 86 80 32 154 26" stroke="#6F9D85" strokeWidth="2.4" strokeLinecap="round" className="vine-breathe" />
        <path d="M266 64 C288 112 258 162 184 170" stroke="#6F9D85" strokeWidth="2.4" strokeLinecap="round" className="vine-breathe-alt" />

        {/* Swirling Sage Leaves */}
        <path d="M84 96 C58 88 52 62 74 56 C88 66 90 84 84 96 Z" fill="#85B399" className="leaf-sway" />
        <path d="M114 48 C98 24 120 6 138 20 C134 36 126 44 114 48 Z" fill="#A5CBB3" className="leaf-sway-alt" />
        <path d="M254 102 C282 110 288 136 266 142 C252 132 248 114 254 102 Z" fill="#85B399" className="leaf-sway" />
        <path d="M218 144 C236 168 214 186 196 176 C196 158 206 150 218 144 Z" fill="#A5CBB3" className="leaf-sway-alt" />

        {/* Spinning Coral Rose Top-Right */}
        <g transform="translate(244, 48)">
          <g className="flower-spin-slow">
            {[0, 60, 120, 180, 240, 300].map((d) => (
              <ellipse key={d} cx="0" cy="-11" rx="8" ry="11.5" fill="#E88A82" fillOpacity="0.95" transform={`rotate(${d})`} />
            ))}
            <circle cx="0" cy="0" r="5.5" fill="#F7D27A" />
          </g>
        </g>

        {/* Spinning Blush Peony Bottom-Left */}
        <g transform="translate(92, 138)">
          <g className="flower-spin-reverse">
            {[0, 60, 120, 180, 240, 300].map((d) => (
              <ellipse key={d} cx="0" cy="-12" rx="8.5" ry="12" fill="#F3B7B9" transform={`rotate(${d})`} />
            ))}
            <circle cx="0" cy="0" r="5.5" fill="#F6D57C" />
          </g>
        </g>

        {/* Yellow Marigold Top-Center */}
        <g transform="translate(168, 22)">
          <g className="flower-spin-slow">
            {[0, 72, 144, 216, 288].map((d) => (
              <ellipse key={d} cx="0" cy="-7" rx="5" ry="7.5" fill="#F7D77F" transform={`rotate(${d})`} />
            ))}
            <circle cx="0" cy="0" r="3.2" fill="#D98F34" />
          </g>
        </g>

        {/* Hydrangea Blue Bloom Bottom-Right */}
        <g transform="translate(206, 168)">
          <g className="flower-spin-reverse">
            {[0, 72, 144, 216, 288].map((d) => (
              <ellipse key={d} cx="0" cy="-6.5" rx="4.8" ry="7" fill="#8BC4E6" transform={`rotate(${d})`} />
            ))}
            <circle cx="0" cy="0" r="2.8" fill="#FFFDF6" />
          </g>
        </g>

        {/* Twinkling Sparkle Dots */}
        <circle cx="114" cy="40" r="4" fill="#FFFDF6" stroke="#C5D9C7" strokeWidth="1" className="twinkle-fast" />
        <circle cx="268" cy="80" r="3.8" fill="#F7D77F" className="twinkle-slow" />
        <circle cx="72" cy="112" r="3.8" fill="#9ACCE8" className="twinkle-fast" />
        <circle cx="222" cy="24" r="3.2" fill="#F3B7B9" className="twinkle-slow" />
      </svg>

      {/* Big Coastal-Teal Serif Interlocked Monogram with soft float */}
      <div className="relative z-10 flex items-center justify-center leading-none float-gentle">
        <span
          className="font-serif-display text-[96px] sm:text-[124px] font-semibold text-[#3C88AE] -mr-4 sm:-mr-5 shimmer-text-blue"
          style={{ textShadow: '0 8px 26px rgba(60,136,174,0.22)' }}
        >
          {left}
        </span>
        <span className="font-hand text-3xl sm:text-4xl text-[#C89B54] translate-y-4 z-20 px-1 pulse-soft">
          &amp;
        </span>
        <span
          className="font-serif-display text-[92px] sm:text-[118px] font-semibold text-[#4B98B6] -ml-3 sm:-ml-4 translate-y-2"
          style={{ textShadow: '0 8px 26px rgba(75,152,182,0.22)' }}
        >
          {right}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   HERO PARALLAX LAKESIDE VILLA (Direct DOM Refs = Zero React Rerenders!)
   ===================================================================== */
function HeroVillaScene() {
  const skyRef = useRef(null);
  const midRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const updateParallax = () => {
      const sy = window.scrollY || 0;
      if (skyRef.current) {
        skyRef.current.style.transform = `translate3d(0, ${Math.min(sy * 0.1, 60)}px, 0)`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `translate3d(0, ${Math.min(sy * 0.06, 40)}px, 0)`;
      }
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="relative w-full h-[54vh] min-h-[340px] max-h-[540px] overflow-hidden select-none">
      {/* Drifting soft clouds + Flying horizon birds */}
      <svg viewBox="0 0 1200 220" className="pointer-events-none absolute top-0 left-0 right-0 z-10 h-40 w-full" fill="none" aria-hidden="true">
        <g className="cloud-drift-1" opacity="0.78">
          <ellipse cx="180" cy="60" rx="52" ry="18" fill="#FFFFFF" />
          <ellipse cx="215" cy="50" rx="34" ry="16" fill="#FFFFFF" />
          <ellipse cx="145" cy="64" rx="28" ry="12" fill="#FFFFFF" />
        </g>
        <g className="cloud-drift-2" opacity="0.65">
          <ellipse cx="820" cy="48" rx="64" ry="18" fill="#FFFFFF" />
          <ellipse cx="860" cy="36" rx="38" ry="15" fill="#FFFFFF" />
        </g>
        {/* Flying distant seagulls */}
        <g className="bird-fly-1" stroke="#4D7E99" strokeWidth="2.2" strokeLinecap="round">
          <path d="M120 96 Q128 88 136 96 Q144 88 152 96" />
          <path d="M168 82 Q174 76 180 82 Q186 76 192 82" />
        </g>
        <g className="bird-fly-2" stroke="#5D8FA8" strokeWidth="1.8" strokeLinecap="round">
          <path d="M320 66 Q326 60 332 66 Q338 60 344 66" />
        </g>
      </svg>

      {/* Distant sky & hazy hills layer */}
      <svg
        ref={skyRef}
        viewBox="0 0 1200 540"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full will-change-transform"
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
        </defs>
        <rect width="1200" height="540" fill="url(#skyGrad)" />
        <path d="M0 320 Q180 185 400 250 T860 220 T1200 270 L1200 540 L0 540 Z" fill="#C4D8D2" />
        <path d="M0 330 Q220 225 460 275 T940 245 T1200 295 L1200 540 L0 540 Z" fill="url(#hillBack)" />
      </svg>

      {/* Midground lush cypress hillside + cream-ochre heritage villa */}
      <svg
        ref={midRef}
        viewBox="0 0 1200 540"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full will-change-transform"
        aria-hidden="true"
      >
        <path d="M0 345 C220 265 440 250 690 295 C920 335 1070 315 1200 285 L1200 415 L0 415 Z" fill="#598249" />
        <path d="M0 375 C210 315 470 310 730 345 C960 375 1100 355 1200 335 L1200 420 L0 420 Z" fill="#466F39" />

        {/* Autumn golden trees */}
        {[
          { x: 180, y: 315, r: 34, c: '#E1B145' },
          { x: 245, y: 300, r: 42, c: '#CF9336' },
          { x: 960, y: 308, r: 38, c: '#D8A23C' },
          { x: 1030, y: 295, r: 48, c: '#8BA652' },
          { x: 870, y: 325, r: 32, c: '#E3B84E' },
        ].map((tr, i) => (
          <circle key={i} cx={tr.x} cy={tr.y} r={tr.r} fill={tr.c} fillOpacity="0.92" />
        ))}

        {/* Gently swaying Italian Cypress trees */}
        {[120, 152, 315, 342, 420, 745, 780, 825, 920, 1085, 1120].map((cx, i) => {
          const h = i % 3 === 0 ? 115 : i % 2 === 0 ? 94 : 78;
          const base = i % 2 === 0 ? 378 : 362;
          return (
            <ellipse
              key={cx}
              cx={cx}
              cy={base - h * 0.45}
              rx={i % 2 === 0 ? 12 : 10}
              ry={h * 0.55}
              fill="#2A4D2A"
              className={i % 2 === 0 ? 'tree-sway-a' : 'tree-sway-b'}
              style={{ transformOrigin: `${cx}px ${base}px` }}
            />
          );
        })}

        {/* Grand Cream-Ochre Villa perched over lake */}
        <g transform="translate(465, 215)">
          <rect x="-12" y="138" width="295" height="24" rx="8" fill="#2B4828" fillOpacity="0.4" />
          <rect x="0" y="68" width="84" height="80" fill="#F2D79B" stroke="#AE884A" strokeWidth="1.5" />
          <polygon points="-8,70 42,42 92,70" fill="#C96B42" />
          <rect x="184" y="62" width="90" height="86" fill="#ECCF8F" stroke="#AE884A" strokeWidth="1.5" />
          <polygon points="176,64 229,34 282,64" fill="#BD5E38" />
          <rect x="74" y="34" width="122" height="116" fill="#FCEAC2" stroke="#AE884A" strokeWidth="1.8" />
          <polygon points="62,38 135,-4 208,38" fill="#C5623A" />
          {/* Warm glowing arched windows */}
          {[94, 126, 158].map((wx, idx) => (
            <g key={wx}>
              <path d={`M${wx} 82 L${wx} 62 A8 8 0 0 1 ${wx + 16} 62 L${wx + 16} 82 Z`} fill="#496859" />
              <path
                d={`M${wx + 2} 80 L${wx + 2} 63 A6 6 0 0 1 ${wx + 14} 63 L${wx + 14} 80 Z`}
                fill="#FFE599"
                className={idx % 2 === 0 ? 'window-glow-a' : 'window-glow-b'}
              />
            </g>
          ))}
          {[88, 122, 156].map((ax) => (
            <path key={`a-${ax}`} d={`M${ax} 148 L${ax} 112 A11 11 0 0 1 ${ax + 22} 112 L${ax + 22} 148 Z`} fill="#3E4E42" />
          ))}
          {[18, 48].map((wx) => (
            <rect key={`lw-${wx}`} x={wx} y="92" width="16" height="26" rx="2" fill="#4E6D5D" />
          ))}
          {[206, 238].map((wx) => (
            <rect key={`rw-${wx}`} x={wx} y="88" width="16" height="26" rx="2" fill="#4E6D5D" />
          ))}
          <rect x="-24" y="148" width="320" height="16" fill="#E6D8B8" stroke="#9B865B" strokeWidth="1.2" />
        </g>

        {/* Foreground swaying floral bushes */}
        <path d="M0 390 Q80 350 185 385 Q280 355 375 398 L0 418 Z" fill="#3B6232" />
        <path d="M840 395 Q940 355 1045 385 Q1135 340 1200 370 L1200 420 L840 420 Z" fill="#345A2D" />
        {/* Bright floral dot blossoms along shoreline */}
        {[
          [90, 382, '#F4A9B0'], [132, 374, '#F7D560'], [210, 386, '#FFFDF6'], [290, 376, '#F4A9B0'],
          [905, 382, '#F7D560'], [965, 375, '#F4A9B0'], [1080, 372, '#FFFDF6'], [1140, 366, '#F7D560'],
        ].map(([bx, by, bc], i) => (
          <circle key={i} cx={bx} cy={by} r="6.5" fill={bc} className={i % 2 === 0 ? 'twinkle-fast' : 'twinkle-slow'} />
        ))}
      </svg>

      {/* Foreground Lake Water + Double Layer Shimmer Waves */}
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 right-0 h-[31%] w-full"
        aria-hidden="true"
      >
        <rect width="1200" height="180" fill="url(#waterGrad)" />
        <rect x="465" y="12" width="270" height="58" rx="18" fill="#FCE5B0" fillOpacity="0.24" />
        <g className="water-shimmer-a">
          <path d="M80 38 H270 M420 28 H630 M760 54 H980 M210 92 H420 M580 112 H810 M890 128 H1080" stroke="#D8F1FC" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.65" />
        </g>
        <g className="water-shimmer-b">
          <path d="M310 66 H480 M640 76 H770 M110 142 H310 M470 148 H680 M840 94 H1030" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.52" />
        </g>
      </svg>

      {/* Distant tiny sailboat bobbing lazily */}
      <div className="absolute bottom-[18%] left-[12%] sm:left-[20%] sailboat-cruise drop-shadow-sm">
        <SailBoatSVG size={42} />
      </div>

      {/* Main Wooden Riva Boat cruising across the shimmering lake! */}
      <div className="absolute bottom-[6%] left-0 boat-cruise drop-shadow-md">
        <RivaBoatSVG size={84} showWake />
      </div>
    </div>
  );
}

/* =====================================================================
   3D LEVITATING & FLIPPABLE PLAYING CARDS (With Blooming Back Bouquet!)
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
  floatClass,
  onToggle,
}) {
  const [imgErr, setImgErr] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const hasImg = Boolean(photoSrc && !imgErr);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 14, ry: px * 16 });
  };

  return (
    <div className={`relative flex flex-col items-center ${floatClass}`}>
      {/* Fanning floral bouquet peeking out BEHIND the card when flipped! */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center transition-all duration-700"
        style={{
          transform: flipped ? 'scale(1.22) translateY(-10px)' : 'scale(0.65) translateY(0)',
          opacity: flipped ? 1 : 0,
        }}
        aria-hidden="true"
      >
        <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={56} className="absolute -top-6 -left-6 flower-spin-slow" />
        <MiniBloomSVG color="#F9D66A" center="#D6892B" size={50} className="absolute -top-5 -right-5 flower-spin-reverse" />
        <MiniBloomSVG color="#8BC4E6" center="#FFF5CC" size={48} className="absolute -bottom-3 -left-5 flower-spin-reverse" />
        <MiniBloomSVG color="#DCC6F2" center="#F7D560" size={50} className="absolute -bottom-2 -right-5 flower-spin-slow" />
      </div>

      <button
        type="button"
        onClick={(e) => onToggle(e)}
        onPointerMove={handleMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        aria-label={`${role} playing card — tap to flip`}
        className="group relative h-[325px] w-[228px] sm:h-[362px] sm:w-[254px] cursor-pointer focus:outline-none"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative h-full w-full transition-transform duration-700 will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            transitionTimingFunction: 'cubic-bezier(0.22, 1.2, 0.36, 1)',
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
          }}
        >
          {/* FRONT FACE */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[20px] border border-[#D4E2EA] bg-[#FFFFFF] p-3 shadow-[0_20px_42px_rgba(45,86,112,0.16)]"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            {/* Moving Holographic Gold Sheen Sweep */}
            <div className="pointer-events-none card-sheen absolute inset-0 z-20" />

            <div className="absolute left-3 top-2.5 flex flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-xl font-bold">{rank}</span>
              <span className="text-sm pulse-heart">♥</span>
            </div>
            <div className="absolute bottom-2.5 right-3 flex rotate-180 flex-col items-center leading-none text-[#D64B46]">
              <span className="font-serif-display text-xl font-bold">{rank}</span>
              <span className="text-sm pulse-heart">♥</span>
            </div>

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
              <MiniBloomSVG
                color={role === 'THE BRIDE' ? '#F3B7B9' : '#9DD0EC'}
                center="#F7D560"
                size={26}
                className="absolute top-3 left-3 flower-spin-slow"
              />
              <MiniBloomSVG
                color="#F9D66A"
                center="#D6892B"
                size={24}
                className="absolute bottom-3 right-3 flower-spin-reverse"
              />
              <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#D9C082] bg-[#FFFDF8] shadow-md transition-transform duration-300 group-hover:scale-110">
                <span className="font-serif-display text-5xl font-semibold leading-none" style={{ color: accent }}>
                  {monogram}
                </span>
              </div>
              <p className="relative z-10 mt-4 rounded-full bg-[#FFFFFF]/95 px-3.5 py-0.5 text-xs font-semibold text-[#47748F] shadow-sm pulse-soft">
                Tap to reveal
              </p>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[20px] border border-[#D4E2EA] bg-[#FFFDF9] p-3.5 shadow-[0_20px_42px_rgba(45,86,112,0.18)]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="pointer-events-none card-sheen absolute inset-0 z-20" />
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
                  <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#FFFFFF]/85 shadow-sm">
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
   ORDER OF THE DAY — STRIPED + ROPE FRAME + TRAVELING PEARL + LIVING GARDEN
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
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="stripe-breeze relative overflow-hidden py-20 px-4 sm:px-6"
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, #FBF9F2 0px, #FBF9F2 18px, #E6F1F8 18px, #E6F1F8 28px)',
      }}
    >
      {/* Top Hanging Swaying Jasmine Strings across the section */}
      <svg
        viewBox="0 0 1200 100"
        preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none absolute top-0 left-0 right-0 w-full h-24 sway-toran"
        fill="none"
        aria-hidden="true"
      >
        {[80, 210, 340, 470, 600, 730, 860, 990, 1120].map((x, i) => {
          const drop = i % 2 === 0 ? 78 : 56;
          return (
            <g key={x} transform={`translate(${x}, 0)`}>
              <line x1="0" y1="0" x2="0" y2={drop} stroke="#7BA693" strokeWidth="1.8" />
              {[16, 32, 48].filter((y) => y < drop - 8).map((y) => (
                <circle key={y} cx={y % 32 === 0 ? -2.5 : 2.5} cy={y} r="4.5" fill="#FFFDF6" stroke="#CDE2E6" strokeWidth="0.9" />
              ))}
              <circle cx="0" cy={drop} r="7.5" fill={i % 3 === 0 ? '#F7D560' : i % 3 === 1 ? '#F3B7B9' : '#8DC5E6'} />
              <circle cx="0" cy={drop} r="3" fill="#FFFDF6" />
            </g>
          );
        })}
      </svg>

      <div className="relative mx-auto max-w-md sm:max-w-xl mt-6">
        <div className="relative rounded-[28px] bg-[#FCFBF7]/92 px-6 py-14 sm:px-12 sm:py-16 shadow-[0_18px_46px_rgba(52,102,135,0.12)]">
          {/* Self-drawing curlicue rope border + traveling glowing pearl dot */}
          <svg
            viewBox="0 0 420 760"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d={ROPE_BORDER_PATH}
              pathLength="100"
              stroke="#4D93BC"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 100,
                strokeDashoffset: drawn ? 0 : 100,
                transition: 'stroke-dashoffset 2.1s cubic-bezier(0.25, 0.85, 0.35, 1)',
              }}
            />
            {drawn && (
              <>
                <circle r="5.5" fill="#F7D560" stroke="#4D93BC" strokeWidth="1.6">
                  <animateMotion dur="9s" repeatCount="indefinite" path={ROPE_BORDER_PATH} />
                </circle>
                <circle r="4.5" fill="#EE8B84" stroke="#FFFDF6" strokeWidth="1.4">
                  <animateMotion dur="9s" begin="-4.5s" repeatCount="indefinite" path={ROPE_BORDER_PATH} />
                </circle>
              </>
            )}
          </svg>

          {/* Left side watercolor lemons & spinning blossoms */}
          <svg
            viewBox="0 0 90 190"
            className="pointer-events-none absolute -left-6 top-[18%] w-16 sm:w-22 sway-corner-left transition-all duration-700"
            style={{ opacity: drawn ? 1 : 0, transform: drawn ? 'scale(1)' : 'scale(0.5)' }}
            fill="none"
            aria-hidden="true"
          >
            <path d="M22 150 C16 116 36 88 60 76" stroke="#6E9A74" strokeWidth="2.4" />
            <ellipse cx="46" cy="60" rx="14" ry="18" fill="#F7D560" transform="rotate(-18 46 60)" />
            <ellipse cx="26" cy="96" rx="12" ry="15" fill="#F2C849" transform="rotate(22 26 96)" />
            <path d="M40 94 C58 84 68 96 62 110 C48 110 42 104 40 94 Z" fill="#85AD82" />
            <g transform="translate(56, 38)">
              <g className="flower-spin-slow">
                {[0, 72, 144, 216, 288].map((d) => (
                  <ellipse key={d} cx="0" cy="-7" rx="4.5" ry="7" fill="#FFFFFF" stroke="#D7E4E8" strokeWidth="0.9" transform={`rotate(${d})`} />
                ))}
                <circle cx="0" cy="0" r="3" fill="#E8B94A" />
              </g>
            </g>
            <g transform="translate(24, 140)">
              <g className="flower-spin-reverse">
                {[0, 60, 120, 180, 240, 300].map((d) => (
                  <ellipse key={d} cx="0" cy="-7" rx="4.5" ry="7" fill="#FCE085" transform={`rotate(${d})`} />
                ))}
                <circle cx="0" cy="0" r="3" fill="#CF8D2E" />
              </g>
            </g>
          </svg>

          {/* Top-right coral rose cluster */}
          <div
            className="pointer-events-none absolute -top-6 -right-4 flex items-center transition-all duration-700"
            style={{ opacity: drawn ? 1 : 0, transform: drawn ? 'scale(1)' : 'scale(0.4)' }}
            aria-hidden="true"
          >
            <MiniBloomSVG color="#EE8B84" center="#F9DC82" size={50} className="flower-spin-slow" />
            <MiniBloomSVG color="#F7D560" center="#D58E30" size={32} className="-ml-4 mt-6 flower-spin-reverse" />
          </div>

          {/* Bottom-left pastel blue hydrangea cluster */}
          <div
            className="pointer-events-none absolute -bottom-5 -left-4 flex items-center transition-all duration-700"
            style={{ opacity: drawn ? 1 : 0, transform: drawn ? 'scale(1)' : 'scale(0.4)' }}
            aria-hidden="true"
          >
            <MiniBloomSVG color="#8DC5E6" center="#FFFDF6" size={46} className="flower-spin-reverse" />
            <MiniBloomSVG color="#F3B7B9" center="#F7D560" size={30} className="-ml-3 -mt-6 flower-spin-slow" />
          </div>

          {/* Animated Swimming Blue Sea Turtle (flippers flapping + rising bubbles!) */}
          <svg
            viewBox="0 0 118 118"
            className="pointer-events-none absolute -bottom-6 -right-4 w-24 sm:w-28 transition-all duration-700 turtle-swim"
            style={{ opacity: drawn ? 1 : 0 }}
            fill="none"
            aria-hidden="true"
          >
            <path d="M90 88 Q82 66 92 48 M100 92 Q104 74 96 58" stroke="#7BA693" strokeWidth="2.4" strokeLinecap="round" className="leaf-sway" />
            {/* Rising animated water bubbles */}
            <circle cx="24" cy="36" r="3.4" stroke="#5EA1C8" strokeWidth="1.5" className="bubble-rise-1" />
            <circle cx="34" cy="24" r="2.2" fill="#9FD0EC" className="bubble-rise-2" />
            <circle cx="16" cy="22" r="1.8" fill="#B5E0F5" className="bubble-rise-3" />

            {/* Moving flippers */}
            <path d="M36 48 C16 38 8 52 24 62 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.8" className="flipper-left" />
            <path d="M62 48 C82 38 90 52 74 62 Z" fill="#6AAAD1" stroke="#2D6D95" strokeWidth="1.8" className="flipper-right" />
            <ellipse cx="48" cy="34" rx="8" ry="10" fill="#7AB7DC" stroke="#2D6D95" strokeWidth="1.8" />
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
            <h2 className="font-hand text-4xl sm:text-5xl font-bold text-[#3C88AE] float-gentle">
              Order of the Day
            </h2>
            <p className="mt-1 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#6E8B9B]">
              {WEDDING_CONFIG.displayDate}
            </p>

            <div className="mt-8 space-y-7">
              {WEDDING_CONFIG.scheduleDays.map((day, dIdx) => (
                <div key={day.dayLabel}>
                  <p className="mb-3 inline-flex items-center gap-2 border-b border-[#D9C38F] pb-1 text-xs sm:text-sm font-semibold tracking-wide text-[#9A7A3A]">
                    <MiniBloomSVG color="#F7D560" center="#D58E30" size={16} className="flower-spin-slow" />
                    <span>{day.dayLabel}</span>
                    <MiniBloomSVG color="#F7D560" center="#D58E30" size={16} className="flower-spin-reverse" />
                  </p>

                  <div className="space-y-4">
                    {day.items.map((ev, eIdx) => (
                      <Reveal key={ev.id} delay={(dIdx * 2 + eIdx) * 90} yOffset={24}>
                        <div className="group rounded-2xl bg-[#FFFFFF]/82 px-3.5 py-3 border border-[#E5EFF5] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#A7CEE6] hover:shadow-md hover:bg-[#FFFFFF]">
                          <div className="flex items-center justify-between gap-2.5 text-left">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="shrink-0">
                                <MiniBloomSVG
                                  color={ev.flowerColor}
                                  center={ev.flowerCenter}
                                  size={34}
                                  className={eIdx % 2 === 0 ? 'flower-spin-slow' : 'flower-spin-reverse'}
                                />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-hand text-2xl font-bold text-[#2F5E79] leading-tight">
                                  {ev.title}
                                </h3>
                                <p className="text-xs text-[#647F8F] mt-0.5 truncate">
                                  {ev.venue} · <span className="text-[#8B7A4A]">{ev.dress}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col items-end shrink-0">
                              <span className="rounded-full bg-[#EDF5FA] px-2.5 py-0.5 text-xs font-semibold text-[#3C7EA4]">
                                {ev.time}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDownloadICS(ev);
                                }}
                                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#608AA1] hover:text-[#2D6E94] cursor-pointer"
                              >
                                <Icon name="calendar" className="h-3 w-3" />
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      </Reveal>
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
   INTERACTIVE WATERCOLOR MAP (Cruising Boat + Marching Route + Clouds)
   ===================================================================== */
function VenueMapSection() {
  const [selectedId, setSelectedId] = useState(WEDDING_CONFIG.venues[0].id);
  const activeVenue =
    WEDDING_CONFIG.venues.find((v) => v.id === selectedId) || WEDDING_CONFIG.venues[0];

  return (
    <section className="relative bg-[#FBFBF8]/92 px-5 py-20 text-center overflow-hidden">
      <div className="mx-auto max-w-md sm:max-w-lg">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7C98A8]">
            Find the Celebrations
          </p>
          <h2 className="mt-1 font-hand text-4xl sm:text-5xl font-bold text-[#3C88AE]">
            Wedding Venues
          </h2>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative mx-auto mt-7 aspect-[4/4.2] w-full max-w-[365px] overflow-hidden rounded-[28px] border border-[#DCE8EF] bg-[#F5F4EE] shadow-[0_18px_42px_rgba(48,96,128,0.12)]">
            <svg viewBox="0 0 360 380" className="h-full w-full" fill="none" aria-hidden="true">
              <path d="M0 0 H360 V380 H0 Z" fill="#F6F5EF" />
              <ellipse cx="64" cy="95" rx="75" ry="60" fill="#EAECE1" />
              <ellipse cx="305" cy="285" rx="88" ry="70" fill="#E9ECE0" />
              {/* Y-shaped coastal water */}
              <path
                d="M170 20 C205 60 220 120 198 188 C184 228 158 295 142 365 L92 365 C106 300 132 238 148 190 C130 140 100 92 75 40 L118 22 C136 62 156 104 168 144 C174 102 162 60 142 20 Z"
                fill="#7FC1E6"
              />
              <path
                d="M198 188 C236 232 268 288 292 356 L246 365 C224 306 196 258 172 220 Z"
                fill="#7FC1E6"
              />
              {/* Animated shimmering waves */}
              <g className="water-shimmer-a">
                <path d="M162 175 Q176 170 190 175 M138 258 Q154 252 168 258 M218 265 Q234 260 248 265" stroke="#DFF3FD" strokeWidth="2.8" strokeLinecap="round" />
              </g>
              {/* Tiny animated sailboat cruising inside the map lake! */}
              <g>
                <animateMotion
                  dur="12s"
                  repeatCount="indefinite"
                  path="M124 35 C150 96 174 148 168 205 C160 264 134 316 118 352 C134 316 160 264 168 205 C174 148 150 96 124 35"
                />
                <circle cx="0" cy="4" r="5" fill="#FFFFFF" stroke="#3C88AE" strokeWidth="1.4" />
                <polygon points="0,-6 6,2 0,2" fill="#D94F48" />
              </g>

              {/* Marching dashed scenic road connecting venues */}
              <path
                d="M244 106 Q205 145 186 168 Q150 218 122 266"
                stroke="#C8A565"
                strokeWidth="2.4"
                strokeDasharray="6 6"
                className="route-march"
              />
              {/* Tiny drifting cloud over map */}
              <g className="cloud-drift-1" opacity="0.62">
                <ellipse cx="70" cy="54" rx="22" ry="9" fill="#FFFFFF" />
                <ellipse cx="84" cy="48" rx="14" ry="8" fill="#FFFFFF" />
              </g>
              {/* Swaying olive trees */}
              {[
                [60, 140], [82, 210], [268, 178], [295, 140], [225, 315], [75, 315], [278, 72],
              ].map(([tx, ty], i) => (
                <circle
                  key={i}
                  cx={tx}
                  cy={ty}
                  r={6 + (i % 3) * 2}
                  fill="#9DB68F"
                  fillOpacity="0.68"
                  className={i % 2 === 0 ? 'pulse-soft' : ''}
                />
              ))}
            </svg>

            {/* Interactive Map Pins */}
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
                    <>
                      <span className="absolute left-1/2 top-4 -z-10 h-9 w-9 -translate-x-1/2 rounded-full bg-[#D64B46]/30 animate-ping" />
                      <span className="absolute left-1/2 top-4 -z-10 h-14 w-14 -translate-x-1/2 rounded-full border border-[#D64B46]/40 ring-pulse-slow" />
                    </>
                  )}
                  <div
                    className={`flex flex-col items-center transition-transform duration-300 ${
                      isSel ? 'scale-125 pin-bounce' : 'scale-100 hover:scale-110'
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
        </Reveal>

        <div key={activeVenue.id} className="mt-6 venue-pop">
          <p className="font-hand text-2xl sm:text-3xl font-bold text-[#2F5E79]">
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
   FOOTER GRAND YELLOW HERITAGE VILLA (Twinkling Windows + Rising Fireflies!)
   ===================================================================== */
function GrandVillaFooter({ onReplay, onBurst }) {
  const fireflies = [
    { left: '14%', bottom: '48%', delay: '0s', dur: '5.2s' },
    { left: '28%', bottom: '62%', delay: '1.3s', dur: '6.1s' },
    { left: '46%', bottom: '54%', delay: '0.7s', dur: '4.8s' },
    { left: '64%', bottom: '66%', delay: '2.1s', dur: '5.6s' },
    { left: '78%', bottom: '50%', delay: '1.6s', dur: '6.4s' },
    { left: '88%', bottom: '60%', delay: '0.4s', dur: '5.0s' },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#244324] pt-16 text-center text-[#FFFDF8]">
      {/* Rising warm golden fireflies through the canopy */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {fireflies.map((ff, i) => (
          <span
            key={i}
            className="firefly-orb absolute h-2.5 w-2.5 rounded-full bg-[#FFE28A]"
            style={{
              left: ff.left,
              bottom: ff.bottom,
              animationDelay: ff.delay,
              animationDuration: ff.dur,
              boxShadow: '0 0 12px 4px rgba(255,222,120,0.65)',
            }}
          />
        ))}
      </div>

      <div className="relative z-10 px-5 pb-6">
        <div className="mb-3 flex items-center justify-center gap-3">
          <MiniBloomSVG color="#F7D560" center="#D58E30" size={24} className="flower-spin-slow" />
          <MiniBloomSVG color="#F4A9B0" center="#F9DC82" size={34} className="flower-spin-reverse" />
          <MiniBloomSVG color="#8DC5E6" center="#FFFDF6" size={24} className="flower-spin-slow" />
        </div>

        <h2 className="font-serif-display text-2xl sm:text-4xl tracking-[0.22em] font-semibold uppercase text-[#FFFDF7] drop-shadow">
          {WEDDING_CONFIG.groom} &amp; {WEDDING_CONFIG.bride}
        </h2>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#E1ECD8]">
          Made with love
          <Icon name="heart" className="h-4 w-4 text-[#EE5D54] pulse-heart" />
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onBurst}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#96B992]/70 bg-[#FFFFFF]/12 px-5 py-2 text-xs font-semibold text-[#F4F8EF] backdrop-blur transition hover:bg-[#FFFFFF]/22 cursor-pointer"
          >
            <Icon name="sparkle" className="h-3.5 w-3.5 text-[#F6D377]" />
            Mega Flower Shower
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#96B992]/70 bg-[#FFFFFF]/12 px-5 py-2 text-xs font-semibold text-[#F4F8EF] backdrop-blur transition hover:bg-[#FFFFFF]/22 cursor-pointer"
          >
            <Icon name="rotate" className="h-3.5 w-3.5" />
            Replay Intro
          </button>
        </div>
      </div>

      {/* Sunlit Yellow Palace Villa with twinkling golden windows & swaying cypress */}
      <svg
        viewBox="0 0 900 320"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-56 sm:h-72 block"
        aria-hidden="true"
      >
        <path d="M0 95 Q190 40 450 85 T900 70 L900 320 L0 320 Z" fill="#325930" />
        <path d="M0 150 Q220 90 450 130 T900 115 L900 320 L0 320 Z" fill="#3F6B36" />
        {[95, 138, 180, 725, 765, 810].map((cx, i) => (
          <ellipse
            key={cx}
            cx={cx}
            cy={140 + (i % 2) * 14}
            rx="18"
            ry="86"
            fill="#213D1F"
            className={i % 2 === 0 ? 'tree-sway-a' : 'tree-sway-b'}
            style={{ transformOrigin: `${cx}px 230px` }}
          />
        ))}
        <g transform="translate(260, 48)">
          <polygon points="-14,48 48,14 332,14 394,48" fill="#B86238" />
          <rect x="0" y="48" width="380" height="202" fill="#F5CB54" stroke="#B68A2D" strokeWidth="2" />
          {[76, 152, 228, 304].map((px) => (
            <rect key={px} x={px} y="48" width="8" height="202" fill="#E8B93F" />
          ))}
          {[28, 104, 180, 256, 332].map((wx, idx) => (
            <g key={`u-${wx}`}>
              <rect x={wx} y="76" width="24" height="44" rx="2" fill="#5A6F50" />
              <rect
                x={wx + 4}
                y="80"
                width="16"
                height="36"
                fill="#FFEFA3"
                className={idx % 2 === 0 ? 'window-glow-a' : 'window-glow-b'}
              />
            </g>
          ))}
          {[28, 104, 180, 256, 332].map((wx, idx) => (
            <g key={`g-${wx}`}>
              <path d={`M${wx} 214 L${wx} 166 A12 12 0 0 1 ${wx + 24} 166 L${wx + 24} 214 Z`} fill="#495A42" />
              <path
                d={`M${wx + 4} 210 L${wx + 4} 168 A8 8 0 0 1 ${wx + 20} 168 L${wx + 20} 210 Z`}
                fill="#FFE599"
                fillOpacity="0.6"
                className={idx % 2 === 0 ? 'window-glow-b' : 'window-glow-a'}
              />
            </g>
          ))}
          <rect x="-24" y="214" width="428" height="20" fill="#EAD7B0" />
        </g>
        <path d="M0 245 Q120 190 250 240 Q450 220 650 245 Q780 195 900 235 L900 320 L0 320 Z" fill="#4A7A3A" />
        {/* Twinkling flower blossoms across footer lawn */}
        {[
          [82, 248, '#F4A9B0'], [165, 232, '#F7D560'], [310, 260, '#FFFDF6'],
          [590, 256, '#F7D560'], [735, 238, '#F4A9B0'], [832, 254, '#9DD0EC'],
        ].map(([x, y, c], i) => (
          <circle key={i} cx={x} cy={y} r="6.5" fill={c} className={i % 2 === 0 ? 'twinkle-fast' : 'twinkle-slow'} />
        ))}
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
  const [soundOn, setSoundOn] = useState(true);
  const [toast, setToast] = useState('');

  const [brideFlipped, setBrideFlipped] = useState(false);
  const [groomFlipped, setGroomFlipped] = useState(false);

  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [tickPulse, setTickPulse] = useState(false);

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

  const fxApiRef = useRef(null);
  const progressBarRef = useRef(null);
  const config = useMemo(() => WEDDING_CONFIG, []);

  /* Load Google Fonts into <head> cleanly */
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

  /* Auto-dismiss boat loader + fire mega flower fountain! */
  useEffect(() => {
    if (introDone) return;
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => {
      setIntroFading(true);
      fxApiRef.current?.shower('mega');
    }, 1750);
    const t2 = setTimeout(() => {
      setIntroDone(true);
      document.body.style.overflow = '';
    }, 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
  }, [introDone]);

  /* Razor-thin top scroll progress vine via GPU transform (zero rerenders!) */
  useEffect(() => {
    let rafId = 0;
    const syncBar = () => {
      const maxS = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const pct = Math.min(Math.max(window.scrollY / maxS, 0), 1);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pct})`;
      }
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncBar);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    syncBar();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  /* Countdown timer with gentle tick animation */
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
      setTickPulse((p) => !p);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [config.weddingISO]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  const triggerMegaShower = useCallback(() => {
    fxApiRef.current?.shower('mega');
    if (soundOn) playChime();
  }, [soundOn]);

  const handleGlobalTap = (e) => {
    if (!introDone) return;
    const tag = e.target.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    fxApiRef.current?.pop(e.clientX, e.clientY, 10);
  };

  const handleSkipIntro = () => {
    setIntroFading(true);
    fxApiRef.current?.shower('mega');
    if (soundOn) playChime();
    setTimeout(() => {
      setIntroDone(true);
      document.body.style.overflow = '';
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

  const handleFlipCard = (side, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    fxApiRef.current?.pop(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    if (soundOn) playChime();
    if (side === 'bride') setBrideFlipped((f) => !f);
    else setGroomFlipped((f) => !f);
  };

  const handleFlipBoth = () => {
    const target = !(brideFlipped && groomFlipped);
    setBrideFlipped(target);
    setGroomFlipped(target);
    triggerMegaShower();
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
    triggerMegaShower();
    showToast('Shukriya! Aapka RSVP save ho gaya.');
  };

  return (
    <div
      onPointerDown={handleGlobalTap}
      className="wedding-app relative min-h-[100dvh] overflow-x-clip bg-[#FBFBF8] text-[#2E4D60]"
    >
      <style>{`
        html { scroll-behavior: smooth; background-color: #FBFBF8; }
        .font-hand { font-family: 'Edu SA Hand', cursive !important; }
        .font-serif-display { font-family: 'Cormorant Garamond', Georgia, serif !important; }
        .wedding-app { font-family: 'Edu SA Hand', cursive; }

        /* Boat & Lake motion */
        @keyframes boatBob { 0%,100% { transform: translateY(0px) rotate(-2deg); } 50% { transform: translateY(-7px) rotate(2deg); } }
        @keyframes boatCruise {
          0% { transform: translate3d(-96px, 0, 0) rotate(-1deg); }
          25% { transform: translate3d(26vw, -4px, 0) rotate(1.5deg); }
          50% { transform: translate3d(52vw, 2px, 0) rotate(-1.5deg); }
          75% { transform: translate3d(78vw, -5px, 0) rotate(1.5deg); }
          100% { transform: translate3d(calc(100vw + 96px), 0, 0) rotate(-1deg); }
        }
        @keyframes sailboatDrift {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
          50% { transform: translate3d(28px, -4px, 0) rotate(2.5deg); }
        }
        @keyframes wakePulse { 0%,100% { opacity: 0.4; transform: translateX(0); } 50% { opacity: 0.95; transform: translateX(-5px); } }
        @keyframes flagFlutter { 0%,100% { transform: skewY(0deg); } 50% { transform: skewY(8deg); } }
        @keyframes waveA { 0%,100% { opacity: 0.45; transform: translateX(0); } 50% { opacity: 0.9; transform: translateX(14px); } }
        @keyframes waveB { 0%,100% { opacity: 0.35; transform: translateX(0); } 50% { opacity: 0.85; transform: translateX(-16px); } }

        /* Clouds & Birds */
        @keyframes cloud1 { 0%,100% { transform: translateX(-20px); } 50% { transform: translateX(48px); } }
        @keyframes cloud2 { 0%,100% { transform: translateX(30px); } 50% { transform: translateX(-52px); } }
        @keyframes bird1 { 0% { transform: translate3d(-160px, 6px, 0); } 50% { transform: translate3d(540px, -12px, 0); } 100% { transform: translate3d(1260px, 4px, 0); } }
        @keyframes bird2 { 0% { transform: translate3d(1180px, 14px, 0) scaleX(-1); } 100% { transform: translate3d(-320px, -6px, 0) scaleX(-1); } }

        /* Flowers, Leaves, Garland & Trees */
        @keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spinRev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes leafSway { 0%,100% { transform: rotate(-5deg); } 50% { transform: rotate(6deg); } }
        @keyframes swayCorner { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3.5deg); } }
        @keyframes toranSway { 0%,100% { transform: translateY(0) rotate(-0.8deg); } 50% { transform: translateY(4px) rotate(0.8deg); } }
        @keyframes treeSway { 0%,100% { transform: rotate(-1.8deg); } 50% { transform: rotate(2.1deg); } }
        @keyframes floatGentle { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
        @keyframes cardFloatA { 0%,100% { transform: translateY(0px) rotate(-1.2deg); } 50% { transform: translateY(-10px) rotate(1.2deg); } }
        @keyframes cardFloatB { 0%,100% { transform: translateY(-8px) rotate(1.2deg); } 50% { transform: translateY(3px) rotate(-1.2deg); } }

        /* Butterflies */
        @keyframes butterflyPath {
          0% { transform: translate3d(-40px, 0px, 0) rotate(8deg); opacity: 0; }
          10% { opacity: 1; }
          25% { transform: translate3d(26vw, -38px, 0) rotate(-6deg); }
          50% { transform: translate3d(52vw, 24px, 0) rotate(10deg); }
          75% { transform: translate3d(78vw, -30px, 0) rotate(-8deg); }
          90% { opacity: 1; }
          100% { transform: translate3d(108vw, 10px, 0) rotate(6deg); opacity: 0; }
        }
        @keyframes wingFlapL { 0%,100% { transform: rotateY(0deg); } 50% { transform: rotateY(68deg); } }
        @keyframes wingFlapR { 0%,100% { transform: scaleX(-1) rotateY(0deg); } 50% { transform: scaleX(-1) rotateY(68deg); } }

        /* Turtle, Bubbles & Route */
        @keyframes turtleSwim { 0%,100% { transform: translateY(0) rotate(-8deg); } 50% { transform: translateY(-7px) rotate(-2deg); } }
        @keyframes flipL { 0%,100% { transform: rotate(-6deg); } 50% { transform: rotate(10deg); } }
        @keyframes flipR { 0%,100% { transform: rotate(6deg); } 50% { transform: rotate(-10deg); } }
        @keyframes bubbleUp { 0% { transform: translateY(6px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(-28px); opacity: 0; } }
        @keyframes routeMarch { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }

        /* Effects: Sheen, Twinkle, Pulse, Fireflies, Loader */
        @keyframes sheenSweep {
          0% { transform: translateX(-140%) skewX(-22deg); }
          35%, 100% { transform: translateX(220%) skewX(-22deg); }
        }
        @keyframes heartPulse { 0%,100% { transform: scale(1); } 25% { transform: scale(1.22); } 45% { transform: scale(1); } 65% { transform: scale(1.16); } }
        @keyframes ringExpand { 0% { transform: translate(-50%,-50%) scale(0.7); opacity: 0.7; } 100% { transform: translate(-50%,-50%) scale(1.85); opacity: 0; } }
        @keyframes twinkle { 0%,100% { opacity: 0.45; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.25); } }
        @keyframes windowGlow { 0%,100% { opacity: 0.35; } 50% { opacity: 0.95; } }
        @keyframes fireflyFloat {
          0% { transform: translate3d(0, 12px, 0) scale(0.6); opacity: 0; }
          35% { opacity: 0.95; transform: translate3d(14px, -24px, 0) scale(1.15); }
          70% { opacity: 0.7; transform: translate3d(-12px, -62px, 0) scale(0.9); }
          100% { transform: translate3d(10px, -108px, 0) scale(0.4); opacity: 0; }
        }
        @keyframes loaderBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes stripeMove { 0% { background-position-x: 0px; } 100% { background-position-x: 56px; } }
        @keyframes pinBounce { 0%,100% { transform: scale(1.25) translateY(0); } 50% { transform: scale(1.25) translateY(-6px); } }
        @keyframes venuePop { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

        .boat-bob { animation: boatBob 3.1s ease-in-out infinite; }
        .boat-cruise { animation: boatCruise 18s linear infinite; will-change: transform; }
        .sailboat-cruise { animation: sailboatDrift 9s ease-in-out infinite; }
        .wake-pulse { animation: wakePulse 1.4s ease-in-out infinite; }
        .flag-flutter { animation: flagFlutter 1.1s ease-in-out infinite; transform-origin: 33px 34px; }
        .water-shimmer-a { animation: waveA 4.2s ease-in-out infinite; }
        .water-shimmer-b { animation: waveB 4.8s ease-in-out infinite; }

        .cloud-drift-1 { animation: cloud1 16s ease-in-out infinite; }
        .cloud-drift-2 { animation: cloud2 20s ease-in-out infinite; }
        .bird-fly-1 { animation: bird1 17s linear infinite; }
        .bird-fly-2 { animation: bird2 23s linear infinite; }

        .flower-spin-slow { animation: spinSlow 14s linear infinite; transform-box: fill-box; transform-origin: center; }
        .flower-spin-reverse { animation: spinRev 17s linear infinite; transform-box: fill-box; transform-origin: center; }
        .leaf-sway { animation: leafSway 4.2s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
        .leaf-sway-alt { animation: leafSway 4.9s ease-in-out infinite reverse; transform-box: fill-box; transform-origin: bottom center; }
        .vine-breathe { animation: leafSway 6.2s ease-in-out infinite; transform-origin: center; }
        .vine-breathe-alt { animation: leafSway 7s ease-in-out infinite reverse; transform-origin: center; }
        .sway-corner-left { animation: swayCorner 5.2s ease-in-out infinite; transform-origin: top left; }
        .sway-corner-right { animation: swayCorner 5.8s ease-in-out infinite reverse; transform-origin: top right; }
        .sway-toran { animation: toranSway 6.2s ease-in-out infinite; transform-origin: top center; }
        .tree-sway-a { animation: treeSway 4.6s ease-in-out infinite; }
        .tree-sway-b { animation: treeSway 5.4s ease-in-out infinite reverse; }

        .float-gentle { animation: floatGentle 4.2s ease-in-out infinite; }
        .card-float-a { animation: cardFloatA 5.6s ease-in-out infinite; }
        .card-float-b { animation: cardFloatB 5.6s ease-in-out infinite; }

        .butterfly-flight { animation: butterflyPath 18s linear infinite; will-change: transform; }
        .wing-left { animation: wingFlapL 0.42s ease-in-out infinite; transform-origin: right center; }
        .wing-right { animation: wingFlapR 0.42s ease-in-out infinite; transform-origin: left center; }

        .turtle-swim { animation: turtleSwim 4.6s ease-in-out infinite; transform-origin: center; }
        .flipper-left { animation: flipL 1.8s ease-in-out infinite; transform-origin: 36px 50px; }
        .flipper-right { animation: flipR 1.8s ease-in-out infinite; transform-origin: 62px 50px; }
        .bubble-rise-1 { animation: bubbleUp 3.2s ease-in infinite; }
        .bubble-rise-2 { animation: bubbleUp 2.6s ease-in 0.8s infinite; }
        .bubble-rise-3 { animation: bubbleUp 3.8s ease-in 1.5s infinite; }
        .route-march { animation: routeMarch 1.4s linear infinite; }

        .card-sheen {
          background: linear-gradient(105deg, transparent 35%, rgba(255,250,226,0.55) 50%, transparent 65%);
          animation: sheenSweep 5.2s ease-in-out infinite;
        }
        .btn-sheen {
          position: relative;
          overflow: hidden;
        }
        .btn-sheen::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.45) 50%, transparent 70%);
          animation: sheenSweep 3.8s ease-in-out infinite;
        }
        .pulse-heart { animation: heartPulse 1.9s ease-in-out infinite; display: inline-block; }
        .pulse-soft { animation: floatGentle 3.2s ease-in-out infinite; }
        .heart-ripple { animation: ringExpand 2.4s ease-out infinite; }
        .ring-pulse-slow { animation: ringExpand 2.6s ease-out infinite; }
        .twinkle-fast { animation: twinkle 2.3s ease-in-out infinite; }
        .twinkle-slow { animation: twinkle 3.6s ease-in-out infinite; }
        .window-glow-a { animation: windowGlow 2.8s ease-in-out infinite; }
        .window-glow-b { animation: windowGlow 3.7s ease-in-out infinite reverse; }
        .firefly-orb { animation: fireflyFloat 5.5s ease-in-out infinite; }
        .loader-fill { transform-origin: left center; animation: loaderBar 1.75s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .stripe-breeze { animation: stripeMove 8s linear infinite; }
        .pin-bounce { animation: pinBounce 1.8s ease-in-out infinite; }
        .venue-pop { animation: venuePop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>

      {/* Razor-thin Top Floral Scroll Progress Bar (NOT a header!) */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-40 h-[3px] bg-transparent">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#5BA5CE] via-[#F4C95E] to-[#E67D79]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Live 3D Three.js Garden (Spinning Full Flowers + Petals + Bokeh) */}
      <AmbientThreeCanvas />

      {/* Ambient Flapping Butterflies & Swaying Top Corner Floral Garlands */}
      <LivingFloralAtmosphere />

      {/* Mega Flower Fountain & Tap-Burst Canvas */}
      <CelebrationCanvas apiRef={fxApiRef} />

      {/* Discreet Floating Bottom-Right Buttons */}
      {introDone && (
        <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={triggerMegaShower}
            aria-label="Shower flowers"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5C982] bg-[#FFFDF5]/95 text-[#C89B3C] shadow-lg backdrop-blur transition hover:scale-110 active:scale-95 cursor-pointer"
          >
            <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={24} className="flower-spin-slow" />
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Mute chimes' : 'Enable chimes'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2EA] bg-[#FFFFFF]/90 text-[#3C7EA4] shadow-md backdrop-blur transition hover:scale-105 cursor-pointer"
          >
            <Icon name={soundOn ? 'sound-on' : 'sound-off'} className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Toast Message */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C6DCE8] bg-[#FFFFFF]/95 px-5 py-2 text-sm font-semibold text-[#2E5D79] shadow-lg backdrop-blur venue-pop">
          {toast}
        </div>
      )}

      {/* =========================================================
          BOAT LOADER INTRO (With Swirling Flowers + Clouds + Birds)
          ========================================================= */}
      {!introDone && (
        <div
          onClick={handleSkipIntro}
          className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FBFBF8] via-[#EEF6FB] to-[#FBFBF8] transition-opacity duration-600 ${
            introFading ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 scale-100'
          }`}
        >
          {/* Spinning corner flowers around loader */}
          <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={62} className="absolute top-12 left-8 flower-spin-slow opacity-85" />
          <MiniBloomSVG color="#8DC5E6" center="#FFFDF6" size={54} className="absolute top-20 right-10 flower-spin-reverse opacity-85" />
          <MiniBloomSVG color="#F9D66A" center="#D58E30" size={58} className="absolute bottom-20 left-12 flower-spin-reverse opacity-85" />
          <MiniBloomSVG color="#DCC6F2" center="#F7D560" size={52} className="absolute bottom-14 right-10 flower-spin-slow opacity-85" />

          <div className="boat-bob relative z-10">
            <RivaBoatSVG size={126} showWake />
          </div>
          <p className="mt-4 font-hand text-2xl sm:text-3xl font-bold text-[#3C88AE] float-gentle">
            {config.groom} &amp; {config.bride}
          </p>
          <p className="mt-1 text-xs tracking-[0.22em] uppercase text-[#7C97A7]">
            Setting sail with flowers
          </p>
          <div className="mt-5 h-1.5 w-40 overflow-hidden rounded-full bg-[#DCEBF3]">
            <div className="loader-fill h-full w-full rounded-full bg-gradient-to-r from-[#56A0C9] via-[#F4C95E] to-[#E67D79]" />
          </div>
          <span className="mt-5 text-[11px] font-semibold text-[#6F8FA2] pulse-soft">
            Tap anywhere to open &amp; shower flowers
          </span>
        </div>
      )}

      {/* =========================================================
          SEAMLESS VERTICAL EXPERIENCE (No Header / No Tab Clutter)
          ========================================================= */}
      <main className="relative z-10 w-full">
        {/* ---------- 1. HERO SECTION ---------- */}
        <section className="relative flex min-h-[100dvh] flex-col justify-between bg-[#FBFBF8]/70 pt-10 sm:pt-14">
          <div className="relative z-10 px-5 text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#DCE8EF] bg-[#FFFFFF]/80 px-4 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6D8B9D] shadow-sm backdrop-blur-sm">
              <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={14} className="flower-spin-slow" />
              With the blessings of our families
              <MiniBloomSVG color="#F7D560" center="#D58E30" size={14} className="flower-spin-reverse" />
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

            {/* Live Ticking Countdown */}
            <div className="mx-auto mt-5 inline-flex items-center gap-3.5 sm:gap-5 rounded-full border border-[#DCE8EF] bg-[#FFFFFF]/90 px-5 py-2 shadow-md backdrop-blur-sm">
              {[
                { k: 'D', v: countdown.d },
                { k: 'H', v: countdown.h },
                { k: 'M', v: countdown.m },
                { k: 'S', v: countdown.s },
              ].map((it) => (
                <div key={it.k} className="flex items-baseline gap-0.5">
                  <span
                    className={`font-serif-display text-lg sm:text-xl font-bold text-[#2F6280] transition-transform duration-200 ${
                      it.k === 'S' && tickPulse ? 'scale-110 text-[#D64B46]' : ''
                    }`}
                  >
                    {String(it.v).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-semibold text-[#849EAC]">{it.k}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={triggerMegaShower}
                className="btn-sheen inline-flex items-center gap-1.5 rounded-full border border-[#E3C884] bg-gradient-to-r from-[#FFFDF5] to-[#FCEFC8] px-5 py-2 text-xs sm:text-sm font-bold text-[#7A5E21] shadow-sm transition hover:scale-105 cursor-pointer"
              >
                <Icon name="sparkle" className="h-4 w-4 text-[#C8922E]" />
                Shower Flowers
              </button>
            </div>
          </div>

          <div className="mt-4">
            <HeroVillaScene />
          </div>
        </section>

        {/* ---------- 2. FLORAL INVITE NOTE & SCROLL CUE ---------- */}
        <section className="relative bg-[#FBFBF8]/88 px-5 pt-16 pb-6 text-center">
          <Reveal className="relative mx-auto max-w-lg rounded-[26px] border border-[#DCE8EF] bg-[#FFFFFF]/88 px-7 py-9 shadow-[0_14px_34px_rgba(48,96,128,0.08)]">
            <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={38} className="absolute -top-5 -left-4 flower-spin-slow" />
            <MiniBloomSVG color="#8DC5E6" center="#FFFDF6" size={34} className="absolute -bottom-4 -right-3 flower-spin-reverse" />
            <p className="font-hand text-xl sm:text-2xl leading-relaxed text-[#365D75]">
              &ldquo;With flowers blooming and hearts full of joy, we invite you to celebrate the wedding of{' '}
              <span className="font-bold text-[#3C88AE]">{config.groom}</span> &amp;{' '}
              <span className="font-bold text-[#D64B46]">{config.bride}</span>.&rdquo;
            </p>
            <div className="mt-4 flex justify-center text-[#5B95B8] pulse-soft">
              <Icon name="down" className="h-5 w-5" />
            </div>
          </Reveal>
        </section>

        {/* ---------- 3. 3D PLAYING CARDS SECTION ---------- */}
        <section className="relative bg-[#FBFBF8]/85 px-5 py-20 text-center">
          <div className="mx-auto max-w-2xl">
            <Reveal>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#7D99A8]">
                Meet the Couple
              </p>
              <p className="mt-1 font-hand text-2xl font-bold text-[#3C88AE]">
                Tap each card to flip in 3D
              </p>
              <button
                type="button"
                onClick={handleFlipBoth}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D4E2EA] bg-[#FFFFFF]/90 px-4 py-1.5 text-xs font-semibold text-[#3C7EA4] shadow-sm transition hover:bg-[#EDF5FA] cursor-pointer"
              >
                <Icon name="rotate" className="h-3.5 w-3.5" />
                {brideFlipped && groomFlipped ? 'Flip Back Both' : 'Reveal Both Cards'}
              </button>
            </Reveal>

            <div className="mt-12 flex flex-col items-center justify-center gap-10 sm:flex-row sm:gap-10">
              <Reveal delay={80}>
                <PlayingCard3D
                  role="THE BRIDE"
                  rank="Q"
                  name={config.bride}
                  monogram={config.monogramRight}
                  photoSrc={config.bridePhoto}
                  note={config.brideNote}
                  accent="#3C88AE"
                  flipped={brideFlipped}
                  floatClass="card-float-a"
                  onToggle={(e) => handleFlipCard('bride', e)}
                />
              </Reveal>

              {/* Pulsing Heart Crest with expanding ripple rings */}
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <span className="heart-ripple absolute left-1/2 top-1/2 h-12 w-12 rounded-full border border-[#E58F89]" />
                <span className="heart-ripple absolute left-1/2 top-1/2 h-12 w-12 rounded-full border border-[#F2C368]" style={{ animationDelay: '1.1s' }} />
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#DFCCA0] bg-[#FFFDF7] shadow-md">
                  <Icon name="heart" className="h-6 w-6 text-[#D64B46] pulse-heart" />
                </div>
              </div>

              <Reveal delay={160}>
                <PlayingCard3D
                  role="THE GROOM"
                  rank="K"
                  name={config.groom}
                  monogram={config.monogramLeft}
                  photoSrc={config.groomPhoto}
                  note={config.groomNote}
                  accent="#2F5E79"
                  flipped={groomFlipped}
                  floatClass="card-float-b"
                  onToggle={(e) => handleFlipCard('groom', e)}
                />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- 4. STRIPED ORDER OF THE DAY + ROPE + SWIMMING TURTLE ---------- */}
        <OrderOfTheDaySection
          onDownloadICS={(ev) => {
            downloadEventICS(ev, config.groom, config.bride);
            fxApiRef.current?.shower('small');
            showToast(`${ev.title} calendar mein save ho gaya!`);
          }}
        />

        {/* ---------- 5. INTERACTIVE WATERCOLOR MAP ---------- */}
        <VenueMapSection />

        {/* ---------- 6. RSVP SECTION ---------- */}
        <section className="relative bg-[#FBFBF8]/92 px-5 pb-24 pt-10 overflow-hidden">
          <div className="mx-auto max-w-md sm:max-w-lg">
            <Reveal>
              <div className="flex items-center justify-center gap-4 text-left">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D4E2EA] bg-[#EDF5FA] shadow-md boat-bob">
                  <RivaBoatSVG size={48} showWake />
                </div>
                <div>
                  <h2 className="font-hand text-4xl sm:text-5xl font-bold leading-none text-[#3C88AE]">
                    RSVP
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#698393]">
                    Kindly confirm your attendance before 10 Feb 2027
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <form
                onSubmit={handleRSVPSubmit}
                className="relative mt-7 space-y-5 rounded-[26px] border border-[#DCE8EF] bg-[#FFFFFF]/92 p-6 sm:p-8 shadow-[0_18px_42px_rgba(48,96,128,0.1)]"
              >
                <MiniBloomSVG color="#F4A9B0" center="#F7D560" size={32} className="absolute -top-4 -right-3 flower-spin-slow" />
                <MiniBloomSVG color="#F9D66A" center="#D58E30" size={28} className="absolute -bottom-4 -left-3 flower-spin-reverse" />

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
                            ? 'border-[#4D93BC] bg-[#EDF6FB] text-[#2B6689] shadow-sm'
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

                <div className="relative pt-1">
                  <button
                    type="submit"
                    className="btn-sheen flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#58A3CD] to-[#3B84AD] px-6 py-3.5 text-sm font-bold tracking-[0.14em] uppercase text-[#FFFFFF] shadow-[0_12px_26px_rgba(60,136,174,0.32)] transition hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                  >
                    <Icon name="check" className="h-4 w-4" />
                    Send RSVP
                  </button>
                  {/* Animated droplet-heart crest hanging off the corner like the video button! */}
                  <div className="absolute -top-3 -right-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#E58F89] bg-[#FFF1F0] shadow-md">
                    <Icon name="heart" className="h-3.5 w-3.5 text-[#D64B46] pulse-heart" />
                  </div>
                </div>
              </form>
            </Reveal>
          </div>
        </section>

        {/* ---------- 7. FOOTER ---------- */}
        <footer className="relative bg-[#FBFBF8]/90 px-5 py-6 text-center">
          <p className="text-[11px] font-semibold text-[#7A8E9C]">
            Made with ❤️ by{' '}
            <a
              href="https://shubhamkumar.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#3C88AE] underline transition hover:text-[#2F6280]"
            >   
          Shubham Kumar
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
} 

