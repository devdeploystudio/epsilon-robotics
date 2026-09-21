/* ==================================================
   EPSILON ROBOTICS — Interactions & Animations
   ================================================== */
(() => {
  gsap.registerPlugin(ScrollTrigger);

  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ocultar las palabras del título ya, antes de que el loader termine de
  // deslizarse: si no, quedan visibles un instante detrás del loader saliendo.
  gsap.set('.hero-title .word', { yPercent: 120, opacity: 0 });

  /* ---------------------------------------------
     0. PRELOADER
  --------------------------------------------- */
  const loader = document.getElementById('loader');
  const loaderProgress = document.getElementById('loaderProgress');
  const loaderPct = document.getElementById('loaderPct');

  function runLoader(onComplete){
    let progress = 0;
    const target = { v: 0 };
    const tick = () => {
      target.v = Math.min(100, target.v + Math.random() * 18);
      progress = target.v;
      loaderProgress.style.transform = 'scaleX(' + (progress / 100) + ')';
      loaderPct.textContent = Math.floor(progress) + '%';
      if (progress < 100) {
        setTimeout(tick, 90 + Math.random() * 120);
      } else {
        gsap.to(loader, {
          yPercent: -100,
          duration: 0.9,
          ease: 'power4.inOut',
          delay: 0.2,
          onComplete: () => { loader.style.display = 'none'; onComplete(); }
        });
      }
    };
    tick();
  }

  /* ---------------------------------------------
     1. CUSTOM CURSOR (target-lock reticle)
  --------------------------------------------- */
  const cursor = document.getElementById('cursor');
  const cursorLabel = document.getElementById('cursorLabel');
  const IDLE_SIZE = 26;

  if (!isCoarse) {
    const mouse = { x: window.innerWidth/2, y: window.innerHeight/2 };
    const pos = { x: mouse.x, y: mouse.y };
    let locked = false;

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;

      const coordX = document.getElementById('coordX');
      const coordY = document.getElementById('coordY');
      if (coordX && coordY) {
        coordX.textContent = 'X: ' + (mouse.x / window.innerWidth * 100).toFixed(2);
        coordY.textContent = 'Y: ' + (mouse.y / window.innerHeight * 100).toFixed(2);
      }

      // Red de seguridad: si el mouse ya no está sobre ningún elemento
      // [data-hover] pero el cursor quedó "locked" (evento mouseleave perdido
      // por movimiento rápido o elementos superpuestos), se destraba acá.
      if (locked && !e.target.closest('[data-hover]')) {
        locked = false;
        pos.x = mouse.x; pos.y = mouse.y;
        cursor.classList.remove('active');
        gsap.to(cursor, {
          width: IDLE_SIZE, height: IDLE_SIZE,
          duration: 0.4, ease: 'power3.out',
          overwrite: true
        });
      }
    });

    gsap.ticker.add(() => {
      if (locked) return;
      pos.x += (mouse.x - pos.x) * 0.2;
      pos.y += (mouse.y - pos.y) * 0.2;
      cursor.style.left = (pos.x - IDLE_SIZE/2) + 'px';
      cursor.style.top = (pos.y - IDLE_SIZE/2) + 'px';
    });

    document.querySelectorAll('[data-hover]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        locked = true;
        cursor.classList.add('active');
        cursorLabel.textContent = el.getAttribute('data-cursor') || '';
        const r = el.getBoundingClientRect();
        const pad = 10;
        gsap.to(cursor, {
          left: r.left - pad,
          top: r.top - pad,
          width: r.width + pad*2,
          height: r.height + pad*2,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: true
        });
      });
      // Los botones "magnetic" se desplazan con transform mientras el mouse
      // está encima; sin esto el cursor queda calzado con la posición vieja
      // (antes de moverse) y se ve desalineado o mal agrandado.
      el.addEventListener('mousemove', () => {
        const r = el.getBoundingClientRect();
        const pad = 10;
        gsap.set(cursor, {
          left: r.left - pad,
          top: r.top - pad,
          width: r.width + pad*2,
          height: r.height + pad*2
        });
      });
      el.addEventListener('mouseleave', () => {
        locked = false;
        pos.x = mouse.x; pos.y = mouse.y;
        cursor.classList.remove('active');
        gsap.to(cursor, {
          width: IDLE_SIZE, height: IDLE_SIZE,
          duration: 0.4, ease: 'power3.out',
          overwrite: true
        });
      });
    });
  }

  /* ---------------------------------------------
     2. MAGNETIC BUTTONS
  --------------------------------------------- */
  if (!isCoarse && !isReducedMotion) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      const strength = 0.35;
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width/2;
        const y = e.clientY - rect.top - rect.height/2;
        gsap.to(btn, { x: x*strength, y: y*strength, duration: 0.4, ease: 'power3.out' });
        const span = btn.querySelector('span');
        if (span) gsap.to(span, { x: x*0.15, y: y*0.15, duration: 0.4, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x:0, y:0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        const span = btn.querySelector('span');
        if (span) gsap.to(span, { x:0, y:0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ---------------------------------------------
     3. NAV — hide on scroll down, show on scroll up
  --------------------------------------------- */
  const nav = document.getElementById('nav');
  let lastScroll = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('scrolled', y > 40);
      if (y > lastScroll && y > 200) nav.classList.add('hide-nav');
      else nav.classList.remove('hide-nav');
      lastScroll = y;
    }
  });

  const burger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

  /* ---------------------------------------------
     4. SCROLL PROGRESS BAR
  --------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => { scrollProgress.style.transform = 'scaleX(' + self.progress + ')'; }
  });

  /* ---------------------------------------------
     5. DYNAMIC BACKGROUND COLOR ON SCROLL
  --------------------------------------------- */
  const bgLayer = document.getElementById('bgLayer');
  const bgGlow = document.getElementById('bgGlow');

  function hexToRgb(hex){
    const v = hex.replace('#','');
    return [parseInt(v.slice(0,2),16), parseInt(v.slice(2,4),16), parseInt(v.slice(4,6),16)];
  }

  function initBgColor(){
    const stops = [
      { sel: null, color: '#050507' },          // hero / top
      { sel: '.marquee-section', color: '#040a10' },
      { sel: '.stats', color: '#03100e' },
      { sel: '.impact', color: '#f4f4f6' },
      { sel: '#capacidades', color: '#0a0714' },
      { sel: '#tecnologia', color: '#040810' },
      { sel: '#proceso', color: '#0a0805' },
      { sel: '#contacto', color: '#050507' }
    ];
    const positions = stops.map(s => {
      if (!s.sel) return 0;
      const el = document.querySelector(s.sel);
      return el.getBoundingClientRect().top + window.scrollY;
    });
    const rgbStops = stops.map(s => hexToRgb(s.color));

    function mix(a, b, t){
      const r = Math.round(a[0] + (b[0]-a[0])*t);
      const g = Math.round(a[1] + (b[1]-a[1])*t);
      const bl = Math.round(a[2] + (b[2]-a[2])*t);
      return `rgb(${r},${g},${bl})`;
    }

    function colorAt(scrollY){
      if (scrollY <= positions[0]) return `rgb(${rgbStops[0].join(',')})`;
      for (let i = 0; i < positions.length - 1; i++){
        const segStart = positions[i], segEnd = positions[i+1];
        if (scrollY >= segStart && scrollY <= segEnd){
          const band = Math.min(380, (segEnd - segStart) * 0.4) || 1;
          const rampStart = segEnd - band;
          if (scrollY <= rampStart) return `rgb(${rgbStops[i].join(',')})`;
          const t = (scrollY - rampStart) / band;
          return mix(rgbStops[i], rgbStops[i+1], t);
        }
      }
      const last = rgbStops[rgbStops.length - 1];
      return `rgb(${last.join(',')})`;
    }

    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => { bgLayer.style.background = colorAt(self.scroll()); }
    });
  }

  /* ---------------------------------------------
     6. HERO PARTICLE CANVAS
  --------------------------------------------- */
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let bursts = [];
  const pointer = { x: -9999, y: -9999, active: false };
  const HOVER_RADIUS = 22; // px CSS — qué tan cerca hay que apuntar para "trabar" un punto
  const HIT_RADIUS = 26;   // px CSS — qué tan cerca hay que clickear para que cuente el disparo

  function resizeCanvas(){
    canvas.width = canvas.offsetWidth * devicePixelRatio;
    canvas.height = canvas.offsetHeight * devicePixelRatio;
  }
  function makeParticle(spawning){
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.8,
      vx: (Math.random()-0.5) * 0.25 * devicePixelRatio,
      vy: (Math.random()-0.5) * 0.25 * devicePixelRatio,
      hue: Math.random() > 0.5 ? '0,240,255' : '124,92,255',
      spawn: spawning ? 0 : 1
    };
  }
  function initParticles(){
    const count = isCoarse ? 40 : 90;
    particles = Array.from({length: count}, () => makeParticle(false));
  }
  const DUST_HUES = ['0,240,255', '124,92,255', '255,255,255'];
  function spawnBurst(x, y, hue){
    // Destello + onda de choque en el punto de impacto
    bursts.push({ type:'flash', x, y, r: 2, maxR: 22 * devicePixelRatio, life: 1, decay: 0.09, hue: '255,255,255' });
    bursts.push({ type:'ring', x, y, r: 2, maxR: 46 * devicePixelRatio, life: 1, decay: 0.045, hue });

    const count = 26 + Math.floor(Math.random() * 10);
    for (let i = 0; i < count; i++){
      const angle = Math.random() * Math.PI * 2;
      const speed = (1.4 + Math.random() * 3.4) * devicePixelRatio;
      bursts.push({
        type:'dust',
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: (Math.random() * 2.2 + 1) * devicePixelRatio,
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        hue: DUST_HUES[Math.floor(Math.random() * DUST_HUES.length)]
      });
    }
  }
  function drawParticles(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      if (p.spawn < 1) p.spawn = Math.min(1, p.spawn + 0.025);

      const dx = p.x - pointer.x * devicePixelRatio;
      const dy = p.y - pointer.y * devicePixelRatio;
      const hovered = pointer.active && Math.sqrt(dx*dx + dy*dy) < HOVER_RADIUS * devicePixelRatio;
      p._hovered = hovered;

      const baseR = p.r * p.spawn;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (hovered ? baseR * 1.5 : baseR) * devicePixelRatio, 0, Math.PI*2);
      if (hovered){
        ctx.shadowColor = `rgba(${p.hue},0.9)`;
        ctx.shadowBlur = 6 * devicePixelRatio;
      }
      ctx.fillStyle = `rgba(${p.hue},${(hovered ? 1 : 0.9) * p.spawn})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    for (let i=0; i<particles.length; i++){
      for (let j=i+1; j<particles.length; j++){
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const maxDist = 140 * devicePixelRatio;
        if (dist < maxDist){
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,240,255,${0.28 * (1 - dist/maxDist)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Destello + onda de choque + polvo de hadas al dispararle a un punto
    for (let i = bursts.length - 1; i >= 0; i--){
      const b = bursts[i];
      b.life -= b.decay;
      if (b.life <= 0){ bursts.splice(i, 1); continue; }

      if (b.type === 'dust'){
        b.x += b.vx; b.y += b.vy;
        b.vx *= 0.96; b.vy *= 0.96;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI*2);
        ctx.shadowColor = `rgba(${b.hue},${b.life})`;
        ctx.shadowBlur = 8 * devicePixelRatio;
        ctx.fillStyle = `rgba(${b.hue},${b.life})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (b.type === 'flash'){
        const t = 1 - b.life;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.maxR * t, 0, Math.PI*2);
        ctx.fillStyle = `rgba(${b.hue},${b.life * 0.9})`;
        ctx.fill();
      } else if (b.type === 'ring'){
        const t = 1 - b.life;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.maxR * t, 0, Math.PI*2);
        ctx.strokeStyle = `rgba(${b.hue},${b.life * 0.8})`;
        ctx.lineWidth = 2 * devicePixelRatio;
        ctx.stroke();
      }
    }

    requestAnimationFrame(drawParticles);
  }
  function updatePointerFromEvent(e){
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
  }
  if (!isReducedMotion){
    resizeCanvas();
    initParticles();
    drawParticles();
    window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

    if (!isCoarse){
      let hits = 0;
      const hitCounter = document.getElementById('hitCounter');
      window.addEventListener('mousemove', updatePointerFromEvent);
      window.addEventListener('click', (e) => {
        if (!e.target.closest('.hero')) return;
        if (e.target.closest('a, button, [role="button"]')) return;
        updatePointerFromEvent(e);
        if (!pointer.active) return;
        let nearest = null, nearestDist = Infinity;
        particles.forEach(p => {
          const dx = p.x - pointer.x * devicePixelRatio;
          const dy = p.y - pointer.y * devicePixelRatio;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < HIT_RADIUS * devicePixelRatio && dist < nearestDist){ nearest = p; nearestDist = dist; }
        });
        if (nearest){
          spawnBurst(nearest.x, nearest.y, nearest.hue);
          const idx = particles.indexOf(nearest);
          if (idx !== -1) particles.splice(idx, 1);
          setTimeout(() => { particles.push(makeParticle(true)); }, 900 + Math.random() * 1400);
          hits++;
          if (hitCounter) hitCounter.textContent = 'IMPACTOS: ' + hits;
        }
      });
    }
  }

  /* ---------------------------------------------
     7. HERO TEXT REVEAL (on load)
  --------------------------------------------- */
  function heroReveal(){
    if (isReducedMotion) {
      gsap.set('.hero-title .word', { yPercent: 0, opacity: 1 });
      gsap.set(['.hero-eyebrow', '.hero-desc', '.hero-actions'], { opacity: 1, y: 0 });
      return;
    }
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .to('.hero-title .word', { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.06 })
      .to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.8 }, 0.1)
      .to('.hero-desc', { opacity: 1, y: 0, duration: 0.8 }, 0.3)
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.8 }, 0.45);
  }

  /* ---------------------------------------------
     8. GENERIC REVEAL-UP ON SCROLL
  --------------------------------------------- */
  function initReveals(){
    document.querySelectorAll('.reveal-up').forEach(el => {
      if (el.closest('.hero')) return;
      if (isReducedMotion) { gsap.set(el, { opacity: 1, y: 0 }); return; }
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
  }

  /* ---------------------------------------------
     9. MANIFESTO — word by word lighting on scroll
  --------------------------------------------- */
  function initManifesto(){
    const el = document.getElementById('manifestoText');
    const text = el.textContent.trim();
    el.innerHTML = text.split(' ').map(w => `<span class="word">${w}</span>`).join(' ');
    const words = el.querySelectorAll('.word');

    gsap.to(words, {
      color: '#f3f3f6',
      stagger: 0.06,
      scrollTrigger: {
        trigger: '.manifesto',
        start: 'top 70%',
        end: 'bottom 60%',
        scrub: 0.6
      }
    });
    words.forEach(w => w.classList.add('lit-target'));
  }

  /* ---------------------------------------------
     10. STATS — count up
  --------------------------------------------- */
  function initStats(){
    document.querySelectorAll('.stat-number[data-count]').forEach(el => {
      const target = parseFloat(el.getAttribute('data-count'));
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const obj = { v: 0 };
      function play(){
        gsap.killTweensOf(obj);
        obj.v = 0;
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = decimals
              ? obj.v.toFixed(decimals)
              : Math.floor(obj.v);
          }
        });
      }
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: play,
        onEnterBack: play
      });
    });
  }

  /* ---------------------------------------------
     10b. IMPACT — pinned light-mode reveal
  --------------------------------------------- */
  function initImpact(){
    const section = document.querySelector('.impact');
    const lines = section.querySelectorAll('.impact-line');
    const bpPaths = section.querySelectorAll('.bp-path');
    const numEls = section.querySelectorAll('.impact-num[data-count]');

    bpPaths.forEach(p => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });

    const counters = Array.from(numEls).map(el => ({
      el,
      target: parseFloat(el.getAttribute('data-count')),
      decimals: parseInt(el.getAttribute('data-decimals') || '0', 10),
      obj: { v: 0 }
    }));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 1.3),
        scrub: 0.8,
        pin: true,
        invalidateOnRefresh: true
      }
    });

    tl.to(lines, { clipPath: 'inset(0 0% 0 0)', stagger: 0.3, duration: 1, ease: 'none' }, 0)
      .to(bpPaths, { strokeDashoffset: 0, stagger: 0.05, duration: 1.5, ease: 'none' }, 0.35)
      .to(counters.map(c => c.obj), {
        v: (i) => counters[i].target,
        duration: 1,
        ease: 'none',
        onUpdate: () => {
          counters.forEach(c => {
            c.el.textContent = c.decimals ? c.obj.v.toFixed(c.decimals) : Math.floor(c.obj.v);
          });
        }
      }, 1.1);
  }

  /* ---------------------------------------------
     11. CAPABILITIES — pinned horizontal scroll
  --------------------------------------------- */
  function initCapabilities(){
    const track = document.getElementById('capTrack');
    const section = document.getElementById('capacidades');

    function getScrollAmount(){
      return -(track.scrollWidth - window.innerWidth + 96);
    }

    let tween = gsap.to(track, {
      x: getScrollAmount,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${track.scrollWidth}`,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true
      }
    });
  }

  /* ---------------------------------------------
     11b. CAPABILITY MODAL
  --------------------------------------------- */
  function initCapModal(){
    const modal = document.getElementById('capModal');
    if (!modal) return;
    const visual = document.getElementById('capModalVisual');
    const indexEl = document.getElementById('capModalIndex');
    const titleEl = document.getElementById('capModalTitle');
    const textEl = document.getElementById('capModalText');
    const specsEl = document.getElementById('capModalSpecs');
    let lastFocused = null;

    function openModal(card){
      lastFocused = document.activeElement;
      const visualClass = [...card.querySelector('.cap-visual').classList].find(c => c !== 'cap-visual');
      visual.className = 'cap-modal-visual' + (visualClass ? ' ' + visualClass : '');
      indexEl.textContent = card.querySelector('.cap-index').textContent;
      titleEl.textContent = card.querySelector('h3').textContent;
      const detail = card.querySelector('.cap-detail');
      textEl.textContent = detail ? detail.textContent : card.querySelector('p').textContent;
      const specs = card.querySelector('.cap-specs');
      specsEl.textContent = specs ? specs.textContent : '';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => modal.classList.add('open'));
      modal.querySelector('.cap-modal-close').focus();
    }

    function closeModal(){
      modal.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => { modal.hidden = true; }, isReducedMotion ? 0 : 350);
      if (lastFocused) lastFocused.focus();
    }

    document.querySelectorAll('.cap-card').forEach(card => {
      card.addEventListener('click', () => openModal(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
      });
    });
    modal.querySelectorAll('[data-modal-close]').forEach(el => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  /* ---------------------------------------------
     12. TILT 3D CARDS
  --------------------------------------------- */
  function initTilt(){
    if (isCoarse) return;
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: x * 10,
          rotateX: -y * 10,
          duration: 0.5,
          ease: 'power2.out',
          transformPerspective: 800
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power3.out' });
      });
    });
  }

  /* ---------------------------------------------
     13. TECH SHOWCASE — sticky step swap
  --------------------------------------------- */
  function initTechShowcase(){
    const steps = gsap.utils.toArray('.tech-step');
    const indicators = gsap.utils.toArray('.tech-step-indicator span');
    const orb = document.querySelector('.tech-orb');

    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => setActiveStep(i),
        onEnterBack: () => setActiveStep(i)
      });
    });

    function setActiveStep(i){
      steps.forEach((s, idx) => s.classList.toggle('active', idx === i));
      indicators.forEach((ind, idx) => ind.classList.toggle('active', idx === i));
      gsap.to(orb, { rotate: i * 45, scale: 1 + i*0.06, duration: 0.8, ease: 'power3.out' });
    }
  }

  /* ---------------------------------------------
     14. PROCESS — SVG line draw
  --------------------------------------------- */
  function initProcessLine(){
    const line = document.getElementById('processLine');
    const length = line.getTotalLength();
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;

    gsap.to(line, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.process-timeline',
        start: 'top 70%',
        end: 'bottom 80%',
        scrub: 0.6
      }
    });
  }

  /* ---------------------------------------------
     15. SECTION TITLE / TAG reveals already covered by reveal-up
  --------------------------------------------- */

  /* ---------------------------------------------
     INIT
  --------------------------------------------- */
  function initAll(){
    initReveals();
    initManifesto();
    initStats();
    initImpact();
    initCapabilities();
    initCapModal();
    initTilt();
    initTechShowcase();
    initProcessLine();
    ScrollTrigger.refresh();
    initBgColor();
  }

  window.addEventListener('load', () => {
    runLoader(() => {
      heroReveal();
      initAll();
    });
  });
})();
