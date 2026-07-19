/* ==========================================================================
   Happy Girlfriend Day — script.js
   All vanilla JS + GSAP + Typed.js + Swiper + canvas-confetti
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------ *
   * 0. START DATE — edit this to your real "day we met" date
   * ------------------------------------------------------------------ */
  const START_DATE = new Date('2024-06-01T00:00:00');

  /* ------------------------------------------------------------------ *
   * 1. LOADING SCREEN — particle heart + progress bar
   * ------------------------------------------------------------------ */
  (function loadingScreen(){
    const canvas = document.getElementById('loader-heart-canvas');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 220 * dpr; canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    // Generate points along a heart curve
    const points = [];
    const N = 220;
    for(let i=0;i<N;i++){
      const t = (i / N) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
      points.push({
        x: 110 + x * 6,
        y: 100 + y * 6,
        cx: Math.random()*220,
        cy: Math.random()*200,
        progress: 0,
        delay: Math.random()*0.6,
        size: 1.5 + Math.random()*2
      });
    }

    let start = null;
    const DURATION = 2200;
    function animate(ts){
      if(!start) start = ts;
      const elapsed = ts - start;
      ctx.clearRect(0,0,220,200);
      points.forEach(p => {
        const localT = Math.min(1, Math.max(0, (elapsed - p.delay*600) / DURATION));
        const ease = 1 - Math.pow(1-localT, 3);
        const cx = p.cx + (p.x - p.cx) * ease;
        const cy = p.cy + (p.y - p.cy) * ease;
        ctx.beginPath();
        ctx.arc(cx, cy, p.size, 0, Math.PI*2);
        const grad = ctx.createRadialGradient(cx,cy,0,cx,cy,p.size*3);
        grad.addColorStop(0, 'rgba(212,175,110,0.95)');
        grad.addColorStop(1, 'rgba(201,138,158,0)');
        ctx.fillStyle = grad;
        ctx.fill();
      });
      if(elapsed < DURATION + 400){
        requestAnimationFrame(animate);
      }
    }
    requestAnimationFrame(animate);

    // Text + bar
    gsap.to('.loading-text', { opacity:1, duration:1.2, delay:.6 });
    gsap.to('.loading-bar-fill', { width:'100%', duration:3.1, ease:'power1.inOut' });

    // Try to gently start music (muted until user interacts if blocked)
    const audio = document.getElementById('bg-audio');
    gsap.to(audio, { volume:0.35, duration:2, delay:1, onStart:()=>{
      audio.play().catch(()=>{ /* autoplay blocked, will start on first click */ });
    }});

    window.addEventListener('load', () => {
      setTimeout(() => {
        // heart "explodes" into floating hearts
        const loader = document.getElementById('loading-screen');
        confetti({
          particleCount: 40,
          spread: 100,
          startVelocity: 25,
          scalar: 1.1,
          shapes: ['circle'],
          colors: ['#C98A9E','#D4AF6E','#C9B6E4','#FFD9B0'],
          origin: { x:0.5, y:0.45 }
        });
        loader.classList.add('hide');
        document.body.style.cursor = window.innerWidth > 900 ? 'none' : 'auto';
        initPageAnimations();
      }, 4000);
    });
  })();

  /* ------------------------------------------------------------------ *
   * 2. AMBIENT BACKGROUND — petals, sparkles, fireflies, orbs, shooting stars
   * ------------------------------------------------------------------ */
  (function ambientBackground(){
    const layer = document.getElementById('bg-layer');

    // Blurred glowing orbs
    const orbColors = ['#F7C9D9','#C9B6E4','#FFD9B0'];
    for(let i=0;i<5;i++){
      const orb = document.createElement('div');
      orb.className = 'blur-orb';
      const size = 180 + Math.random()*220;
      orb.style.width = size+'px';
      orb.style.height = size+'px';
      orb.style.left = Math.random()*100+'%';
      orb.style.top = Math.random()*100+'%';
      orb.style.background = orbColors[i % orbColors.length];
      layer.appendChild(orb);
      gsap.to(orb, {
        x: `+=${(Math.random()-0.5)*200}`,
        y: `+=${(Math.random()-0.5)*200}`,
        duration: 18 + Math.random()*12,
        repeat:-1, yoyo:true, ease:'sine.inOut'
      });
    }

    // Falling petals
    for(let i=0;i<26;i++){
      const petal = document.createElement('div');
      petal.className = 'particle petal';
      petal.style.left = Math.random()*100+'%';
      petal.style.top = -20+'px';
      layer.appendChild(petal);
      animatePetal(petal);
    }
    function animatePetal(el){
      gsap.set(el, { y:-20, x:0, rotation:Math.random()*360, opacity:.9 });
      gsap.to(el, {
        y: window.innerHeight + 40,
        x: `+=${(Math.random()-0.5)*160}`,
        rotation: `+=${180+Math.random()*360}`,
        duration: 10 + Math.random()*10,
        ease:'none',
        onComplete: () => animatePetal(el)
      });
    }

    // Sparkles / stars
    for(let i=0;i<55;i++){
      const spark = document.createElement('div');
      spark.className = 'particle spark';
      spark.style.left = Math.random()*100+'%';
      spark.style.top = Math.random()*100+'%';
      layer.appendChild(spark);
      gsap.to(spark, {
        opacity: 0.15,
        duration: 1 + Math.random()*2,
        repeat:-1, yoyo:true, ease:'sine.inOut', delay:Math.random()*3
      });
    }

    // Fireflies
    for(let i=0;i<10;i++){
      const fly = document.createElement('div');
      fly.className = 'particle firefly';
      fly.style.left = Math.random()*100+'%';
      fly.style.top = Math.random()*100+'%';
      layer.appendChild(fly);
      driftFirefly(fly);
    }
    function driftFirefly(el){
      gsap.to(el, {
        x:`+=${(Math.random()-0.5)*140}`,
        y:`+=${(Math.random()-0.5)*140}`,
        opacity: 0.2 + Math.random()*0.8,
        duration: 4+Math.random()*4,
        ease:'sine.inOut',
        onComplete:()=>driftFirefly(el)
      });
    }

    // Shooting stars every few seconds
    function shootingStar(){
      const star = document.createElement('div');
      star.className = 'shooting-star';
      star.style.left = Math.random()*70+'%';
      star.style.top = Math.random()*40+'%';
      layer.appendChild(star);
      gsap.fromTo(star, { opacity:1, x:0, y:0 }, {
        x: 220, y: 140, opacity:0, duration:1.1, ease:'power1.in',
        onComplete:()=>star.remove()
      });
      gsap.delayedCall(3 + Math.random()*5, shootingStar);
    }
    gsap.delayedCall(2, shootingStar);
  })();

  /* ------------------------------------------------------------------ *
   * 3. CUSTOM CURSOR (desktop only)
   * ------------------------------------------------------------------ */
  (function customCursor(){
    if(window.innerWidth <= 900) return;
    const cursor = document.getElementById('cursor-heart');
    window.addEventListener('mousemove', (e) => {
      gsap.to(cursor, { x:e.clientX, y:e.clientY, duration:.15, ease:'power2.out' });
      if(Math.random() < 0.15){
        const s = document.createElement('div');
        s.className = 'cursor-sparkle';
        s.style.left = e.clientX+'px';
        s.style.top = e.clientY+'px';
        document.body.appendChild(s);
        gsap.to(s, { opacity:0, y:'+=20', scale:0, duration:.6, onComplete:()=>s.remove() });
      }
    });
    window.addEventListener('click', (e) => {
      for(let i=0;i<6;i++){
        const h = document.createElement('i');
        h.className = 'fa-solid fa-heart cursor-sparkle';
        h.style.left = e.clientX+'px';
        h.style.top = e.clientY+'px';
        h.style.color = '#C98A9E';
        h.style.fontSize = '10px';
        h.style.background = 'transparent';
        document.body.appendChild(h);
        gsap.to(h, {
          x:`+=${(Math.random()-0.5)*80}`,
          y:`-=${40+Math.random()*40}`,
          opacity:0, duration:.9, onComplete:()=>h.remove()
        });
      }
    });
  })();

  /* ------------------------------------------------------------------ *
   * 4. FLOATING LOVE QUOTES (every 10s)
   * ------------------------------------------------------------------ */
  (function floatingQuotes(){
    const quotes = [
      'You are my peace.',
      'My forever.',
      'You make life beautiful.',
      'I still smile because of you.',
      'My heart chose you.',
      'You are my favorite hello.',
      'Home is wherever you are.'
    ];
    function showQuote(){
      const el = document.createElement('div');
      el.className = 'floating-quote glass';
      el.textContent = quotes[Math.floor(Math.random()*quotes.length)];
      el.style.left = (10 + Math.random()*60) + '%';
      el.style.top = (15 + Math.random()*60) + '%';
      document.body.appendChild(el);
      gsap.fromTo(el, { opacity:0, y:20 }, {
        opacity:1, y:0, duration:1.2, ease:'power2.out',
        onComplete:()=>{
          gsap.to(el, { opacity:0, y:-20, duration:1.2, delay:2.4, onComplete:()=>el.remove() });
        }
      });
    }
    setInterval(showQuote, 10000);
    gsap.delayedCall(6, showQuote);
  })();

  /* ------------------------------------------------------------------ *
   * 5. HERO — Typed.js + scroll button
   * ------------------------------------------------------------------ */
  function initHeroTyped(){
    new Typed('#typed-hero', {
      strings: [
        'My favorite place in the entire universe has always been beside you.'
      ],
      typeSpeed: 32,
      showCursor: true,
      cursorChar: '❤',
      loop: false
    });
  }
  document.getElementById('open-heart-btn').addEventListener('click', () => {
    document.getElementById('letter-section').scrollIntoView({ behavior:'smooth' });
  });

  /* ------------------------------------------------------------------ *
   * 6. LOVE LETTER — envelope + typewriter reveal
   * ------------------------------------------------------------------ */
  (function loveLetter(){
    const envelope = document.getElementById('envelope');
    const modal = document.getElementById('letter-modal');
    const closeBtn = document.getElementById('close-letter');
    const letterText = document.getElementById('letter-text');
    const fullText = `My Love,

From the very first moment you smiled at me, I knew life had handed me something rare.

Every ordinary day becomes an adventure simply because you are in it. Your laughter is my favorite song, your hand in mine is my favorite place, and your heart is my favorite home.

Thank you for choosing me, again and again, on the easy days and the hard ones.

Happy Girlfriend Day — today I love you more than yesterday, and still less than tomorrow.

Forever yours.`;

    let typed = false;
    envelope.addEventListener('click', () => {
      envelope.classList.add('open');
      gsap.delayedCall(0.9, () => {
        modal.classList.add('show');
        if(!typed){
          typed = true;
          typeWriter(letterText, fullText, 22);
        }
      });
    });
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('show');
      envelope.classList.remove('open');
    });

    function typeWriter(el, text, speed){
      let i = 0;
      el.textContent = '';
      (function step(){
        if(i < text.length){
          el.textContent += text.charAt(i);
          i++;
          setTimeout(step, speed);
        }
      })();
    }
  })();

  /* ------------------------------------------------------------------ *
   * 7. TIMELINE OF LOVE — scroll reveal
   * ------------------------------------------------------------------ */
  function initTimeline(){
    gsap.utils.toArray('.timeline-item').forEach((item) => {
      gsap.to(item, {
        opacity:1, y:0, duration:1,
        scrollTrigger:{ trigger:item, start:'top 85%' }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 8. MEMORY GALLERY — Swiper
   * ------------------------------------------------------------------ */
  function initSwiper(){
    new Swiper('.memory-swiper', {
      effect: 'coverflow',
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      loop: true,
      coverflowEffect: { rotate:12, stretch:0, depth:120, modifier:1.4, slideShadows:false },
      autoplay: { delay: 2800, disableOnInteraction:false },
      pagination: { el:'.swiper-pagination', clickable:true }
    });
  }

  /* ------------------------------------------------------------------ *
   * 9. REASONS WHY I LOVE YOU — 20 flip cards
   * ------------------------------------------------------------------ */
  function initReasons(){
    const base = [
      'Because your smile makes my whole day.',
      'Because your kindness inspires me daily.',
      'Because you make ordinary days feel magical.',
      'Because your hugs feel like home.',
      "Because you're wonderfully, unapologetically you.",
      'Because you laugh at my terrible jokes.',
      'Because you believe in me on my hardest days.',
      'Because you make coffee taste better somehow.',
      'Because your voice is my favorite sound.',
      'Because you dance in the kitchen with me.',
      'Because you remember the little things.',
      'Because you make quiet nights feel exciting.',
      'Because you never let me give up.',
      'Because your eyes still make me nervous.',
      'Because you forgive so gently.',
      'Because you make plans and dream big with me.',
      'Because you send good morning texts.',
      'Because you fight for us, not against me.',
      'Because you make me want to be better.',
      'Because your patience knows no limits.'
    ];
    const wrap = document.getElementById('reasons-grid');
    const frag = document.createDocumentFragment();
    for(let i=0;i<10;i++){
      const text = base[i % base.length];
      const num = String(i+1).padStart(3,'0');
      const card = document.createElement('div');
      card.className = 'reason-card';
      card.innerHTML = `
        <div class="reason-inner">
          <div class="reason-face reason-front glass">
            <div>
              <div class="text-xs eyebrow mb-1">Reason ${num}</div>
              <i class="fa-solid fa-heart text-[var(--rose-gold)]"></i>
            </div>
          </div>
          <div class="reason-face reason-back">${text}</div>
        </div>`;
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      frag.appendChild(card);
    }
    wrap.appendChild(frag);
  }

  /* ------------------------------------------------------------------ *
   * 10. HEART RAIN
   * ------------------------------------------------------------------ */
  function initHeartRain(){
    const container = document.getElementById('heart-rain');
    function spawnHeart(){
      const h = document.createElement('i');
      h.className = 'fa-solid fa-heart rain-heart';
      const size = 10 + Math.random()*22;
      h.style.fontSize = size+'px';
      h.style.left = Math.random()*100+'%';
      h.style.opacity = 0.35 + Math.random()*0.5;
      container.appendChild(h);
      gsap.to(h, {
        y: window.innerHeight + 60,
        rotation: (Math.random()-0.5)*360,
        duration: 6 + Math.random()*6,
        ease:'none',
        onComplete: () => h.remove()
      });
    }
    setInterval(spawnHeart, 450);
  }

  /* ------------------------------------------------------------------ *
   * 11. INTERACTIVE HEART
   * ------------------------------------------------------------------ */
  function initInteractiveHeart(){
    const heart = document.getElementById('interactive-heart');
    const msg = document.getElementById('heart-message');
    heart.addEventListener('click', () => {
      gsap.fromTo(heart, { scale:1 }, { scale:1.5, duration:.3, yoyo:true, repeat:1, ease:'power1.inOut' });
      confetti({
        particleCount: 120,
        spread: 90,
        startVelocity: 35,
        colors: ['#C98A9E','#D4AF6E','#C9B6E4','#FFD9B0','#F7C9D9'],
        origin: { y:0.6 }
      });
      gsap.to(msg, { opacity:1, y:0, duration:.8 });
      gsap.delayedCall(3.5, () => gsap.to(msg, { opacity:0, y:10, duration:.8 }));
    });
  }

  /* ------------------------------------------------------------------ *
   * 12. LOVE COUNTER
   * ------------------------------------------------------------------ */
  function initLoveCounter(){
    const daysEl = document.getElementById('count-days');
    const hoursEl = document.getElementById('count-hours');
    const minsEl = document.getElementById('count-mins');
    const secsEl = document.getElementById('count-secs');
    function tick(){
      const diff = Date.now() - START_DATE.getTime();
      const totalSeconds = Math.max(0, Math.floor(diff/1000));
      const days = Math.floor(totalSeconds/86400);
      const hours = Math.floor(totalSeconds/3600);
      const mins = Math.floor(totalSeconds/60);
      daysEl.textContent = days.toLocaleString();
      hoursEl.textContent = hours.toLocaleString();
      minsEl.textContent = mins.toLocaleString();
      secsEl.textContent = totalSeconds.toLocaleString();
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------ *
   * 13. WISHES WALL — floating balloons
   * ------------------------------------------------------------------ */
  function initWishes(){
    const wishes = [
      'May we always laugh together.',
      'May every dream come true.',
      'May our love never stop growing.',
      'May every tomorrow bring more happiness.',
      'May we always find our way back to each other.',
      'May our story only get better.'
    ];
    const container = document.getElementById('wishes-wall');
    wishes.forEach((text, i) => {
      const el = document.createElement('div');
      el.className = 'wish-balloon glass';
      el.textContent = text;
      el.style.left = (8 + (i * 15) % 80) + '%';
      el.style.top = (60 + (i%3)*8) + '%';
      container.appendChild(el);
      gsap.to(el, {
        y: '-=30',
        duration: 3.5 + Math.random()*2,
        repeat:-1, yoyo:true, ease:'sine.inOut', delay:i*0.3
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 14. SURPRISE SECTION
   * ------------------------------------------------------------------ */
  function initSurprise(){
    const btn = document.getElementById('surprise-btn');
    const section = document.getElementById('surprise-section');
    const moon = document.querySelector('.moon');
    const heart = document.getElementById('surprise-heart');
    const text = document.getElementById('surprise-text');
    const starsWrap = document.getElementById('night-stars');

    // pre-populate stars (hidden)
    for(let i=0;i<60;i++){
      const s = document.createElement('div');
      s.className = 'night-star';
      s.style.left = Math.random()*100+'%';
      s.style.top = Math.random()*100+'%';
      s.style.opacity = 0;
      starsWrap.appendChild(s);
    }

    btn.addEventListener('click', () => {
      const audio = document.getElementById('bg-audio');
      gsap.to(audio, { volume:0.15, duration:1.5 });

      gsap.to(document.querySelectorAll('#night-stars .night-star'), {
        opacity: () => 0.4 + Math.random()*0.6,
        duration:1.5, stagger:0.005
      });
      gsap.to(moon, { opacity:1, y:-40, duration:2, ease:'power2.out' });
      gsap.to(heart, { opacity:1, scale:1.05, duration:1.5, delay:.6, ease:'power2.out' });
      confetti({ particleCount:200, spread:160, startVelocity:45, ticks:200,
        colors:['#fff','#D4AF6E','#C9B6E4'], origin:{ y:0.4 } });
      gsap.to(text, { opacity:1, y:0, duration:1.5, delay:1.4 });
      btn.style.display = 'none';
    });
  }

  /* ------------------------------------------------------------------ *
   * 15. PROMISE CARDS — subtle random rotation
   * ------------------------------------------------------------------ */
  function initPromiseCards(){
    document.querySelectorAll('.promise-card').forEach((card, i) => {
      const r = (i % 2 === 0 ? -1 : 1) * (2 + Math.random()*3);
      card.style.setProperty('--r', r+'deg');
    });
  }

  /* ------------------------------------------------------------------ *
   * 16. DREAM FUTURE ROADMAP — scroll reveal nodes
   * ------------------------------------------------------------------ */
  function initRoadmap(){
    gsap.utils.toArray('.roadmap-node').forEach((node) => {
      gsap.to(node, {
        opacity:1, y:0, duration:.9,
        scrollTrigger:{ trigger:node, start:'top 88%' }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 17. MUSIC PLAYER
   * ------------------------------------------------------------------ */
  function initMusicPlayer(){
    const audio = document.getElementById('bg-audio');
    const btn = document.getElementById('play-pause-btn');
    const icon = document.getElementById('play-pause-icon');
    const album = document.getElementById('album-art');
    const volSlider = document.getElementById('volume-slider');

    btn.addEventListener('click', () => {
      if(audio.paused){
        audio.play().catch(()=>{});
        icon.className = 'fa-solid fa-pause';
        album.classList.add('playing');
      } else {
        audio.pause();
        icon.className = 'fa-solid fa-play';
        album.classList.remove('playing');
      }
    });
    volSlider.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
    });
    audio.addEventListener('play', () => {
      icon.className = 'fa-solid fa-pause';
      album.classList.add('playing');
    });
  }

  /* ------------------------------------------------------------------ *
   * 17b. FOOTER NIGHT SKY — twinkling stars
   * ------------------------------------------------------------------ */
  function initFooterStars(){
    const wrap = document.getElementById('footer-stars');
    if(!wrap) return;
    for(let i=0;i<50;i++){
      const s = document.createElement('div');
      s.className = 'night-star';
      s.style.left = Math.random()*100+'%';
      s.style.top = Math.random()*100+'%';
      wrap.appendChild(s);
      gsap.to(s, {
        opacity: 0.15 + Math.random()*0.7,
        duration: 1.5 + Math.random()*2.5,
        repeat:-1, yoyo:true, ease:'sine.inOut', delay:Math.random()*3
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 18. GENERIC SCROLL REVEALS
   * ------------------------------------------------------------------ */
  function initScrollReveals(){
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.to(el, {
        opacity:1, y:0, duration:1, ease:'power2.out',
        scrollTrigger:{ trigger:el, start:'top 88%' }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * MASTER INIT — called once loading screen finishes
   * ------------------------------------------------------------------ */
  function initPageAnimations(){
    initHeroTyped();
    initTimeline();
    initSwiper();
    initReasons();
    initHeartRain();
    initInteractiveHeart();
    initLoveCounter();
    initWishes();
    initSurprise();
    initPromiseCards();
    initRoadmap();
    initMusicPlayer();
    initFooterStars();
    initScrollReveals();
    ScrollTrigger.refresh();
  }
});