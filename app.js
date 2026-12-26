/* ==========================================================================
   MAISON CENDRÉ — Showcase Interactivity & Scroll Choreography
   ========================================================================== */

(function () {
  'use strict';

  const NOTES_DATA = {
    top: {
      title: 'The Ignition',
      time: '00 – 15 Minutes · Opening Volatility',
      desc: 'A cold blade of Sicilian bergamot fractures across crushed pink peppercorn and charred saffron threads — luminous, metallic, and fleeting before the smoke settles.',
      accords: [
        { name: 'Black Saffron', origin: 'Khorasan', pct: 86, note: 'Dry crimson heat with a faint leathered mineral edge.' },
        { name: 'Cold Sicilian Bergamot', origin: 'Reggio Calabria', pct: 74, note: 'Crisp bitter rind pressed at dawn for razor-clean lift.' },
        { name: 'Green Cardamom Pod', origin: 'Malabar', pct: 58, note: 'Cool aromatic camphor bridging citrus into resin.' },
      ],
    },
    heart: {
      title: 'The Ember',
      time: '15 Minutes – 4 Hours · Signature Core',
      desc: 'As skin warms the extrait, sacred olibanum ribbons coil around crimson Turkish rose absolute and scorched Japanese hinoki timber.',
      accords: [
        { name: 'Smoked Olibanum', origin: 'Dhofar, Oman', pct: 94, note: 'Translucent silver church incense laced with warm citrus resin.' },
        { name: 'Charred Hinoki Wood', origin: 'Kiso Valley', pct: 82, note: 'Dry cedar temple grain lightly kissed by open flame.' },
        { name: 'Damask Rose Absolute', origin: 'Isparta', pct: 64, note: 'Velvety nocturnal petal stripped of sweetness, dark as wine.' },
      ],
    },
    base: {
      title: 'The Aftermath',
      time: '4 – 24 Hours · Skin Sillage',
      desc: 'Long after midnight, only molten black amber, aged Mysore sandalwood, and unsweetened smoked vanilla remain resting close to the collarbone.',
      accords: [
        { name: 'Black Amber Resin', origin: 'Labdanum · Oak Cask', pct: 96, note: 'Deep cognac balsamic glow aged fourteen months in dark wood.' },
        { name: 'Mysore Sandalwood', origin: 'Aged Reserve', pct: 78, note: 'Creamy lactonic wood grounding the mineral drydown.' },
        { name: 'Smoked Bourbon Vanilla', origin: 'Sava, Madagascar', pct: 54, note: 'Cured dark pod — dry, woody, never confectionary.' },
      ],
    },
  };

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // Initialize 3D WebGL Bottle Engine
  const flaconCanvas = document.getElementById('flacon-canvas');
  const mistCanvas = document.getElementById('mist-canvas');
  const scene = window.PerfumeScene3D ? new window.PerfumeScene3D(flaconCanvas, mistCanvas) : null;

  // Header scroll state + top progress rail
  const nav = document.getElementById('main-nav');
  const rail = document.getElementById('progress-rail');
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (nav) nav.classList.toggle('scrolled', y > 40);
    if (rail) rail.style.width = `${Math.min(100, (y / max) * 100)}%`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll-reveal observer
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Mood lighting toggles
  const moodBtns = document.querySelectorAll('[data-mood]');
  moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      moodBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.dataset.mood;
      if (scene) scene.setMood(key);
      showToast(`Lighting · ${btn.textContent}`);
    });
  });

  // Camera angle toggles
  const camBtns = document.querySelectorAll('[data-cam]');
  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      camBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (scene) scene.setCameraPreset(btn.dataset.cam);
    });
  });

  // Atomizer Spray trigger
  const sprayBtn = document.getElementById('btn-spray');
  if (sprayBtn) {
    sprayBtn.addEventListener('click', () => {
      if (scene) scene.triggerSpray();
      showToast('Atomizing Fumée d’Or · 32% Extrait');
    });
  }

  // Olfactory pyramid interactive tabs
  const panel = document.getElementById('note-panel');
  const noteTabs = document.querySelectorAll('[data-tier]');

  function renderTier(tier) {
    const data = NOTES_DATA[tier];
    if (!data || !panel) return;
    panel.innerHTML = `
      <h3 class="note-panel-title">${data.title}</h3>
      <p class="note-panel-time">${data.time}</p>
      <p class="note-panel-desc">${data.desc}</p>
      <div class="accord-list">
        ${data.accords
          .map(
            (a) => `
          <div class="accord-item">
            <div class="accord-top">
              <span class="accord-name">${a.name}</span>
              <span class="accord-origin">${a.origin}</span>
            </div>
            <div class="accord-bar-track">
              <div class="accord-bar-fill" style="width: 0%" data-target="${a.pct}%"></div>
            </div>
            <p class="accord-note">${a.note}</p>
          </div>`
          )
          .join('')}
      </div>
    `;
    requestAnimationFrame(() => {
      panel.querySelectorAll('.accord-bar-fill').forEach((bar) => {
        bar.style.width = bar.dataset.target;
      });
    });
  }

  noteTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      noteTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderTier(tab.dataset.tier);
    });
  });
  renderTier('top');

  // Live 3D bottle label engraving preview
  const engraveInput = document.getElementById('engrave-input');
  const modalEngrave = document.getElementById('res-engrave');
  const applyEngraveBtn = document.getElementById('btn-apply-engrave');

  function applyEngraving() {
    const val = (engraveInput?.value || '').trim().toUpperCase().slice(0, 12);
    if (scene) scene.updateLabelTexture({ engraving: val });
    if (modalEngrave) modalEngrave.value = val;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      if (scene) scene.setCameraPreset('hero');
      showToast(val ? `Engraving applied · ${val}` : 'Engraving cleared');
    }, 350);
  }

  if (applyEngraveBtn) applyEngraveBtn.addEventListener('click', applyEngraving);
  if (engraveInput) {
    engraveInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyEngraving();
      }
    });
  }

  // Private allocation modal
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close');
  const openBtns = [document.getElementById('btn-nav-reserve'), document.getElementById('btn-open-modal')];
  const form = document.getElementById('reserve-form');
  const confirmBox = document.getElementById('modal-confirm');

  function openModal() {
    if (!backdrop) return;
    if (modalEngrave && engraveInput) modalEngrave.value = engraveInput.value.trim().toUpperCase();
    backdrop.classList.add('open');
  }
  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove('open');
  }

  openBtns.forEach((b) => b && b.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.style.display = 'none';
      if (confirmBox) confirmBox.classList.add('show');
      showToast('Prototype allocation logged');
    });
  }
})();
