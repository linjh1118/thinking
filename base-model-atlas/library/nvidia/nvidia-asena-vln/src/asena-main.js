/**
 * Page orchestration: inject site.config.js content, wire the episode
 * gallery to the replayer, render evolution curves and policy details, and run the
 * light chrome behaviors (scrollspy, progress bar, reveal, BibTeX copy).
 */

import { SITE } from './site.config.js?v=evolution-copy-20261012';
import { initPaperResults } from './paper-results.js?v=e523d584';

const $ = (sel) => document.querySelector(sel);
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
const START_QUERY = new URLSearchParams(location.search);
// A shared Real Robot replay takes precedence when both targets appear in a URL.
const EQA_DEEP_LINK = location.hash === '#embodied-eqa' && !START_QUERY.has('demo');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// ── Hero ────────────────────────────────────────────────────────────────────
function fillHero() {
  $('#hero-line-1').textContent = SITE.tagline[0];
  $('#hero-line-2').textContent = SITE.tagline[1];
  $('#hero-subline').textContent = SITE.subline;

  const links = $('#hero-links');
  for (const link of SITE.links) {
    const a = el('a', `btn btn--${link.kind}`);
    a.href = link.href;
    a.appendChild(el('span', null, link.label));
    if (link.href === '#') {
      a.classList.add('is-soon');
      a.setAttribute('aria-disabled', 'true');
      a.title = link.note ?? 'coming soon';
      a.appendChild(el('small', null, link.note ?? ''));
      a.addEventListener('click', (e) => e.preventDefault());
    }
    links.appendChild(a);
  }
}

// Direct EQA visits should not compete with an off-screen GLB. Keep the hero's
// responsive footprint so the deferred mount cannot move the target section,
// then hydrate it when the reader actually navigates back to it.
function reserveTeaser(root) {
  root.replaceChildren();
  root.className = 'teaser-native';
  root.dataset.renderState = 'deferred';
  const stage = el('div', 'tn-stage');
  stage.setAttribute('aria-hidden', 'true');
  stage.append(el('div', 'tn-model'), el('div', 'tn-story'));
  root.append(stage);
}

function afterDeepLinkNavigation(callback) {
  if (!EQA_DEEP_LINK) { callback(); return; }
  let active = true;
  const events = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'click', 'hashchange'];
  const activate = () => {
    if (!active) return;
    active = false;
    for (const event of events) window.removeEventListener(event, activate);
    // The EQA module may still be in flight. Leave a one-way signal so its
    // startup anchor guard cannot undo navigation that already happened.
    window.ASENA_EQA_USER_NAVIGATED = true;
    callback();
  };
  for (const event of events) window.addEventListener(event, activate,
    event === 'touchstart' || event === 'wheel' ? { passive: true } : undefined);
}

// The hero is native 3D + HTML/SVG. Its layout follows the site's breakpoints.
function renderTeaser() {
  const root = $('#teaser');
  let mounted = false;
  let near;
  const mount = async () => {
    if (mounted) return;
    mounted = true;
    near?.disconnect();
    try {
      const { mountTeaser } = await import('./teaser.js');
      mountTeaser(root, SITE.teaser);
    } catch (error) {
      root.dataset.renderState = 'fallback';
      console.error('Could not load the G1 preview:', error);
    }
  };
  // The import is asynchronous on every route; reserve the same CSS-defined
  // footprint before it starts so the normal homepage also remains stable.
  reserveTeaser(root);
  if (!EQA_DEEP_LINK || !('IntersectionObserver' in window)) {
    void mount();
    return;
  }
  afterDeepLinkNavigation(() => {
    near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      void mount();
    }, { rootMargin: '400px 0px' });
    near.observe(root);
  });
}

// ── Directly playable recorded missions ────────────────────────────────────
function initDemoWall() {
  const grid = $('#video-grid');
  const items = (SITE.videos ?? []).filter(item => item.episode);
  const hosts = new Map();
  for (const item of items.slice(1)) {
    const article = el('article', 'recorded-mission');
    article.id = `replay-${item.episode}`;
    article.setAttribute('aria-label', item.title);
    const host = el('div', 'pl-compact');
    host.dataset.episode = item.episode;
    host.append(el('p', 'pl-note', 'Loading recording…'));
    article.append(host);
    grid.append(article); hosts.set(item.episode, host);
  }
  grid.closest('.clips-block').hidden = hosts.size === 0;
  return { items, hosts };
}

