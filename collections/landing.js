(() => {
  const film = document.querySelector('#v');
  const cover = document.querySelector('#go');
  const player = document.querySelector('#film');
  const mute = document.querySelector('#mute');
  let pendingTime = null;

  function seekWhenReady() {
    if (pendingTime !== null && film.readyState >= HTMLMediaElement.HAVE_METADATA) {
      film.currentTime = pendingTime;
      pendingTime = null;
    }
  }

  function playFilm(time) {
    pendingTime = time;
    seekWhenReady();
    film.controls = true;
    cover.hidden = true;
    film.play().catch(() => {
      pendingTime = null;
      film.controls = true;
    });
  }

  film.addEventListener('loadedmetadata', seekWhenReady);
  film.addEventListener('play', () => {
    document.querySelectorAll('[data-w]').forEach(widget => widget.stop?.());
    cover.hidden = true;
    film.controls = true;
  });
  film.addEventListener('ended', () => {
    film.controls = false;
    cover.querySelector('span').textContent = 'לצפייה חוזרת';
    cover.setAttribute('aria-label', 'ניגון הסרט מחדש');
    cover.hidden = false;
  });
  cover.addEventListener('click', () => playFilm(0));
  film.addEventListener('click', () => { if (!cover.hidden) playFilm(0); });
  player.querySelectorAll('[data-time]').forEach(button => {
    button.addEventListener('click', () => playFilm(Number(button.dataset.time)));
  });
  cover.hidden = false;
  film.controls = false;
  player.classList.add('ready');

  document.querySelector('#yarden').addEventListener('click', event => {
    if (event.target.closest('button.play')) film.pause();
  });
  document.querySelector('#yarden').addEventListener('toggle', event => {
    if (!event.currentTarget.open) event.currentTarget.querySelectorAll('[data-w]').forEach(widget => widget.stop?.());
  });
  mute.addEventListener('click', () => {
    K.mute = !K.mute;
    mute.setAttribute('aria-pressed', String(K.mute));
    mute.textContent = K.mute ? 'הפעלת צלילי ההתנסות' : 'השתקת צלילי ההתנסות';
  });

  const threadGraphic = document.querySelector('.thread-graphic');
  if (threadGraphic?.set) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const paintThread = () => {
      const bounds = threadGraphic.getBoundingClientRect();
      const progress = (innerHeight - bounds.top) / (innerHeight * .74);
      threadGraphic.set(reducedMotion.matches ? 1 : Math.max(0, Math.min(1, progress)));
    };
    let scheduled = false;
    const schedulePaint = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; paintThread(); });
    };
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener('scroll', schedulePaint, { passive: true });
        schedulePaint();
      } else {
        window.removeEventListener('scroll', schedulePaint);
      }
    }).observe(threadGraphic);
    window.addEventListener('resize', schedulePaint);
    reducedMotion.addEventListener('change', schedulePaint);
    paintThread();
  }

  function openLinkedTool(hash) {
    const target = document.getElementById(hash.slice(1));
    if (target?.matches('details.tool') && !target.open) {
      target.open = true;
      requestAnimationFrame(() => target.scrollIntoView());
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      openLinkedTool(link.hash);
      if (link.dataset.agingDays) {
        const bucket = document.querySelector('#aging [data-d="' + link.dataset.agingDays + '"]');
        bucket?.click();
      }
    }
  });
  window.addEventListener('hashchange', () => openLinkedTool(location.hash));
  openLinkedTool(location.hash);
})();
