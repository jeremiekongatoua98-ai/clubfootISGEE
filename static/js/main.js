const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menu && nav) {
  menu.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
}

// Header shadow on scroll
const header = document.querySelector('.site-header');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 16);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Staggered scroll reveal
const revealItems = document.querySelectorAll('.reveal');
revealItems.forEach((item, index) => {
  const siblingDelay = (index % 4) * 70;
  item.style.transitionDelay = `${siblingDelay}ms`;
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach(item => observer.observe(item));

// Auto-dismiss flash messages smoothly
document.querySelectorAll('.flash').forEach(flash => {
  setTimeout(() => {
    flash.classList.add('is-hiding');
    setTimeout(() => flash.remove(), 420);
  }, 5000);
});


// Interactive alternating video & image showcase
const stageFrame = document.getElementById('media-stage-frame');
const stageCounter = document.getElementById('media-counter');
const prevBtn = document.getElementById('media-prev');
const nextBtn = document.getElementById('media-next');
const thumbs = Array.from(document.querySelectorAll('.media-thumb'));

if (stageFrame && thumbs.length > 0) {
  let currentIndex = 0;
  let imageTimer = null;

  const showMedia = (index) => {
    clearTimeout(imageTimer);
    currentIndex = (index + thumbs.length) % thumbs.length;
    const thumb = thumbs[currentIndex];
    const type = thumb.dataset.type;
    const src = thumb.dataset.src;

    thumbs.forEach(t => t.classList.remove('is-selected'));
    thumb.classList.add('is-selected');
    if (stageCounter) {
      stageCounter.textContent = `${currentIndex + 1} / ${thumbs.length}`;
    }

    stageFrame.innerHTML = '';
    if (type === 'video') {
      const video = document.createElement('video');
      video.className = 'stage-media';
      video.src = src;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.addEventListener('ended', () => showMedia(currentIndex + 1));
      stageFrame.appendChild(video);
      video.play().catch(() => {});
    } else {
      const img = document.createElement('img');
      img.className = 'stage-media is-kenburns';
      img.src = src;
      img.alt = 'ISGEE Football Club';
      stageFrame.appendChild(img);
      imageTimer = setTimeout(() => showMedia(currentIndex + 1), 4500);
    }
  };

  thumbs.forEach((thumb, idx) => {
    thumb.addEventListener('click', () => showMedia(idx));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => showMedia(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showMedia(currentIndex + 1));

  // Attach auto-advance to initial element
  const initialVideo = stageFrame.querySelector('video');
  if (initialVideo) {
    initialVideo.addEventListener('ended', () => showMedia(currentIndex + 1));
  } else {
    imageTimer = setTimeout(() => showMedia(currentIndex + 1), 4500);
  }
}


// Interactive alternating video & image showcase
const stageViewport = document.getElementById('mediaStageViewport');
const mediaThumbs = Array.from(document.querySelectorAll('.media-thumb'));
const mediaPrev = document.getElementById('mediaPrev');
const mediaNext = document.getElementById('mediaNext');
const mediaCounter = document.getElementById('mediaCounter');

if (stageViewport && mediaThumbs.length > 0) {
  let currentIndex = 0;
  let imageTimer = null;

  const showMedia = (index) => {
    clearTimeout(imageTimer);
    currentIndex = (index + mediaThumbs.length) % mediaThumbs.length;
    const activeThumb = mediaThumbs[currentIndex];
    const type = activeThumb.dataset.type;
    const src = activeThumb.dataset.src;

    mediaThumbs.forEach((thumb, idx) => thumb.classList.toggle('is-active', idx === currentIndex));
    if (mediaCounter) {
      mediaCounter.textContent = `${currentIndex + 1} / ${mediaThumbs.length}`;
    }

    stageViewport.innerHTML = '';
    if (type === 'video') {
      const video = document.createElement('video');
      video.className = 'media-stage-el is-active';
      video.src = src;
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.controls = true;
      video.addEventListener('ended', () => showMedia(currentIndex + 1));
      stageViewport.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.className = 'media-stage-el is-active is-kenburns';
      img.src = src;
      img.alt = 'ISGEE Football Club';
      stageViewport.appendChild(img);
      imageTimer = setTimeout(() => showMedia(currentIndex + 1), 4500);
    }
  };

  // Attach ended/timer for the initial server-rendered element
  const initialVideo = stageViewport.querySelector('video');
  if (initialVideo) {
    initialVideo.addEventListener('ended', () => showMedia(1));
  } else {
    imageTimer = setTimeout(() => showMedia(1), 4500);
  }

  mediaThumbs.forEach((thumb, idx) => {
    thumb.addEventListener('click', () => showMedia(idx));
  });
  if (mediaPrev) mediaPrev.addEventListener('click', () => showMedia(currentIndex - 1));
  if (mediaNext) mediaNext.addEventListener('click', () => showMedia(currentIndex + 1));
}


// FC25-style 6-axis radar chart in admin
const radarCanvas = document.getElementById('fc25Radar');
if (radarCanvas && radarCanvas.getContext) {
  const ctx = radarCanvas.getContext('2d');
  const labels = ['VIT', 'TIR', 'PAS', 'DRI', 'DEF', 'PHY'];
  const values = [
    Number(radarCanvas.dataset.vit || 65),
    Number(radarCanvas.dataset.tir || 65),
    Number(radarCanvas.dataset.pas || 65),
    Number(radarCanvas.dataset.dri || 65),
    Number(radarCanvas.dataset.def || 65),
    Number(radarCanvas.dataset.phy || 65),
  ];
  const cx = radarCanvas.width / 2;
  const cy = radarCanvas.height / 2;
  const maxR = 88;
  const levels = 4;

  ctx.clearRect(0, 0, radarCanvas.width, radarCanvas.height);

  // Draw concentric hexagons
  for (let l = 1; l <= levels; l++) {
    const r = (maxR * l) / levels;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(201, 165, 106, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Draw axes & labels
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + maxR * Math.cos(angle);
    const y = cy + maxR * Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = 'rgba(201, 165, 106, 0.22)';
    ctx.stroke();

    const lx = cx + (maxR + 20) * Math.cos(angle);
    const ly = cy + (maxR + 20) * Math.sin(angle);
    ctx.fillStyle = '#c9a56a';
    ctx.fillText(labels[i], lx, ly);
  }

  // Draw data polygon
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const r = (Math.min(99, Math.max(0, values[i])) / 99) * maxR;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(201, 165, 106, 0.34)';
  ctx.fill();
  ctx.strokeStyle = '#c9a56a';
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

// Décor de Noël visible jusqu’au 31 janvier 2027 inclus, heure de Bangui.
const holidayEnd = Date.parse("2027-02-01T00:00:00+01:00");
if (Date.now() >= holidayEnd) {
  document.querySelectorAll(".holiday-tag").forEach(tag => { tag.hidden = true; tag.style.display = "none"; });
  document.querySelectorAll(".snowfall").forEach(snow => snow.remove());
}
if (Date.now() < holidayEnd && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const snowfall = document.createElement("div");
  snowfall.className = "snowfall";
  snowfall.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 38; i += 1) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = i % 5 === 0 ? "✦" : "❄";
    flake.style.left = (Math.random() * 100) + "%";
    flake.style.fontSize = (8 + Math.random() * 11) + "px";
    flake.style.opacity = (0.25 + Math.random() * 0.55).toFixed(2);
    flake.style.animationDuration = (12 + Math.random() * 18) + "s";
    flake.style.animationDelay = (-Math.random() * 24) + "s";
    snowfall.appendChild(flake);
  }

  document.body.appendChild(snowfall);
}

// Retire aussi le décor si la page reste ouverte au passage de la date.
if (Date.now() < holidayEnd) {
  const removeHolidayDecor = () => {
    document.querySelectorAll(".snowfall").forEach(snow => snow.remove());
    document.querySelectorAll(".holiday-tag").forEach(tag => { tag.hidden = true; tag.style.display = "none"; });
  };
  const scheduleHolidayEnd = () => {
    const remaining = holidayEnd - Date.now();
    if (remaining <= 0) removeHolidayDecor();
    else window.setTimeout(scheduleHolidayEnd, Math.min(remaining, 86400000));
  };
  scheduleHolidayEnd();
}

// ISGEE FOOTBALL CLUB — galerie plein écran et micro-interactions
(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (menu && nav) {
    const syncMenu = () => {
      const open = nav.classList.contains('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.textContent = open ? '×' : '☰';
    };
    syncMenu();
    menu.addEventListener('click', syncMenu);
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', syncMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        syncMenu();
        menu.focus();
      }
    });
  }

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  const progressBar = progress.firstElementChild;
  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  const sectionLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const sections = sectionLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-current', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  const photos = Array.from(document.querySelectorAll('.gallery-grid .player-photo'));
  if (!photos.length) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'gallery-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Galerie des joueurs ISGEE');
  lightbox.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="Fermer la photo">×</button>
    <button class="lightbox-arrow lightbox-prev" type="button" aria-label="Photo précédente">‹</button>
    <div class="lightbox-image-wrap"><img class="lightbox-image" alt=""></div>
    <button class="lightbox-arrow lightbox-next" type="button" aria-label="Photo suivante">›</button>
    <div class="lightbox-caption" aria-live="polite"><strong></strong><span></span></div>`;
  document.body.appendChild(lightbox);
  const image = lightbox.querySelector('.lightbox-image');
  const captionTitle = lightbox.querySelector('.lightbox-caption strong');
  const captionCount = lightbox.querySelector('.lightbox-caption span');
  const closeButton = lightbox.querySelector('.lightbox-close');
  const previousButton = lightbox.querySelector('.lightbox-prev');
  const nextButton = lightbox.querySelector('.lightbox-next');
  let current = 0;
  let returnFocus = null;

  const showPhoto = index => {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const photoImage = link.querySelector('img');
    image.src = link.href;
    image.alt = photoImage?.alt || `Photo de l’équipe ISGEE ${current + 1}`;
    const card = link.closest('.player-card');
    captionTitle.textContent = card?.querySelector('h3')?.textContent.trim() || 'ISGEE Football Club';
    captionCount.textContent = `${String(current + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
  };
  const openPhoto = index => {
    returnFocus = document.activeElement;
    showPhoto(index);
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  };
  const closePhoto = () => {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    image.removeAttribute('src');
    if (returnFocus?.focus) returnFocus.focus();
  };

  photos.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    openPhoto(index);
  }));
  closeButton.addEventListener('click', closePhoto);
  previousButton.addEventListener('click', () => showPhoto(current - 1));
  nextButton.addEventListener('click', () => showPhoto(current + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closePhoto();
  });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closePhoto();
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
    if (event.key === 'Tab') {
      const controls = [closeButton, previousButton, nextButton];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
})();