// ── Overview: authors, abstract, contributions ──────────────────────────────
function fillOverview() {
  const authors = $('#authors');
  SITE.authors.forEach((a, i) => {
    const span = el('span', 'author');
    if (a.href) {
      const link = el('a', null, a.name);
      link.href = a.href;
      span.appendChild(link);
    } else span.appendChild(document.createTextNode(a.name));
    if (a.marks) span.appendChild(el('sup', null, a.marks));
    authors.appendChild(span);
    if (i < SITE.authors.length - 1) authors.appendChild(document.createTextNode(', '));
  });
  $('#affiliations').textContent =
    [SITE.affiliations.join('   '), SITE.equalContribution]
      .filter(Boolean).join('   ·   ');
  $('#authors-note').textContent = SITE.authorsNote;
  $('#abstract-text').textContent = SITE.abstract;

  const list = $('#contributions');
  list.replaceChildren(); // Replace the generated static fallback on hydration.
  for (const c of SITE.contributions) list.appendChild(el('li', null, c));
}

// ── Method ──────────────────────────────────────────────────────────────────
function fillMethod() {
  $('#method-intro').textContent = SITE.method.intro;
}

// ── The atomic-instruction dataset showcase ─────────────────────────────────
async function initAtoms() {
  const cfg = SITE.atoms;
  if (!cfg) return;
  $('#atoms-intro').textContent = cfg.intro;

  let index;
  try {
    const res = await fetch('assets/media/atoms/index.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    index = await res.json();
  } catch (err) {
    const message = el('div', 'gallery-error');
    message.appendChild(el('p', null, 'The examples could not load. Please try again.'));
    const retry = el('button', 'atoms-mode-btn', 'Try again');
    retry.type = 'button';
    retry.addEventListener('click', () => { message.remove(); initAtoms(); }, { once: true });
    message.appendChild(retry);
    $('#atoms-rail').appendChild(message);
    return;
  }
  const catNames = index.categories ?? {};
  const allSamples = index.samples ?? [];
  if (!allSamples.length) {
    $('#atoms-rail').appendChild(el('p', null, 'No examples are available.'));
    return;
  }
  const capName = (c) => catNames[c] ?? c;
  const sentenceCase = (label) => label.charAt(0).toUpperCase() + label.slice(1);
  const details = $('#policy-examples');
  const featured = $('#atoms-featured');
  const stage = el('div', 'atoms-stage');
  const video = document.createElement('video');
  video.className = 'atoms-video';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  stage.appendChild(video);
  const status = el('p', 'atoms-status');
  status.setAttribute('role', 'status');
  status.hidden = true;
  stage.appendChild(status);
  featured.appendChild(stage);

  const side = el('div', 'atoms-side');
  const capability = el('span', 'atoms-label');
  const quote = el('p', 'atoms-instruction');
  side.append(capability, quote);
  featured.appendChild(side);

  const rail = $('#atoms-rail');
  let thumbs = [];
  let idx = -1;
  let inView = false;
  let loading = false;
  let mediaFailed = false;
  let sourceEvents = null;
  const dir = (s) => `assets/media/atoms/${s.id}`;
  const visible = () => inView && details.open && !document.hidden;
  const syncPlayback = () => {
    if (!loading && !mediaFailed && visible() && !REDUCED_MOTION.matches) {
      const current = sourceEvents;
      video.play().catch((error) => {
        if (error.name === 'AbortError' || current !== sourceEvents) return;
        if (visible() && video.paused) {
          status.textContent = 'Playback is unavailable in this browser.';
          status.hidden = false;
        }
      });
    } else video.pause();
  };

  const applyVideo = () => {
    const sample = allSamples[idx];
    sourceEvents?.abort();
    const events = new AbortController();
    sourceEvents = events;
    loading = true;
    mediaFailed = false;
    status.textContent = 'Loading example…';
    status.hidden = false;
    video.pause();
    video.poster = `${dir(sample)}/poster.jpg`;
    video.setAttribute('aria-label', `Annotated atomic navigation: ${sample.instruction}`);
    const source = new URL(`${dir(sample)}/fsd.mp4`, document.baseURI).href;
    const current = () => sourceEvents === events && video.currentSrc === source;
    video.addEventListener('loadedmetadata', () => {
      if (!current()) return;
      loading = false;
      syncPlayback();
    }, { once: true, signal: events.signal });
    video.addEventListener('loadeddata', () => {
      if (current()) status.hidden = true;
    }, { once: true, signal: events.signal });
    video.addEventListener('error', () => {
      if (!current()) return;
      loading = false;
      mediaFailed = true;
      status.textContent = 'This clip could not load. Choose another example.';
      status.hidden = false;
      syncPlayback();
    }, { once: true, signal: events.signal });
    video.src = source;
  };

  const select = (i) => {
    if (i === idx && !mediaFailed) return;
    idx = i;
    const sample = allSamples[i];
    capability.textContent = sentenceCase(capName(sample.category));
    quote.textContent = `“${sample.instruction}”`;
    thumbs.forEach((thumb, j) => {
      thumb.classList.toggle('is-active', j === i);
      thumb.setAttribute('aria-pressed', String(j === i));
    });
    applyVideo();
  };
  const buildRail = () => {
    rail.replaceChildren();
    thumbs = allSamples.map((sample, i) => {
      const button = el('button', 'atoms-thumb');
      button.type = 'button';
      button.title = sample.instruction;
      button.setAttribute('aria-controls', 'atoms-featured');
      const img = document.createElement('img');
      img.src = `${dir(sample)}/poster.jpg`;
      img.alt = '';
      img.loading = 'lazy';
      button.appendChild(img);
      button.appendChild(el('span', 'atoms-thumb-cat', capName(sample.category)));
      button.appendChild(el('span', 'atoms-thumb-cap', sample.instruction));
      button.addEventListener('click', () => select(i));
      rail.appendChild(button);
      return button;
    });
  };

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
    syncPlayback();
  }, { threshold: 0.2 }).observe(stage);
  details.addEventListener('toggle', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  REDUCED_MOTION.addEventListener('change', syncPlayback);
  buildRail();
  select(0);
}

