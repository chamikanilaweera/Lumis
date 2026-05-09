

'use strict';


window.addEventListener('load', () => {
  const loader = document.getElementById('pageLoader');
  // Give the fill animation time to complete, then hide
  setTimeout(() => {
    loader.classList.add('hidden');
    // Kick off entrance animations
    initHeroParticles();
    initCounters();
  }, 2200);
});

/* =============================================
   2. CUSTOM CURSOR
   ============================================= */
const cursor         = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

// Smooth follower with RAF
(function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  cursorFollower.style.left = followerX + 'px';
  cursorFollower.style.top  = followerY + 'px';
  requestAnimationFrame(animateFollower);
})();

// Hover state on interactive elements
document.querySelectorAll('a, button, .feature-card, .product-item, .gallery-item, .testimonial-card').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* =============================================
   3. NAVBAR — scroll shrink + active link
   ============================================= */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function updateNavbar() {
  // Shrink on scroll
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link highlight
  let currentSection = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) currentSection = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + currentSection) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateNavbar, { passive: true });

/* =============================================
   4. HAMBURGER MENU
   ============================================= */
const hamburger    = document.getElementById('hamburger');
const mobileLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileLinks.classList.toggle('open');
});

// Close on link click
mobileLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileLinks.classList.remove('open');
  });
});

/* =============================================
   5. SMOOTH SCROLL (CSS handles it, but add
      offset for fixed navbar via JS)
   ============================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = navbar.offsetHeight + 20;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* =============================================
   6. SCROLL REVEAL (IntersectionObserver)
   ============================================= */
const revealEls = document.querySelectorAll(
  '.reveal-up, .reveal-left, .reveal-right'
);

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Unobserve after reveal (fire once)
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* =============================================
   7. ANIMATED COUNTERS (hero stats)
   ============================================= */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      const dur    = 1800; // ms
      const start  = performance.now();

      function tick(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / dur, 1);
        // Ease out quad
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));
}

/* =============================================
   8. HERO CANVAS — particle mesh
   ============================================= */
function initHeroParticles() {
  const canvas  = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx     = canvas.getContext('2d');

  let W, H, particles = [];
  const COUNT = 70;
  const CONN_DIST = 130;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r  = Math.random() * 1.8 + 0.5;
    }

    move() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200,240,90,0.55)';
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONN_DIST) {
          const alpha = (1 - dist / CONN_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(200,240,90,${alpha})`;
          ctx.lineWidth   = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.move(); p.draw(); });
    drawConnections();
    requestAnimationFrame(loop);
  }

  loop();
}

/* =============================================
   9. PARALLAX — floating cards on mouse move
   ============================================= */
const heroSection   = document.getElementById('hero');
const floatingCards = document.querySelectorAll('.floating-card');
let heroMX = 0, heroMY = 0;

heroSection.addEventListener('mousemove', (e) => {
  const rect = heroSection.getBoundingClientRect();
  heroMX = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
  heroMY = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);
});

(function parallaxCards() {
  floatingCards.forEach(card => {
    const depth = parseFloat(card.getAttribute('data-depth') || '0.3');
    const tx    = heroMX * 24 * depth;
    const ty    = heroMY * 18 * depth;
    // Blend with float animation by adding to current transform
    const cur   = card.style.transform || '';
    // Use a filter to avoid overwriting keyframe animation
    card.style.filter = `
      drop-shadow(${tx * 0.5}px ${ty * 0.5}px 20px rgba(200,240,90,0.15))
    `;
  });
  requestAnimationFrame(parallaxCards);
})();

/* =============================================
   10. IMAGE TILT EFFECT
   ============================================= */
document.querySelectorAll('.tilt-img').forEach(img => {
  const wrap = img.closest('.about-img-frame');
  if (!wrap) return;

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const rotX = ((e.clientY - cy) / (rect.height / 2)) * -6;
    const rotY = ((e.clientX - cx) / (rect.width  / 2)) *  6;
    wrap.style.transform         = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03,1.03,1.03)`;
    wrap.style.transition        = 'transform 0.08s linear';
    wrap.style.willChange        = 'transform';
  });

  wrap.addEventListener('mouseleave', () => {
    wrap.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    wrap.style.transition = 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94)';
  });
});

