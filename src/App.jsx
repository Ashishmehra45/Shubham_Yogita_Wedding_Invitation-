import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Calendar,
  MapPin,
  Volume2,
  VolumeX,
  RotateCcw,
  Heart,
  ChevronDown,
  Check,
  SlidersHorizontal,
  X,
  Plus,
  Minus,
  Send,
  Clock,
  Users,
  Shirt
} from 'lucide-react';

// ============================================================
// DEFAULT WEDDING CONFIGURATION (Editable via Customize Drawer)
// ============================================================
const DEFAULT_CONFIG = {
  groom: 'Aarav',
  bride: 'Ananya',
  groomParents: 'Smt. Meera & Shri Rajesh Sharma',
  brideParents: 'Smt. Kavita & Shri Vikram Verma',
  datesDisplay: '18 – 20 February 2027',
  weddingIso: '2027-02-20T19:00:00+05:30',
  city: 'Udaipur, Rajasthan',
  mainVenue: 'The Taj Lake Palace Courtyard',
  ceremonyTimes: {
    matapujan: '09:30 AM',
    haldi: '11:30 AM',
    mehndi: '04:00 PM',
    sangeet: '07:30 PM',
    baraat: '05:30 PM',
    reception: '08:00 PM'
  }
};

// ============================================================
// CEREMONIES DATA (Distinct Fancy Font & Royal Color Theme)
// ============================================================
const CEREMONIES = [
  {
    id: 'matapujan',
    title: 'Mata Pujan',
    subtitle: 'Sacred Blessings & Auspicious Beginnings',
    fontClass: 'font-pinyon',
    accent: '#e06d53',
    accentSoft: 'rgba(224, 109, 83, 0.2)',
    bgHex: '#2c0d0c',
    fogHex: '#3b110f',
    date: '18 February 2027',
    isoStart: '20270218T093000',
    isoEnd: '20270218T113000',
    venue: 'Ganesh Mandir Mandapam',
    dressCode: 'Traditional Crimson or Ivory Silk',
    icon: '🪔',
    description:
      'Invoke divine grace and ancestral blessings with sacred Vedic chants, marigold garlands, and warm earthen diyas as our families unite.'
  },
  {
    id: 'haldi',
    title: 'Haldi',
    subtitle: 'Sunlit Turmeric & Marigold Joy',
    fontClass: 'font-great-vibes',
    accent: '#e5b84b',
    accentSoft: 'rgba(229, 184, 75, 0.22)',
    bgHex: '#2b1e07',
    fogHex: '#3b290a',
    date: '18 February 2027',
    isoStart: '20270218T113000',
    isoEnd: '20270218T140000',
    venue: 'Surya Courtyard Lawn',
    dressCode: 'Shades of Mustard, Marigold & Pearl',
    icon: '🌼',
    description:
      'A sunlit morning of laughter, floral showers, organic haldi rituals, and soulful folk melodies beneath golden drapes.'
  },
  {
    id: 'mehndi',
    title: 'Mehndi',
    subtitle: 'Emerald Botanicals & Henna Artistry',
    fontClass: 'font-alex-brush',
    accent: '#4da885',
    accentSoft: 'rgba(77, 168, 133, 0.2)',
    bgHex: '#07241c',
    fogHex: '#0b3328',
    date: '19 February 2027',
    isoStart: '20270219T160000',
    isoEnd: '20270219T190000',
    venue: 'Bagh-e-Khas Garden Terrace',
    dressCode: 'Emerald Green, Sage & Antique Gold',
    icon: '🌿',
    description:
      'Intricate bridal henna, acoustic sitar harmonies, artisanal mocktails, and vibrant bazaar vibes in a lush royal garden.'
  },
  {
    id: 'sangeet',
    title: 'Sangeet',
    subtitle: 'Starry Night of Music & Celebration',
    fontClass: 'font-great-vibes',
    accent: '#b692f6',
    accentSoft: 'rgba(182, 146, 246, 0.2)',
    bgHex: '#130c29',
    fogHex: '#1d123d',
    date: '19 February 2027',
    isoStart: '20270219T193000',
    isoEnd: '20270220T000000',
    venue: 'Chandra Mahal Ballroom',
    dressCode: 'Glamorous Cocktail, Sequins & Velvet',
    icon: '✨',
    description:
      'An electrifying evening under crystal chandeliers featuring family dance performances, live Sufi fusion, and champagne toasts.'
  },
  {
    id: 'baraat',
    title: 'Baraat',
    subtitle: 'The Royal Procession & Grand Arrival',
    fontClass: 'font-pinyon',
    accent: '#d9536f',
    accentSoft: 'rgba(217, 83, 111, 0.22)',
    bgHex: '#2b0813',
    fogHex: '#3d0b1b',
    date: '20 February 2027',
    isoStart: '20270220T173000',
    isoEnd: '20270220T193000',
    venue: 'Royal Heritage Promenade',
    dressCode: 'Regal Sherwanis, Lehengas & Safas',
    icon: '🎺',
    description:
      'Join the jubilant procession led by royal dhol, brass bands, and vintage chandeliers as the groom arrives to claim his bride.'
  },
  {
    id: 'reception',
    title: 'Reception',
    subtitle: 'Pearl & Champagne Evening Gala',
    fontClass: 'font-alex-brush',
    accent: '#e2c992',
    accentSoft: 'rgba(226, 201, 146, 0.2)',
    bgHex: '#111014',
    fogHex: '#1a1820',
    date: '20 February 2027',
    isoStart: '20270220T200000',
    isoEnd: '20270221T000000',
    venue: 'The Grand Lakefront Pavilion',
    dressCode: 'Black Tie Indian, Champagne & Ivory',
    icon: '🥂',
    description:
      'Celebrate the newlyweds with a curated royal feast, string quartet ambiance, heartfelt toasts, and shimmering lakeside fireworks.'
  }
];

