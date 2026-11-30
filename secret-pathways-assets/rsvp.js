(() => {
  'use strict';
  const config = window.HueSiteConfig || {};
  const i18n = window.HueI18n;
  const t = key => i18n.t(key);
  const form = document.getElementById('rsvp-form');
  const submit = form.querySelector('[type=submit]');
  const status = document.getElementById('rsvp-status');
  let statusKey = config.rsvpEndpoint ? '' : 'rsvp.not_open';
  let sending = false, completed = false, attempt = null;
  const errors = new Map();
  function paint() {
    submit.textContent = t(sending ? 'rsvp.sending' : 'rsvp.submit');
    submit.disabled = sending || completed || !config.rsvpEndpoint;
    form.setAttribute('aria-busy', String(sending));
    form.querySelectorAll('input,textarea').forEach(input => { input.readOnly = sending || completed; });
    status.textContent = statusKey ? t(statusKey) : '';
    for (const [name, key] of errors) document.getElementById('rsvp-' + name + '-error').textContent = t(key);
  }
  function validate() {
    errors.clear();
    for (const input of form.querySelectorAll('input,textarea')) {
      input.removeAttribute('aria-invalid');
      document.getElementById(input.id + '-error').textContent = '';
    }
    const data = Object.fromEntries(new FormData(form));
    for (const key in data) data[key] = data[key].trim();
    data.email = data.email.toLowerCase();
    if (!data.fullName || data.fullName.length > 120) errors.set('fullName', 'rsvp.nameError');
    if (data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !form.elements.email.validity.valid) errors.set('email', 'rsvp.emailError');
    if (data.phone && (data.phone.length > 40 || !/^\+?[0-9\s().-]+$/.test(data.phone) || (data.phone.match(/\d/g) || []).length < 4)) errors.set('phone', 'rsvp.phoneError');
    if (data.wechat.length > 100) errors.set('wechat', 'rsvp.lengthError');
    if (data.question.length > 2000) errors.set('question', 'rsvp.lengthError');
    for (const name of errors.keys()) form.elements[name].setAttribute('aria-invalid', 'true');
    return data;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || completed) return;
    if (!config.rsvpEndpoint) { statusKey = 'rsvp.not_open'; paint(); return; }
    const data = validate();
    if (errors.size) {
      statusKey = 'rsvp.validation'; paint(); form.elements[errors.keys().next().value].focus(); return;
    }
    // Preserve the original payload, including language, through retries and language changes.
    const fingerprint = JSON.stringify(data);
    if (!attempt || attempt.fingerprint !== fingerprint) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const requestId = crypto.randomUUID ? crypto.randomUUID() : Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      attempt = { fingerprint, payload: { ...data, language: i18n.language, requestId } };
    }
    sending = true; statusKey = ''; paint();
    try {
      const endpoint = new URL(config.rsvpEndpoint, location.href);
      if (!['http:', 'https:'].includes(endpoint.protocol) || endpoint.origin !== location.origin) throw Error('Use the same-origin proxy');
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attempt.payload), signal: AbortSignal.timeout(30000)
      });
      const result = await response.json();
      if (result.ok === true && result.saved === true && result.code === 'registered' && result.requestId === attempt.payload.requestId && ['sent','failed','pending','test'].includes(result.emailStatus)) {
        completed = true;
        statusKey = result.emailStatus === 'test' ? 'rsvp.test' : ['failed','pending'].includes(result.emailStatus) ? 'rsvp.mailDelayed' : 'rsvp.registered';
      } else if (result.ok === false && ['already_registered','invalid_request','request_conflict','busy','not_open','server_error'].includes(result.code)) {
        statusKey = 'rsvp.' + result.code;
      } else { throw Error('Save not confirmed'); }
    } catch (_) { statusKey = 'rsvp.unconfirmed'; }
    finally { sending = false; paint(); }
  });
  if ('ResizeObserver' in window) {
    let layoutFrame;
    new ResizeObserver(() => {
      cancelAnimationFrame(layoutFrame);
      layoutFrame = requestAnimationFrame(() => window.HueExperience?.refreshLayout());
    }).observe(form.closest('.rsvp-content'));
  }
  document.addEventListener('hue:languagechange', paint);
  paint();

  // Audio is independent of the WebGL scene, scrolling and translations.
  const music = document.querySelector('.music-control');
  const toggle = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');
  const musicStatus = document.getElementById('music-status');
  const source = String(config.musicSrc || '').trim();
  if (!source) return; // No Audio object and no empty-src request.
  let url;
  try { url = new URL(source, location.href); if (!['http:', 'https:'].includes(url.protocol)) return; } catch (_) { return; }
  const audio = new Audio();
  audio.preload = 'none'; audio.loop = true;
  audio.volume = Math.min(1, Math.max(0, Number.isFinite(config.musicVolume) ? config.musicVolume : 0.18));
  let loading = false, playing = false, failed = false;
  function paintMusic() {
    const key = loading ? 'music.loading' : playing ? 'music.pause' : 'music.play';
    musicLabel.textContent = t(key); toggle.setAttribute('aria-label', t(key));
    toggle.setAttribute('aria-pressed', String(playing)); toggle.disabled = loading;
    musicStatus.textContent = failed ? t('music.error') : '';
  }
  audio.addEventListener('playing', () => { playing = true; loading = false; failed = false; paintMusic(); });
  audio.addEventListener('pause', () => { playing = false; loading = false; paintMusic(); });
  audio.addEventListener('error', () => { playing = false; loading = false; failed = true; paintMusic(); });
  function stopAutoplayRetry() {
    document.removeEventListener('pointerdown', retryAutoplay);
    document.removeEventListener('keydown', retryAutoplay);
  }
  function retryAutoplay(event) {
    if (event.target.closest?.('#music-toggle') || (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey))) return;
    if (!loading && !playing) startMusic(true);
  }
  async function startMusic(automatic = false) {
    if (loading || playing) return;
    loading = true; failed = false; paintMusic();
    try {
      if (!audio.getAttribute('src')) audio.src = url.href;
      else if (audio.error) audio.load();
      await audio.play(); // Truthful playing state comes from the 'playing' event.
      stopAutoplayRetry();
    } catch (error) {
      playing = false; loading = false;
      failed = !(automatic && error.name === 'NotAllowedError');
      if (failed) stopAutoplayRetry();
      paintMusic();
    }
  }
  toggle.addEventListener('click', () => {
    stopAutoplayRetry();
    if (playing) { audio.pause(); return; }
    startMusic();
  });
  document.addEventListener('hue:languagechange', paintMusic);
  music.hidden = false; paintMusic();
  if (config.musicAutoplay === true) {
    document.addEventListener('pointerdown', retryAutoplay);
    document.addEventListener('keydown', retryAutoplay);
    if(window.HueStartup?.ready)startMusic(true);
    else document.addEventListener('hue:visual-ready',()=>startMusic(true),{once:true});
  }
})();