// ── Featured coding replay + two independent recordings ────────────────────
async function initReplay(wall) {
  let index, EpisodePlayer;
  try {
    const [module, res] = await Promise.all([
      import('./player/episode-player.js?v=replay-loading-1'),
      fetch('data/episodes/index.json', { cache: 'no-cache' }),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    EpisodePlayer = module.EpisodePlayer;
    index = await res.json();
  } catch (err) {
    $('#replay').append(el('p', 'gallery-error', `Could not load recordings (${err.message}). Reload to try again.`));
    return;
  }
  const byId = new Map(index.episodes.map(ep => [ep.id, ep]));
  const query = new URLSearchParams(location.search);
  const requested = query.get('demo');
  const shared = requested && byId.has(requested);
  const raw = Number(query.get('t') ?? 0);
  const time = Number.isFinite(raw) ? raw : 0;
  const first = wall.items.find(item => byId.has(item.episode));
  if (!first) return;
  // Keep older featured recordings in their own players, including shared
  // links. Explicit links to an unlisted archive still open in the main host.
  const mainId = shared && !wall.items.some(item => item.episode === requested) ? requested : first.episode;
  const hosts = new Map([[mainId, $('#player')], ...wall.hosts]);
  const players = new Map();
  const loading = new Map();
  document.addEventListener('replayplay', event => {
    for (const [id, player] of players) if (!hosts.get(id).contains(event.target)) player.pause();
  });
  const mount = id => {
    if (loading.has(id)) return loading.get(id);
    const entry = byId.get(id), host = hosts.get(id);
    if (!entry || !host) return Promise.resolve();
    const item = wall.items.find(item => item.episode === id);
    host.dataset.episode = id;
    const player = new EpisodePlayer(host, {
      layout: SITE.replay?.layout ?? 'hud', incidents: SITE.replay?.incidents ?? false,
      mapLabels: SITE.replay?.mapLabels ?? 10, showObjects: false, loop: false,
      autoplay: id === mainId && !shared,
    });
    players.set(id, player);
    const pending = player.load(`data/episodes/${entry.previewFile ?? entry.file}`, {
      highlights: item?.highlights ?? [], agentLog: item?.agentLog ?? true,
      codingView: item?.codingView ?? false, time: shared && requested === id ? time : 0,
      presentation: item ? { title: item.replayTitle ?? item.title, summary: item.summary ?? item.caption,
        instructionUpdates: item.instructionUpdates, voiceEffects: item.voiceEffects, eventCards: item.eventCards,
        milestoneCards: item.milestoneCards, speechPlacement: item.speechPlacement,
        cameraLabel: SITE.replay?.cameraLabel, continuousPlayback: true, recordingTime: true } : null,
    });
    loading.set(id, pending);
    return pending;
  };
  // All three are real player hosts; load the older media when their row is
  // nearby. There is no preview, selection card, or intermediate click.
  const near = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      near.unobserve(entry.target); mount(entry.target.dataset.episode);
    }
  }, { rootMargin: '600px 0px' });
  for (const [id, host] of wall.hosts) if (byId.has(id)) near.observe(host);
  await mount(mainId);
  if (shared) {
    await mount(requested);
    const target = hosts.get(requested);
    target?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
}