/* ISGEE photo soundtrack integration */
// ISGEE FC: une piste dédiée au collectif, une autre pour les autres photos.
(() => {
  const photos = Array.from(document.querySelectorAll('.gallery-grid .player-photo'));
  const lightbox = document.querySelector('.gallery-lightbox');
  if (!photos.length || !lightbox) return;

  const collectiveTrack = '/static/audio/collectif-isgee-theme.mp4';
  const teamTrack = '/static/audio/avengers-theme.mp4';
  const soundtrack = document.createElement('video');
  soundtrack.className = 'club-photo-soundtrack';
  soundtrack.preload = 'none';
  soundtrack.loop = true;
  soundtrack.playsInline = true;
  soundtrack.volume = 0.38;
  soundtrack.tabIndex = -1;
  soundtrack.setAttribute('aria-hidden', 'true');
  soundtrack.style.cssText = 'position:fixed;width:1px;height:1px;left:-2px;bottom:-2px;opacity:0;pointer-events:none;';
  document.body.appendChild(soundtrack);

  let soundButton;
  let selectedTrack = '';
  let soundEnabled = true;
  const syncButton = () => {
    if (!soundButton) return;
    const playing = !soundtrack.paused;
    soundButton.textContent = playing ? '♫ Musique activée · Couper' : '♫ Activer la musique';
    soundButton.setAttribute('aria-pressed', String(playing));
    soundButton.classList.toggle('is-playing', playing);
  };
  const ensureButton = () => {
    const caption = lightbox.querySelector('.lightbox-caption');
    if (!caption || soundButton) return;
    soundButton = document.createElement('button');
    soundButton.type = 'button';
    soundButton.className = 'lightbox-sound-toggle';
    soundButton.textContent = '♫ Activer la musique';
    soundButton.setAttribute('aria-label', 'Activer ou couper la musique');
    caption.appendChild(soundButton);
    soundButton.addEventListener('click', () => {
      soundEnabled = soundtrack.paused;
      if (soundEnabled) startTrack(selectedTrack || teamTrack);
      else stopSound(false);
    });
    syncButton();
  };
  const startTrack = async path => {
    ensureButton();
    if (!path) return;
    if (selectedTrack !== path) {
      soundtrack.pause();
      selectedTrack = path;
      soundtrack.src = path;
      soundtrack.load();
    }
    try {
      await soundtrack.play();
    } catch {
      if (soundButton) {
        soundButton.textContent = '♫ Réessayer la musique';
        soundButton.setAttribute('aria-pressed', 'false');
      }
    }
    syncButton();
  };
  const stopSound = reset => {
    soundtrack.pause();
    if (reset) {
      try { soundtrack.currentTime = 0; } catch { /* metadata may not be loaded yet */ }
      soundEnabled = true;
    }
    syncButton();
  };
  const indexForCurrentPhoto = () => {
    const image = lightbox.querySelector('.lightbox-image');
    if (!image) return -1;
    return photos.findIndex(photo => photo.href === image.src);
  };
  const trackForIndex = index => index === 0 ? collectiveTrack : teamTrack;

  photos.forEach((photo, index) => photo.addEventListener('click', () => {
    soundEnabled = true;
    startTrack(trackForIndex(index));
  }));
  const updateTrackForCurrentPhoto = () => {
    const index = indexForCurrentPhoto();
    const path = trackForIndex(index);
    if (index >= 0 && path !== selectedTrack && soundEnabled) startTrack(path);
  };
  lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => setTimeout(updateTrackForCurrentPhoto, 0));
  lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => setTimeout(updateTrackForCurrentPhoto, 0));
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') setTimeout(updateTrackForCurrentPhoto, 0);
    if (event.key === 'Escape' && !lightbox.classList.contains('is-open')) stopSound(true);
  });
  soundtrack.addEventListener('play', syncButton);
  soundtrack.addEventListener('pause', syncButton);
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) stopSound(true);
  });
  lightbox.querySelector('.lightbox-close')?.addEventListener('click', () => stopSound(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !lightbox.classList.contains('is-open')) stopSound(true);
  });
})();