// ============================================================
// HELPER: Download .ics Calendar Invite
// ============================================================
function downloadICS(ceremony, config) {
  const timeStr = config.ceremonyTimes[ceremony.id] || '10:00 AM';
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Royal Wedding Invite//EN',
    'BEGIN:VEVENT',
    `SUMMARY:${ceremony.title} - ${config.groom} & ${config.bride}`,
    `DTSTART:${ceremony.isoStart}`,
    `DTEND:${ceremony.isoEnd}`,
    `LOCATION:${ceremony.venue}, ${config.mainVenue}, ${config.city}`,
    `DESCRIPTION:${ceremony.description} (Scheduled: ${timeStr}). Dress code: ${ceremony.dressCode}.`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ceremony.id}-${config.groom}-${config.bride}.ics`.toLowerCase();
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================
// COMPONENT: WebGL Three.js Background Scene
// ============================================================
function WeddingThreeScene({ activeSection }) {
  const containerRef = useRef(null);
  const activeSectionRef = useRef(activeSection);

  useEffect(() => {
    activeSectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    let mounted = true;
    let animationFrameId;
    let renderer, scene, camera, cleanupListeners;

    const initThree = () => {
      const THREE = window.THREE;
      if (!THREE || !containerRef.current || !mounted) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobile = width < 768;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#220812');
      scene.fog = new THREE.FogExp2('#2e0b18', 0.045);

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, isMobile ? 10.5 : 8.5);

      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(renderer.domElement);

      // Lighting
      const ambientLight = new THREE.AmbientLight('#ffe8c8', 0.9);
      scene.add(ambientLight);

      const keyLight = new THREE.PointLight('#ffd27d', 2.8, 30);
      keyLight.position.set(5, 6, 6);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight('#f5a67a', 1.8, 25);
      rimLight.position.set(-6, -4, 4);
      scene.add(rimLight);

      const backLight = new THREE.DirectionalLight('#fff2d6', 1.1);
      backLight.position.set(0, 5, -5);
      scene.add(backLight);

      // Soft radial canvas texture for luminous organic particles
      const createParticleTexture = (innerColor, outerColor) => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, innerColor);
        grad.addColorStop(0.45, outerColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        const texture = new THREE.CanvasTexture(canvas);
        return texture;
      };

      const goldDustTex = createParticleTexture('rgba(255, 244, 200, 1)', 'rgba(229, 184, 75, 0.35)');
      const petalTex = createParticleTexture('rgba(255, 210, 175, 0.95)', 'rgba(224, 109, 83, 0.25)');

      // Centerpiece Hero Group: Interlocking Gold Wedding Rings + Rotating Mandala Halo
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      const goldMat = new THREE.MeshStandardMaterial({
        color: '#e6c26e',
        metalness: 0.92,
        roughness: 0.18,
        emissive: '#3d2806',
        emissiveIntensity: 0.25
      });

      const roseGoldMat = new THREE.MeshStandardMaterial({
        color: '#e0b090',
        metalness: 0.88,
        roughness: 0.22,
        emissive: '#3b1c0e',
        emissiveIntensity: 0.2
      });

      // Interlocking Rings
      const ringGeo1 = new THREE.TorusGeometry(1.35, 0.085, 24, 96);
      const ring1 = new THREE.Mesh(ringGeo1, goldMat);
      ring1.position.x = -0.55;
      ring1.rotation.set(0.35, 0.4, 0.2);
      heroGroup.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(1.35, 0.085, 24, 96);
      const ring2 = new THREE.Mesh(ringGeo2, roseGoldMat);
      ring2.position.x = 0.55;
      ring2.rotation.set(-0.35, -0.4, -0.15);
      heroGroup.add(ring2);

      // Subtle diamond gem on top of ring 1
      const gemGeo = new THREE.OctahedronGeometry(0.18, 0);
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: '#fff8ee',
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.7,
        thickness: 0.5
      });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.position.set(0, 1.38, 0);
      ring1.add(gem);

      // Mandala / Lotus Geometric Halo Rings
      const haloGroup = new THREE.Group();
      heroGroup.add(haloGroup);

      const thinRingGeo = new THREE.TorusGeometry(2.55, 0.018, 12, 120);
      const thinRing = new THREE.Mesh(thinRingGeo, goldMat);
      haloGroup.add(thinRing);

      const outerHaloGeo = new THREE.TorusGeometry(3.1, 0.012, 10, 120);
      const outerHalo = new THREE.Mesh(outerHaloGeo, goldMat);
      outerHalo.rotation.x = 0.25;
      haloGroup.add(outerHalo);

      // Lotus Petals arranged radially around halo
      const petalCount = 12;
      const lotusGeo = new THREE.OctahedronGeometry(0.22, 0);
      lotusGeo.scale(0.55, 1.5, 0.15);
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        const p = new THREE.Mesh(lotusGeo, i % 2 === 0 ? goldMat : roseGoldMat);
        p.position.set(Math.cos(angle) * 2.55, Math.sin(angle) * 2.55, 0);
        p.rotation.z = angle - Math.PI / 2;
        haloGroup.add(p);
      }

      // Floating Glowing Diyas / Lantern Orbs
      const lanternGroup = new THREE.Group();
      scene.add(lanternGroup);
      const lanternCount = isMobile ? 10 : 18;
      const lanternGeo = new THREE.SphereGeometry(0.09, 12, 12);
      const lanterns = [];

      for (let i = 0; i < lanternCount; i++) {
        const lMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? '#ffe09c' : '#ffbd7a',
          transparent: true,
          opacity: 0.78
        });
        const l = new THREE.Mesh(lanternGeo, lMat);
        const radius = 3.6 + Math.random() * 4.5;
        const angle = Math.random() * Math.PI * 2;
        l.position.set(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 6 - 1.5
        );
        l.userData = {
          baseY: l.position.y,
          speed: 0.4 + Math.random() * 0.6,
          phase: Math.random() * Math.PI * 2
        };
        lanternGroup.add(l);
        lanterns.push(l);
      }

      // Gold Dust Particles
      const dustCount = isMobile ? 140 : 320;
      const dustGeo = new THREE.BufferGeometry();
      const dustPositions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3] = (Math.random() - 0.5) * 18;
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dustMat = new THREE.PointsMaterial({
        size: isMobile ? 0.22 : 0.25,
        map: goldDustTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      // Soft Floating Marigold / Rose Petals
      const petalParticleCount = isMobile ? 45 : 90;
      const petalGeo = new THREE.BufferGeometry();
      const petalPositions = new Float32Array(petalParticleCount * 3);
      for (let i = 0; i < petalParticleCount; i++) {
        petalPositions[i * 3] = (Math.random() - 0.5) * 16;
        petalPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
      const petalMat = new THREE.PointsMaterial({
        size: isMobile ? 0.34 : 0.38,
        map: petalTex,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const petalPoints = new THREE.Points(petalGeo, petalMat);
      scene.add(petalPoints);

      // Pointer & Scroll State
      let mouseX = 0;
      let mouseY = 0;
      let scrollProgress = 0;

      const onPointerMove = (e) => {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        mouseX = (clientX / window.innerWidth - 0.5) * 2;
        mouseY = (clientY / window.innerHeight - 0.5) * 2;
      };

      const onScroll = () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      };

      const onResize = () => {
        if (!mounted) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const mobileNow = w < 768;
        camera.aspect = w / h;
        camera.position.z = mobileNow ? 10.5 : 8.5;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('touchmove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);

      cleanupListeners = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onPointerMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      };

      // Palette lookup for smooth color interpolation
      const paletteMap = {
        hero: { bg: '#220812', fog: '#2e0b18' },
        matapujan: { bg: '#2c0d0c', fog: '#3b110f' },
        haldi: { bg: '#2b1e07', fog: '#3b290a' },
        mehndi: { bg: '#07241c', fog: '#0b3328' },
        sangeet: { bg: '#130c29', fog: '#1d123d' },
        baraat: { bg: '#2b0813', fog: '#3d0b1b' },
        reception: { bg: '#111014', fog: '#1a1820' },
        rsvp: { bg: '#220812', fog: '#2e0b18' }
      };

      const targetBg = new THREE.Color('#220812');
      const targetFog = new THREE.Color('#2e0b18');
      const clock = new THREE.Clock();

      const animate = () => {
        if (!mounted) return;
        animationFrameId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();
        const sectionKey = activeSectionRef.current || 'hero';
        const palette = paletteMap[sectionKey] || paletteMap.hero;

        targetBg.set(palette.bg);
        targetFog.set(palette.fog);
        scene.background.lerp(targetBg, 0.035);
        scene.fog.color.lerp(targetFog, 0.035);

        if (!reducedMotion) {
          heroGroup.rotation.y = elapsed * 0.16 + mouseX * 0.25;
          heroGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.08 + mouseY * 0.18;
          haloGroup.rotation.z = -elapsed * 0.12;
          dustPoints.rotation.y = elapsed * 0.03;
          petalPoints.rotation.y = -elapsed * 0.04;
          petalPoints.position.y = Math.sin(elapsed * 0.3) * 0.4;

          lanterns.forEach((l) => {
            l.position.y = l.userData.baseY + Math.sin(elapsed * l.userData.speed + l.userData.phase) * 0.35;
          });
        }

        // Scroll-linked subtle camera glide & hero shift
        const targetHeroY = scrollProgress * 2.2 - 0.1;
        heroGroup.position.y += (targetHeroY - heroGroup.position.y) * 0.05;
        camera.position.x += (mouseX * 0.65 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 0.45 - scrollProgress * 1.2 - camera.position.y) * 0.04;
        camera.lookAt(0, heroGroup.position.y * 0.35, 0);

        renderer.render(scene, camera);
      };

      animate();
    };

    // Load Three.js dynamically if not already present
    if (window.THREE) {
      initThree();
    } else {
      const existingScript = document.querySelector('script[data-threejs]');
      if (existingScript) {
        existingScript.addEventListener('load', initThree);
      } else {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        script.async = true;
        script.setAttribute('data-threejs', 'true');
        script.onload = initThree;
        document.head.appendChild(script);
      }
    }

    return () => {
      mounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (cleanupListeners) cleanupListeners();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}

// ============================================================
// COMPONENT: Golden Confetti Burst (Canvas Overlay for RSVP)
// ============================================================
function ConfettiBurst({ trigger }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#f5d98a', '#e5b84b', '#d9536f', '#ffe8c8', '#4da885'];
    const particles = Array.from({ length: 110 }).map(() => ({
      x: canvas.width / 2,
      y: canvas.height * 0.65,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 5,
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      opacity: 1
    }));

    let frameId;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.vRot;
        p.opacity -= 0.011;
        if (p.opacity > 0) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      });
      if (alive) {
        frameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    render();
    return () => cancelAnimationFrame(frameId);
  }, [trigger]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
}

// ============================================================
// COMPONENT: Interactive Silk Ribbon Opening Overlay
// ============================================================
function SilkRibbonGate({ isOpen, onComplete, groomInitial, brideInitial }) {
  // Stage: 'idle' -> 'seal' -> 'ribbons' -> 'curtains' -> 'done'
  const [stage, setStage] = useState('idle');
  const dustCanvasRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setStage('idle');
    }
  }, [isOpen]);

  // Shimmering gold dust canvas behind ribbon
  useEffect(() => {
    if (!isOpen) return;
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const specks = Array.from({ length: 55 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2.2,
      a: Math.random(),
      s: 0.008 + Math.random() * 0.02,
      vy: -0.15 - Math.random() * 0.35
    }));

    let raf;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      specks.forEach((sp) => {
        sp.a += sp.s;
        sp.y += sp.vy;
        if (sp.y < -10) sp.y = canvas.height + 10;
        const alpha = (Math.sin(sp.a) * 0.5 + 0.5) * 0.7;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 217, 138, ${alpha})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  const handleUntie = () => {
    if (stage !== 'idle') return;
    setStage('seal');
    setTimeout(() => setStage('ribbons'), 420);
    setTimeout(() => setStage('curtains'), 1150);
    setTimeout(() => {
      setStage('done');
      onComplete();
    }, 2050);
  };

  if (!isOpen && stage === 'done') return null;

  const isSealGone = stage !== 'idle';
  const isRibbonSplit = stage === 'ribbons' || stage === 'curtains' || stage === 'done';
  const isCurtainOpen = stage === 'curtains' || stage === 'done';

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden select-none transition-opacity duration-500 ${
        stage === 'done' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ height: '100dvh' }}
      onClick={handleUntie}
      role="button"
      tabIndex={0}
      aria-label="Tap to untie ribbon and open wedding invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleUntie();
      }}
    >
      {/* Left Velvet Curtain Door */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          background: 'linear-gradient(135deg, #220812 0%, #3b0f20 60%, #240813 100%)',
          boxShadow: 'inset -18px 0 40px rgba(0,0,0,0.55)',
          transform: isCurtainOpen ? 'translateX(-100%)' : 'translateX(0%)'
        }}
      />

      {/* Right Velvet Curtain Door */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{
          background: 'linear-gradient(225deg, #220812 0%, #3b0f20 60%, #240813 100%)',
          boxShadow: 'inset 18px 0 40px rgba(0,0,0,0.55)',
          transform: isCurtainOpen ? 'translateX(100%)' : 'translateX(0%)'
        }}
      />

      {/* Subtle Vignette + Gold Dust */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          isCurtainOpen ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: 'radial-gradient(circle at center, rgba(229,184,75,0.08) 0%, rgba(15,4,8,0.68) 100%)'
        }}
      />
      <canvas
        ref={dustCanvasRef}
        className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
          isCurtainOpen ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Vertical Satin Gold Ribbon (Top & Bottom Split) */}
      <div
        className="absolute left-1/2 top-0 w-12 sm:w-16 h-1/2 -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(0.55,0,0.2,1)] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, #8b6921 0%, #e7c873 25%, #fff2c4 50%, #d4af55 75%, #7c5c19 100%)',
          boxShadow: '0 0 28px rgba(0,0,0,0.55)',
          borderLeft: '1px dashed rgba(255,242,196,0.55)',
          borderRight: '1px dashed rgba(255,242,196,0.55)',
          transform: isRibbonSplit ? 'translate(-50%, -115%)' : 'translate(-50%, 0%)'
        }}
      />
      <div
        className="absolute left-1/2 bottom-0 w-12 sm:w-16 h-1/2 -translate-x-1/2 transition-transform duration-700 ease-[cubic-bezier(0.55,0,0.2,1)] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, #8b6921 0%, #e7c873 25%, #fff2c4 50%, #d4af55 75%, #7c5c19 100%)',
          boxShadow: '0 0 28px rgba(0,0,0,0.55)',
          borderLeft: '1px dashed rgba(255,242,196,0.55)',
          borderRight: '1px dashed rgba(255,242,196,0.55)',
          transform: isRibbonSplit ? 'translate(-50%, 115%)' : 'translate(-50%, 0%)'
        }}
      />

      {/* Horizontal Satin Gold Ribbon (Left & Right Split) */}
      <div
        className="absolute top-1/2 left-0 h-12 sm:h-16 w-1/2 -translate-y-1/2 transition-transform duration-700 ease-[cubic-bezier(0.55,0,0.2,1)] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #8b6921 0%, #e7c873 25%, #fff2c4 50%, #d4af55 75%, #7c5c19 100%)',
          boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          borderTop: '1px dashed rgba(255,242,196,0.55)',
          borderBottom: '1px dashed rgba(255,242,196,0.55)',
          transform: isRibbonSplit ? 'translate(-115%, -50%)' : 'translate(0%, -50%)'
        }}
      />
      <div
        className="absolute top-1/2 right-0 h-12 sm:h-16 w-1/2 -translate-y-1/2 transition-transform duration-700 ease-[cubic-bezier(0.55,0,0.2,1)] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #8b6921 0%, #e7c873 25%, #fff2c4 50%, #d4af55 75%, #7c5c19 100%)',
          boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
          borderTop: '1px dashed rgba(255,242,196,0.55)',
          borderBottom: '1px dashed rgba(255,242,196,0.55)',
          transform: isRibbonSplit ? 'translate(115%, -50%)' : 'translate(0%, -50%)'
        }}
      />

      {/* Central Sculpted Satin Bow + Embossed Wax Seal */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div
          className={`relative flex items-center justify-center transition-all duration-700 ease-out ${
            isSealGone ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Left Bow Loop */}
          <div
            className="w-24 h-16 sm:w-32 sm:h-20 rounded-full -mr-6 transition-transform duration-700"
            style={{
              background: 'linear-gradient(135deg, #fff0be 0%, #d4af55 45%, #7e5d19 100%)',
              transform: isRibbonSplit ? 'rotate(-40deg) translateX(-80px)' : 'rotate(-16deg)',
              boxShadow: '0 12px 24px rgba(0,0,0,0.5), inset 0 2px 10px rgba(255,255,255,0.6)'
            }}
          />
          {/* Right Bow Loop */}
          <div
            className="w-24 h-16 sm:w-32 sm:h-20 rounded-full -ml-6 transition-transform duration-700"
            style={{
              background: 'linear-gradient(225deg, #fff0be 0%, #d4af55 45%, #7e5d19 100%)',
              transform: isRibbonSplit ? 'rotate(40deg) translateX(80px)' : 'rotate(16deg)',
              boxShadow: '0 12px 24px rgba(0,0,0,0.5), inset 0 2px 10px rgba(255,255,255,0.6)'
            }}
          />

          {/* Embossed Wax Seal Crest */}
          <div
            className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #8e2438 0%, #520d1d 70%, #340610 100%)',
              border: '3px solid #e7c873',
              boxShadow:
                '0 14px 36px rgba(0,0,0,0.7), inset 0 0 18px rgba(255,220,145,0.35), 0 0 30px rgba(229,184,75,0.35)'
            }}
          >
            <div className="w-[82%] h-[82%] rounded-full border border-[#e7c873]/60 flex items-center justify-center">
              <span className="font-cinzel text-lg sm:text-xl font-bold tracking-wider text-[#f8e1a2]">
                {groomInitial} &amp; {brideInitial}
              </span>
            </div>
          </div>
        </div>

        {/* Tap CTA Pill */}
        <div
          className={`mt-14 sm:mt-16 transition-all duration-500 ${
            isSealGone ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="px-6 py-3 rounded-full bg-black/50 backdrop-blur-md border border-[#e7c873]/60 text-[#f8e6b4] font-jakarta text-xs sm:text-sm tracking-[0.2em] uppercase shadow-2xl animate-pulse">
            Tap to Untie &amp; Open Invitation
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: Glassmorphic 3D-Tilt Ceremony Card
// ============================================================
function CeremonyCard({ ceremony, config, index }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 8,
      ry: (x - 0.5) * 8,
      gx: x * 100,
      gy: y * 100
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const time = config.ceremonyTimes[ceremony.id] || '10:00 AM';
  const isEven = index % 2 === 0;

  return (
    <section
      id={ceremony.id}
      data-section={ceremony.id}
      className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <div className={`flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-8 md:gap-12`}>
        {/* Decorative Timeline Emblem Column */}
        <div className="hidden md:flex flex-col items-center justify-center w-1/3 text-center">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl border shadow-2xl mb-4"
            style={{
              backgroundColor: ceremony.accentSoft,
              borderColor: ceremony.accent
            }}
          >
            {ceremony.icon}
          </div>
          <p className="font-cinzel text-xs tracking-[0.28em] uppercase text-[#e8d5a8]/80">
            Chapter 0{index + 1}
          </p>
          <p className="font-cormorant text-lg italic text-[#f8f1e1]/75 mt-1">
            {ceremony.date}
          </p>
        </div>

        {/* 3D Tilt Glass Card */}
        <div className="w-full md:w-2/3" style={{ perspective: '1000px' }}>
          <div
            ref={cardRef}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            className="relative rounded-3xl p-6 sm:p-9 bg-[#12070c]/65 backdrop-blur-xl border transition-transform duration-200 ease-out shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden"
            style={{
              borderColor: `${ceremony.accent}55`,
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            }}
          >
            {/* Interactive Glare Highlight */}
            <div
              className="absolute inset-0 pointer-events-none opacity-35 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${ceremony.accent}55 0%, transparent 55%)`
              }}
            />

            <div className="relative z-10">
              {/* Mobile Emblem + Date */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-jakarta tracking-[0.18em] uppercase border"
                  style={{
                    backgroundColor: ceremony.accentSoft,
                    borderColor: `${ceremony.accent}66`,
                    color: '#fff6e0'
                  }}
                >
                  <span>{ceremony.icon}</span>
                  <span>{ceremony.date}</span>
                </span>
                <span className="font-jakarta text-xs text-[#e8d5a8]/75 tracking-widest uppercase">
                  0{index + 1} / 06
                </span>
              </div>

              {/* Ultra-Fancy Calligraphy Title */}
              <h2
                className={`${ceremony.fontClass} text-5xl sm:text-6xl lg:text-7xl leading-none mb-2`}
                style={{
                  color: '#fff3d4',
                  textShadow: `0 4px 24px ${ceremony.accent}66`
                }}
              >
                {ceremony.title}
              </h2>

              <p
                className="font-cormorant text-lg sm:text-xl italic mb-5"
                style={{ color: ceremony.accent }}
              >
                {ceremony.subtitle}
              </p>

              <p className="font-cormorant text-base sm:text-lg leading-relaxed text-[#f6eee0]/90 mb-6">
                {ceremony.description}
              </p>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                  <Clock className="w-4 h-4 mt-1 shrink-0" style={{ color: ceremony.accent }} />
                  <div>
                    <div className="font-jakarta text-[10px] uppercase tracking-widest text-white/55">
                      Time
                    </div>
                    <div className="font-cormorant text-lg text-[#fff7e6] font-semibold">
                      {time} Onwards
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                  <MapPin className="w-4 h-4 mt-1 shrink-0" style={{ color: ceremony.accent }} />
                  <div>
                    <div className="font-jakarta text-[10px] uppercase tracking-widest text-white/55">
                      Venue
                    </div>
                    <div className="font-cormorant text-lg text-[#fff7e6] font-semibold leading-snug">
                      {ceremony.venue}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dress Code */}
              <div className="flex items-center gap-2.5 text-sm text-[#f3e6cb]/85 mb-7 font-jakarta">
                <Shirt className="w-4 h-4 shrink-0" style={{ color: ceremony.accent }} />
                <span>
                  <strong className="text-white/95">Dress Code:</strong> {ceremony.dressCode}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => downloadICS(ceremony, config)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-jakarta text-xs uppercase tracking-[0.15em] font-semibold text-[#1c0b0e] transition-transform active:scale-95 hover:brightness-110"
                  style={{
                    background: 'linear-gradient(135deg, #f7e1a0 0%, #d4af55 100%)'
                  }}
                >
                  <Calendar className="w-4 h-4" />
                  Add to Calendar
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${ceremony.venue}, ${config.mainVenue}, ${config.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-jakarta text-xs uppercase tracking-[0.15em] font-medium text-[#f8ebd0] border border-[#e7c873]/40 bg-white/[0.04] hover:bg-white/[0.1] transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  View Map
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// MAIN APPLICATION
// ============================================================
export default function App() {
  // Load custom config from localStorage
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('royal_wedding_config_v1');
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [ribbonOpen, setRibbonOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('hero');
  const [audioOn, setAudioOn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // RSVP State
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpContact, setRsvpContact] = useState('');
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpEvents, setRsvpEvents] = useState(CEREMONIES.map((c) => c.id));
  const [rsvpWishes, setRsvpWishes] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(() => {
    try {
      const saved = localStorage.getItem('royal_wedding_rsvp_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Web Audio API gentle ambient chime
  const audioCtxRef = useRef(null);
  const audioIntervalRef = useRef(null);

  const toggleAudio = useCallback(() => {
    if (audioOn) {
      clearInterval(audioIntervalRef.current);
      setAudioOn(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let noteIdx = 0;
      const playChime = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(scale[noteIdx % scale.length], ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 3);
        noteIdx = Math.floor(Math.random() * scale.length);
      };

      playChime();
      audioIntervalRef.current = setInterval(playChime, 2600);
      setAudioOn(true);
    } catch {
      setAudioOn(false);
    }
  }, [audioOn]);

  useEffect(() => {
    return () => {
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    };
  }, []);

  // Load Google Fonts dynamically
  useEffect(() => {
    const id = 'royal-wedding-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel+Decorative:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Great+Vibes&family=Pinyon+Script&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Save config to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('royal_wedding_config_v1', JSON.stringify(config));
    } catch {
      // ignore storage quota errors
    }
  }, [config]);

  // IntersectionObserver for scroll-synced 3D background color
  useEffect(() => {
    const sections = document.querySelectorAll('[data-section]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.getAttribute('data-section'));
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Countdown timer
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  useEffect(() => {
    const tick = () => {
      const target = new Date(config.weddingIso).getTime();
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60)
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [config.weddingIso]);

  const groomInitial = useMemo(() => (config.groom || 'A').charAt(0).toUpperCase(), [config.groom]);
  const brideInitial = useMemo(() => (config.bride || 'A').charAt(0).toUpperCase(), [config.bride]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleEventChip = (id) => {
    setRsvpEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    const entry = {
      name: rsvpName.trim(),
      contact: rsvpContact.trim(),
      guests: rsvpGuests,
      events: rsvpEvents,
      wishes: rsvpWishes.trim(),
      submittedAt: new Date().toLocaleDateString()
    };
    setRsvpSubmitted(entry);
    setConfettiTrigger((c) => c + 1);
    try {
      localStorage.setItem('royal_wedding_rsvp_v1', JSON.stringify(entry));
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#220812] text-[#f8f1e1] selection:bg-[#e5b84b]/30 selection:text-white">
      {/* Inline Typography & Utility Styles */}
      <style>{`
        .font-great-vibes { font-family: 'Great Vibes', cursive; }
        .font-pinyon { font-family: 'Pinyon Script', cursive; }
        .font-alex-brush { font-family: 'Alex Brush', cursive; }
        .font-cinzel { font-family: 'Cinzel Decorative', serif; }
        .font-cormorant { font-family: 'Cormorant Garamond', serif; }
        .font-jakarta { font-family: 'Plus Jakarta Sans', sans-serif; }
        .gold-foil-text {
          background: linear-gradient(135deg, #fff3cc 0%, #e6c26e 40%, #cfa143 65%, #fff0c2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Live 3D WebGL Scene */}
      <WeddingThreeScene activeSection={activeSection} />

      {/* Confetti Burst on RSVP */}
      <ConfettiBurst trigger={confettiTrigger} />

      {/* Interactive Silk Ribbon Opening Gate */}
      <SilkRibbonGate
        isOpen={ribbonOpen}
        onComplete={() => setRibbonOpen(false)}
        groomInitial={groomInitial}
        brideInitial={brideInitial}
      />

      {/* Floating Glassmorphic Top Header */}
      <header className="fixed top-0 inset-x-0 z-30 px-3 sm:px-6 pt-3 pointer-events-none">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 px-4 py-2.5 rounded-full bg-[#1a070e]/65 backdrop-blur-xl border border-[#e7c873]/30 shadow-2xl pointer-events-auto">
          <button
            onClick={() => scrollToSection('hero')}
            className="font-cinzel text-sm sm:text-base font-bold tracking-[0.18em] text-[#f7e1a0] whitespace-nowrap"
          >
            {groomInitial} &amp; {brideInitial}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRibbonOpen(true)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-[#e7c873]/35 text-[#f7e1a0] font-jakarta text-[11px] uppercase tracking-wider transition-colors"
              title="Replay Ribbon Opening"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Replay Ribbon</span>
            </button>

            <button
              onClick={toggleAudio}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-[#e7c873]/35 text-[#f7e1a0] transition-colors"
              aria-label={audioOn ? 'Mute ambient chime' : 'Play ambient chime'}
              title={audioOn ? 'Mute Chimes' : 'Play Soft Chimes'}
            >
              {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
            </button>
          </div>
        </div>

        {/* Quick Scrollable Ceremony Pill Bar */}
        <nav className="max-w-4xl mx-auto mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pointer-events-auto justify-start sm:justify-center">
          {CEREMONIES.map((c) => (
            <button
              key={c.id}
              onClick={() => scrollToSection(c.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full font-jakarta text-[11px] uppercase tracking-[0.14em] border transition-all backdrop-blur-md ${
                activeSection === c.id
                  ? 'bg-[#e7c873] text-[#1c0910] border-[#e7c873] font-semibold'
                  : 'bg-[#1a070e]/55 text-[#f5e7c6]/85 border-white/15 hover:border-[#e7c873]/50'
              }`}
            >
              {c.title}
            </button>
          ))}
          <button
            onClick={() => scrollToSection('rsvp')}
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-jakarta text-[11px] uppercase tracking-[0.14em] border transition-all backdrop-blur-md ${
              activeSection === 'rsvp'
                ? 'bg-[#e7c873] text-[#1c0b0e] border-[#e7c873] font-semibold'
                : 'bg-[#1a070e]/55 text-[#f5e7c6]/85 border-white/15 hover:border-[#e7c873]/50'
            }`}
          >
            RSVP
          </button>
        </nav>
      </header>

      {/* Main Content Layer */}
      <main className="relative z-10">
        {/* HERO SECTION */}
        <section
          id="hero"
          data-section="hero"
          className="min-h-[100dvh] flex flex-col items-center justify-center text-center px-4 pt-32 pb-16"
        >
          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-3 text-[#e7c873] mb-4">
              <span className="h-px w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#e7c873]" />
              <span className="font-cinzel text-[11px] sm:text-xs tracking-[0.35em] uppercase">
                Shubh Vivah
              </span>
              <span className="h-px w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#e7c873]" />
            </div>

            <p className="font-cormorant text-base sm:text-xl italic text-[#f6e8ca]/85 mb-3">
              With the blessings of the Almighty &amp; our beloved families
            </p>

            {/* Huge Gold Foil Script Couple Names */}
            <h1 className="font-great-vibes text-6xl sm:text-8xl lg:text-9xl gold-foil-text leading-[1.05] drop-shadow-[0_10px_30px_rgba(0,0,0,0.65)] mb-4">
              {config.groom} <span className="text-4xl sm:text-6xl align-middle">&amp;</span> {config.bride}
            </h1>

            <p className="font-cormorant text-base sm:text-lg text-[#f2e5c9]/80 max-w-xl mx-auto mb-6">
              {config.groomParents} <span className="mx-2 text-[#e7c873]">•</span> {config.brideParents}
            </p>

            <div className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-2.5 rounded-full bg-[#1a070e]/60 backdrop-blur-md border border-[#e7c873]/40 mb-10">
              <span className="font-cinzel text-xs sm:text-sm tracking-[0.2em] text-[#f8e6b4]">
                {config.datesDisplay}
              </span>
              <span className="text-[#e7c873]/60">|</span>
              <span className="font-cormorant text-base sm:text-lg text-[#fff5e0]">
                {config.city}
              </span>
            </div>

            {/* Live Countdown Tiles */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto mb-12">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hours', value: countdown.hours },
                { label: 'Mins', value: countdown.mins },
                { label: 'Secs', value: countdown.secs }
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 sm:p-4 rounded-2xl bg-[#16060b]/70 backdrop-blur-md border border-[#e7c873]/30 shadow-xl"
                >
                  <div className="font-jakarta text-2xl sm:text-3xl font-bold text-[#f7e1a0] tabular-nums">
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="font-jakarta text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#f3e5c7]/70 mt-1">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Scroll Indicator */}
            <button
              onClick={() => scrollToSection('matapujan')}
              className="inline-flex flex-col items-center gap-2 text-[#e7c873]/80 hover:text-[#f8e6b4] transition-colors"
            >
              <span className="font-jakarta text-[10px] uppercase tracking-[0.28em]">
                Explore Celebrations
              </span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </button>
          </div>
        </section>

        {/* ALL 6 CEREMONIES */}
        <div className="relative">
          {/* Subtle central timeline line on desktop */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#e7c873]/25 to-transparent pointer-events-none" />
          {CEREMONIES.map((ceremony, index) => (
            <CeremonyCard key={ceremony.id} ceremony={ceremony} config={config} index={index} />
          ))}
        </div>

        {/* INTERACTIVE RSVP SECTION */}
        <section
          id="rsvp"
          data-section="rsvp"
          className="relative py-20 sm:py-28 px-4 sm:px-6 max-w-2xl mx-auto"
        >
          <div className="rounded-3xl p-6 sm:p-10 bg-[#14070d]/75 backdrop-blur-xl border border-[#e7c873]/40 shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
            <div className="text-center mb-8">
              <p className="font-cinzel text-[11px] tracking-[0.3em] uppercase text-[#e7c873] mb-2">
                Kindly Respond
              </p>
              <h2 className="font-great-vibes text-5xl sm:text-6xl gold-foil-text mb-2">
                RSVP
              </h2>
              <p className="font-cormorant text-lg text-[#f5e9cf]/80">
                Your presence is our greatest blessing
              </p>
            </div>

            {rsvpSubmitted ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#e7c873]/20 border border-[#e7c873] flex items-center justify-center text-[#f7e1a0]">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="font-cinzel text-xl text-[#f7e1a0] tracking-wider">
                  We Can&apos;t Wait to Celebrate With You!
                </h3>
                <p className="font-cormorant text-lg text-[#fff5e2]/90">
                  Thank you, <strong>{rsvpSubmitted.name}</strong>! Your pass for{' '}
                  <strong>{rsvpSubmitted.guests} guest(s)</strong> covering{' '}
                  <strong>{rsvpSubmitted.events.length} celebration(s)</strong> is confirmed.
                </p>
                {rsvpSubmitted.wishes && (
                  <p className="font-cormorant italic text-base text-[#e7c873]/90 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
                    &ldquo;{rsvpSubmitted.wishes}&rdquo;
                  </p>
                )}
                <button
                  onClick={() => {
                    setRsvpSubmitted(null);
                    localStorage.removeItem('royal_wedding_rsvp_v1');
                  }}
                  className="mt-2 px-5 py-2 rounded-full border border-[#e7c873]/40 font-jakarta text-xs uppercase tracking-widest text-[#f7e1a0] hover:bg-white/[0.08]"
                >
                  Update Response
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                <div>
                  <label className="block font-jakarta text-[11px] uppercase tracking-widest text-[#e7c873] mb-1.5">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g. Rohan & Priya Malhotra"
                    className="w-full min-h-[46px] px-4 rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#e7c873] outline-none text-[#fff6e5] placeholder:text-white/35 font-jakarta text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-jakarta text-[11px] uppercase tracking-widest text-[#e7c873] mb-1.5">
                      Phone or Email
                    </label>
                    <input
                      type="text"
                      value={rsvpContact}
                      onChange={(e) => setRsvpContact(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full min-h-[46px] px-4 rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#e7c873] outline-none text-[#fff6e5] placeholder:text-white/35 font-jakarta text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-jakarta text-[11px] uppercase tracking-widest text-[#e7c873] mb-1.5">
                      Number of Guests
                    </label>
                    <div className="flex items-center justify-between min-h-[46px] px-3 rounded-xl bg-white/[0.06] border border-white/15">
                      <button
                        type="button"
                        onClick={() => setRsvpGuests((g) => Math.max(1, g - 1))}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#f7e1a0]"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="inline-flex items-center gap-2 font-jakarta font-semibold text-sm">
                        <Users className="w-4 h-4 text-[#e7c873]" />
                        {rsvpGuests}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRsvpGuests((g) => Math.min(10, g + 1))}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#f7e1a0]"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-jakarta text-[11px] uppercase tracking-widest text-[#e7c873] mb-2">
                    Select Celebrations Attending
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CEREMONIES.map((c) => {
                      const active = rsvpEvents.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleEventChip(c.id)}
                          className={`min-h-[40px] px-3.5 py-1.5 rounded-full font-jakarta text-xs border transition-all ${
                            active
                              ? 'bg-[#e7c873] text-[#1c0910] border-[#e7c873] font-semibold'
                              : 'bg-white/[0.05] text-[#f5e7c6]/80 border-white/15 hover:border-[#e7c873]/50'
                          }`}
                        >
                          {c.icon} {c.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-jakarta text-[11px] uppercase tracking-widest text-[#e7c873] mb-1.5">
                    Wishes &amp; Blessings
                  </label>
                  <textarea
                    rows={3}
                    value={rsvpWishes}
                    onChange={(e) => setRsvpWishes(e.target.value)}
                    placeholder="Write a heartfelt note for the couple..."
                    className="w-full p-4 rounded-xl bg-white/[0.06] border border-white/15 focus:border-[#e7c873] outline-none text-[#fff6e5] placeholder:text-white/35 font-jakarta text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full font-jakarta text-xs uppercase tracking-[0.2em] font-bold text-[#1c0910] shadow-xl transition-transform active:scale-[0.98] hover:brightness-110"
                  style={{
                    background: 'linear-gradient(135deg, #f7e1a0 0%, #d4af55 100%)'
                  }}
                >
                  <Send className="w-4 h-4" />
                  Confirm Attendance
                </button>
              </form>
            )}
          </div>
        </section>

        {/* ROYAL FOOTER */}
        <footer className="relative z-10 py-14 px-4 text-center border-t border-[#e7c873]/20 bg-[#12060b]/55 backdrop-blur-md">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="font-great-vibes text-4xl sm:text-5xl gold-foil-text">
              {config.groom} &amp; {config.bride}
            </div>
            <p className="font-cormorant text-base sm:text-lg text-[#f3e5c7]/80">
              {config.mainVenue}, {config.city} • {config.datesDisplay}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setRibbonOpen(true)}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#e7c873]/40 text-[#f7e1a0] font-jakarta text-xs uppercase tracking-wider hover:bg-white/[0.08]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay Ribbon
              </button>
              <button
                onClick={() => setDrawerOpen(true)}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#e7c873]/40 text-[#f7e1a0] font-jakarta text-xs uppercase tracking-wider hover:bg-white/[0.08]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Customize Invite
              </button>
            </div>
            <p className="font-jakarta text-[11px] text-white/40 pt-4 flex items-center justify-center gap-1.5">
              Crafted with <Heart className="w-3 h-3 text-[#e7c873] fill-[#e7c873]" /> for a Royal Celebration
            </p>
          </div>
        </footer>
      </main>

      {/* CUSTOMIZE DRAWER (Bottom Sheet / Side Panel) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-full sm:max-w-lg max-h-[85dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-6 bg-[#1e0911] border border-[#e7c873]/40 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 text-[#f7e1a0]">
                <Sparkles className="w-4 h-4" />
                <h3 className="font-cinzel text-lg tracking-wider">Customize Invitation</h3>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#f7e1a0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 font-jakarta text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#e7c873] mb-1">
                    Groom Name
                  </label>
                  <input
                    value={config.groom}
                    onChange={(e) => setConfig({ ...config, groom: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 outline-none focus:border-[#e7c873] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#e7c873] mb-1">
                    Bride Name
                  </label>
                  <input
                    value={config.bride}
                    onChange={(e) => setConfig({ ...config, bride: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 outline-none focus:border-[#e7c873] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#e7c873] mb-1">
                  Wedding Dates Display
                </label>
                <input
                  value={config.datesDisplay}
                  onChange={(e) => setConfig({ ...config, datesDisplay: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 outline-none focus:border-[#e7c873] text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[#e7c873] mb-1">
                  Venue City
                </label>
                <input
                  value={config.city}
                  onChange={(e) => setConfig({ ...config, city: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 outline-none focus:border-[#e7c873] text-white"
                />
              </div>

              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-widest text-[#e7c873] mb-2">
                  Ceremony Timings
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {CEREMONIES.map((c) => (
                    <div key={c.id}>
                      <label className="block text-[10px] text-white/60 mb-1">{c.title}</label>
                      <input
                        value={config.ceremonyTimes[c.id]}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            ceremonyTimes: {
                              ...config.ceremonyTimes,
                              [c.id]: e.target.value
                            }
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/15 outline-none focus:border-[#e7c873] text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  onClick={() => setConfig(DEFAULT_CONFIG)}
                  className="flex-1 py-2.5 rounded-full border border-white/20 text-xs uppercase tracking-wider text-white/80 hover:bg-white/10"
                >
                  Reset Defaults
                </button>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-[#e7c873] text-[#1c0910] font-semibold text-xs uppercase tracking-wider"
                >
                  Save &amp; Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}