// ── Evolution evidence and the supporting VLN tool ─────────────────────────
function fillResults() {
  initPaperResults();
}

function fillPolicy() {
  $('#simulation-intro').textContent = SITE.policy.simulationIntro;
  // Initialize the default-open gallery once; closing and reopening keeps it.
  const details = $('#policy-examples');
  let initialized = false;
  const ensureAtoms = () => {
    if (details.open && !initialized) { initialized = true; initAtoms(); }
  };
  details.addEventListener('toggle', ensureAtoms);
  ensureAtoms();
}

// ── Citation / bibtex ─────────────────────────────────────────
function fillTail() {
  $('#bibtex-code').textContent = SITE.bibtex;
  const copyBtn = $('#bibtex-copy');
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SITE.bibtex);
      copyBtn.textContent = 'Copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('#bibtex-code'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyBtn.textContent = 'Selected — copy manually';
    }
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
  });

}

// ── Theme toggle (dark default; explicit choice persisted) ────────────────
function initTheme() {
  const toggle = $('#theme-toggle');
  const label = () => toggle.setAttribute('aria-label',
    `Switch to ${document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'} mode`);
  label();
  toggle.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    if (dark) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = 'dark';
    try {
      localStorage.setItem('asena-theme', dark ? 'light' : 'dark');
    } catch { /* storage blocked: theme still applies this visit */ }
    label();
  });
}

// ── Chrome: progress bar, scrollspy, reveal ────────────────────────────────
function initChrome() {
  const reveals = document.querySelectorAll('[data-reveal]');
  if (REDUCED_MOTION.matches) {
    reveals.forEach((n) => n.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    reveals.forEach((n) => io.observe(n));
    // Failsafe: never leave content invisible if the observer misbehaves.
    setTimeout(() => reveals.forEach((n) => n.classList.add('is-visible')), 2500);
  }
}

fillHero();
// The recorded teaser is controlled by research-layout.js.
fillOverview();
fillMethod();
fillPolicy();
let demoWall;
if (EQA_DEEP_LINK) $('#video-grid').closest('.clips-block').hidden = true;
else demoWall = initDemoWall();
fillResults();
fillTail();
// The editorial layout uses one light paper palette.
initChrome();
// The replayer sits far below the fold and its first episode is ~2 MB of
// JSON plus two video headers — start it when the section approaches.
{
  const replay = document.getElementById('replay');
  let started = false;
  const kick = () => {
    if (started) return;
    started = true;
    demoWall ??= initDemoWall();
    void initReplay(demoWall);
  };
  if (replay && 'IntersectionObserver' in window && !START_QUERY.has('demo')) {
    const observe = () => {
      const target = EQA_DEEP_LINK ? document.querySelector('#demos > .col') : replay;
      const near = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        near.disconnect();
        kick();
      }, { rootMargin: EQA_DEEP_LINK ? '0px' : '1200px 0px' });
      near.observe(target);
    };
    afterDeepLinkNavigation(observe);
  } else {
    kick();
  }
}
