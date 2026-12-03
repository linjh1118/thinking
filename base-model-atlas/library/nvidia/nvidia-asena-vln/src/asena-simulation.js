/* Archived-skill pseudocode runs inside the slide's parallel-worker diagram. */
(() => {
  const figure = document.getElementById('simulation-evolution-diagram');
  if (!figure || figure.dataset.evolutionReady) return;
  figure.dataset.evolutionReady = 'true';
  const layout = figure.querySelector('.r2-evolution');
  const workers = figure.querySelector('.r2-workers');
  const board = figure.querySelector('.r2-board');
  const briefing = figure.querySelector('.r2-briefing');
  const svg = figure.querySelector('.r2-sharing-paths');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const examples = JSON.parse(figure.querySelector('#evo-skill-data').textContent);
  const cards = [...workers.querySelectorAll('.r2-worker')];
  const posts = [...board.querySelectorAll('.r2-post')];
  const controls = figure.querySelector('.evo-example-controls');
  const counter = figure.querySelector('.evo-example-position');
  const groupStarts = [...new Set(Array.from({ length: Math.ceil(examples.length / 3) },
    (_, i) => Math.min(i * 3, Math.max(0, examples.length - 3))))];
  const CYCLE_MS = 16000;
  let group = 0;
  let inView = false;
  let scheduled = false;
  let manuallySelected = false;
  let hovered = false;
  let focused = false;
  let cycleTimer = null;
  let cycleStarted = 0;
  let cycleRemaining = CYCLE_MS;

  function updateCycle() {
    const stacked = getComputedStyle(layout).getPropertyValue('--evo-layout').trim() === 'mobile';
    const allowed = inView && !document.hidden && !reduceMotion.matches &&
      !manuallySelected && !hovered && !focused && !stacked;
    if (!allowed && cycleTimer !== null) {
      clearTimeout(cycleTimer);
      cycleTimer = null;
      cycleRemaining = Math.max(0, cycleRemaining - (performance.now() - cycleStarted));
    } else if (allowed && cycleTimer === null) {
      cycleStarted = performance.now();
      cycleTimer = setTimeout(() => {
        cycleTimer = null;
        renderGroup((group + 1) % groupStarts.length);
      }, cycleRemaining);
    }
  }

  function renderCode(card, lines, lane) {
    const fragment = document.createDocumentFragment();
    lines.forEach((line, index) => {
      const row = document.createElement('div');
      row.className = 'r2-writing-row';
      row.style.setProperty('--row', index);
      row.style.setProperty('--offset', `${lane}s`);
      const number = document.createElement('i');
      number.textContent = index + 1;
      const code = document.createElement('code');
      const keyword = line.match(/^(\s*)(if|elif|else|for|while|return)\b(.*)$/);
      if (keyword) {
        const emphasis = document.createElement('em');
        emphasis.textContent = keyword[2];
        code.append(keyword[1], emphasis, keyword[3]);
      } else code.textContent = line;
      row.append(number, code);
      fragment.append(row);
    });
    card.querySelector('.r2-worker-code').replaceChildren(fragment);
  }

  function renderGroup(next, manual = false) {
    group = next;
    if (manual) {
      manuallySelected = true;
      counter.setAttribute('aria-live', 'polite');
    }
    if (cycleTimer !== null) clearTimeout(cycleTimer);
    cycleTimer = null;
    cycleRemaining = CYCLE_MS;
    figure.classList.remove('evo-animation-ready');
    const start = groupStarts[group];
    const visible = examples.slice(start, start + 3);
    cards.forEach((card, lane) => {
      const item = visible[lane];
      card.dataset.skill = item.id;
      card.querySelector('.r2-worker-task').textContent = item.title;
      card.querySelector('.r2-worker-file').textContent = `skills/${item.file}`;
      card.querySelector('.r2-new-skill b').textContent = item.file;
      renderCode(card, item.code, lane);
    });
    posts.forEach((post, i) => {
      const item = visible[i === 0 ? 0 : 2];
      post.querySelector('span').textContent = item.category.toUpperCase();
      post.querySelector('code').textContent = item.file;
      post.querySelector('p').textContent = item.note;
    });
    counter.textContent = `${start + 1}–${start + visible.length} of ${examples.length}`;
    figure.dataset.exampleGroup = group;
    // Restart one shared sequence without replacing the measured editor panels.
    void figure.offsetWidth;
    figure.classList.add('evo-animation-ready');
    svg.setCurrentTime?.(0);
    scheduleMeasure();
    setMotion();
  }

  function setMotion() {
    const playing = inView && !document.hidden && !reduceMotion.matches;
    figure.classList.toggle('evo-playing', playing);
    if (playing) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
    updateCycle();
  }

  function measure() {
    scheduled = false;
    const bounds = layout.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const rect = node => {
      const r = node.getBoundingClientRect();
      return { left: r.left - bounds.left, top: r.top - bounds.top, right: r.right - bounds.left, bottom: r.bottom - bounds.top, width: r.width, height: r.height };
    };
    const w = rect(workers), b = rect(board), brief = rect(briefing);
    const mode = getComputedStyle(layout).getPropertyValue('--evo-layout').trim();
    let postPath, briefPath;
    if (mode === 'wide') {
      const middle = (w.right + b.left) / 2;
      const postY = w.top + 57;
      const targetY = b.top + 109;
      const returnY = brief.top + 18;
      const workerY = w.bottom - 50;
      postPath = `M${w.right} ${postY}H${middle}V${targetY}H${b.left - 1}`;
      briefPath = `M${b.left} ${returnY}H${middle}V${workerY}H${w.right + 1}`;
    } else {
      const postX = w.left + w.width * .18;
      const returnX = w.left + w.width * .82;
      postPath = `M${postX} ${w.bottom}V${b.top - 1}`;
      briefPath = `M${returnX} ${b.top}V${w.bottom + 1}`;
    }
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    for (const [kind, path] of [['post', postPath], ['brief', briefPath]]) {
      svg.querySelector(`[data-evo-path="${kind}"]`).setAttribute('d', path);
      svg.querySelector(`[data-evo-motion="${kind}"]`).setAttribute('path', path);
    }
    updateCycle();
  }
  function scheduleMeasure() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(measure);
  }
  controls.hidden = false;
  figure.querySelector('.evo-previous').addEventListener('click', () =>
    renderGroup((group - 1 + groupStarts.length) % groupStarts.length, true));
  figure.querySelector('.evo-next').addEventListener('click', () =>
    renderGroup((group + 1) % groupStarts.length, true));
  figure.addEventListener('mouseenter', () => { hovered = true; updateCycle(); });
  figure.addEventListener('mouseleave', () => { hovered = false; updateCycle(); });
  figure.addEventListener('focusin', () => { focused = true; updateCycle(); });
  figure.addEventListener('focusout', event => {
    focused = figure.contains(event.relatedTarget);
    updateCycle();
  });
  svg.pauseAnimations?.();
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      setMotion();
    }, { threshold: 0.01 });
    visibility.observe(figure);
  } else {
    inView = true;
  }
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(scheduleMeasure);
    [layout, workers, board, briefing].forEach(node => sizes.observe(node));
  }
  window.addEventListener('resize', scheduleMeasure, { passive: true });
  document.addEventListener('visibilitychange', setMotion);
  reduceMotion.addEventListener('change', setMotion);
  document.fonts?.ready.then(scheduleMeasure);
  renderGroup(0);
})();