/* =============================================
   11. FEATURE CARD — 3D hover tilt
   ============================================= */
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const rotX = ((e.clientY - cy) / (rect.height / 2)) * -7;
    const rotY = ((e.clientX - cx) / (rect.width  / 2)) *  7;
    card.style.transform   = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(6px)`;
    card.style.transition  = 'transform 0.08s linear, border-color 0.4s, box-shadow 0.4s';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform  = 'perspective(700px) rotateX(0) rotateY(0) translateZ(0)';
    card.style.transition = 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94), border-color 0.4s, box-shadow 0.4s';
  });
});

/* =============================================
   12. PRODUCT CARD — 3D hover tilt
   ============================================= */
document.querySelectorAll('.product-item').forEach(item => {
  item.addEventListener('mousemove', (e) => {
    const rect = item.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const rotX = ((e.clientY - cy) / (rect.height / 2)) * -4;
    const rotY = ((e.clientX - cx) / (rect.width  / 2)) *  4;
    item.style.transform  = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
    item.style.transition = 'transform 0.08s linear, border-color 0.4s, box-shadow 0.4s';
  });

  item.addEventListener('mouseleave', () => {
    item.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
    item.style.transition = 'transform 0.6s cubic-bezier(0.25,0.46,0.45,0.94), border-color 0.4s, box-shadow 0.4s';
  });
});

/* =============================================
   13. GALLERY — tilt on hover
   ============================================= */
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('mousemove', (e) => {
    const rect = item.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const rotX = ((e.clientY - cy) / (rect.height / 2)) * -5;
    const rotY = ((e.clientX - cx) / (rect.width  / 2)) *  5;
    item.style.transform  = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
    item.style.transition = 'transform 0.08s linear';
    item.style.zIndex     = '2';
  });

  item.addEventListener('mouseleave', () => {
    item.style.transform  = 'perspective(600px) rotateX(0) rotateY(0) scale(1)';
    item.style.transition = 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)';
    item.style.zIndex     = '';
  });
});

/* =============================================
   14. TESTIMONIALS SLIDER
   ============================================= */
(function initTestimonials() {
  const track    = document.getElementById('testimonialsTrack');
  const prevBtn  = document.getElementById('tPrev');
  const nextBtn  = document.getElementById('tNext');
  const dotsWrap = document.getElementById('tDots');

  if (!track) return;

  const cards  = track.querySelectorAll('.testimonial-card');
  let current  = 0;
  let total;
  let visCount;

  function getVisCount() {
    const w = window.innerWidth;
    if (w <= 768)  return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    total = Math.ceil(cards.length / getVisCount());
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('div');
      dot.className = 't-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(index) {
    visCount = getVisCount();
    total    = Math.ceil(cards.length / visCount);
    current  = Math.max(0, Math.min(index, total - 1));
    const cardW  = track.parentElement.offsetWidth;
    const gap    = 20;
    const offset = current * (cardW / visCount + gap) * visCount;
    track.style.transform = `translateX(-${offset}px)`;

    dotsWrap.querySelectorAll('.t-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + 1 >= total ? 0 : current + 1), 5000);
  track.parentElement.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.parentElement.addEventListener('mouseleave', () => {
    autoTimer = setInterval(() => goTo(current + 1 >= total ? 0 : current + 1), 5000);
  });

  // Touch / swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  });

  buildDots();
  goTo(0);

  window.addEventListener('resize', () => {
    buildDots();
    goTo(0);
  });
})();

/* =============================================
   15. PARALLAX SECTIONS — scroll-based depth
   ============================================= */
(function initParallax() {
  const parallaxEls = [
    { el: document.querySelector('.orb-1'), factor: 0.25 },
    { el: document.querySelector('.orb-2'), factor: -0.20 },
    { el: document.querySelector('.orb-3'), factor: 0.15 },
    { el: document.querySelector('.hero-content'), factor: 0.12 },
  ];

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const sy = window.scrollY;
        parallaxEls.forEach(({ el, factor }) => {
          if (!el) return;
          el.style.transform = `translateY(${sy * factor}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* =============================================
   16. FORM SUBMIT (mock interaction)
   ============================================= */
const formBtn = document.getElementById('formSubmit');
if (formBtn) {
  formBtn.addEventListener('click', () => {
    const original = formBtn.innerHTML;
    formBtn.innerHTML = '<span>Sending…</span><i class="fa-solid fa-spinner fa-spin"></i>';
    formBtn.disabled  = true;

    setTimeout(() => {
      formBtn.innerHTML = '<span>Message Sent!</span><i class="fa-solid fa-check"></i>';
      formBtn.style.background = '#7affb2';
      setTimeout(() => {
        formBtn.innerHTML = original;
        formBtn.disabled  = false;
        formBtn.style.background = '';
      }, 3000);
    }, 1800);
  });
}

/* =============================================
   17. ANIMATED GRADIENT BUTTONS on mousemove
   ============================================= */
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x    = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
    const y    = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
    btn.style.background = `radial-gradient(circle at ${x}% ${y}%, #e8ff80, #c8f05a)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.background = '';
  });
});

/* =============================================
   18. SCROLL PROGRESS — thin top line
   ============================================= */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; height: 2px; width: 0%;
    background: linear-gradient(90deg, #c8f05a, #7affb2);
    z-index: 99998; pointer-events: none;
    transition: width 0.1s linear;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const total   = document.body.scrollHeight - window.innerHeight;
    const current = window.scrollY;
    bar.style.width = (current / total * 100) + '%';
  }, { passive: true });
})();

/* =============================================
   19. SECTION NUMBER LABELS (decorative)
   ============================================= */
(function addSectionNums() {
  const secIds = ['about', 'features', 'products', 'testimonials', 'gallery', 'contact'];
  secIds.forEach((id, i) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    const label = document.createElement('div');
    label.style.cssText = `
      position: absolute; top: 40px; right: 40px;
      font-family: 'Space Mono', monospace;
      font-size: 0.6rem; letter-spacing: 0.25em;
      color: rgba(200,240,90,0.12);
      text-transform: uppercase;
      user-select: none; pointer-events: none;
    `;
    label.textContent = '0' + (i + 1);
    if (getComputedStyle(sec).position === 'static') {
      sec.style.position = 'relative';
    }
    sec.appendChild(label);
  });
})();

/* =============================================
   20. HERO TITLE — letter hover shimmer
   ============================================= */
document.querySelectorAll('.title-line').forEach(line => {
  const text = line.textContent;
  // Only split if not gradient (accent class)
  if (!line.classList.contains('accent')) {
    line.innerHTML = text.split('').map(ch =>
      ch === ' ' ? ' ' : `<span class="ltr">${ch}</span>`
    ).join('');
  }
});

// CSS for letter hover is injected
(function injectLetterCSS() {
  const style = document.createElement('style');
  style.textContent = `
    .ltr {
      display: inline-block;
      transition: color 0.2s, transform 0.25s cubic-bezier(0.25,0.46,0.45,0.94);
    }
    .ltr:hover {
      color: #c8f05a;
      transform: translateY(-6px) scale(1.1);
    }
  `;
  document.head.appendChild(style);
})();

/* =============================================
   21. STAGGER REVEAL on scroll within features
   ============================================= */
// Already handled by CSS --delay custom prop + IntersectionObserver above

/* =============================================
   22. CONSOLE EASTER EGG
   ============================================= */
console.log(
  '%cLUMIS.',
  'font-size:2rem; font-weight:900; color:#c8f05a; text-shadow: 0 0 20px rgba(200,240,90,0.5);'
);
console.log(
  '%cFuel the machine. Honour the body.',
  'font-size:0.9rem; color:#7a7a8c;'
);