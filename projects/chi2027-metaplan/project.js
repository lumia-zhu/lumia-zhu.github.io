// Keep all three stages readable before enhancement and when scripts are disabled.
const tabList = document.querySelector('.tabs');
const tabs = [...tabList.querySelectorAll('[role="tab"]')];
const stages = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
const playAll = document.querySelector('.play-all');
const demos = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let tour = 'idle';
let playbackRate = Number(document.querySelector('.playback-speed select').value);

function activateTab(index) {
  leaveTour();
  current = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    stages[i].hidden = i !== index;
  });
}

function selectTab(index) {
  if (index === current) return;
  if (tour === 'idle') activateTab(index);
  else startDemo(index, true, false);
}

tabs.forEach((tab, i) => {
  stages[i].setAttribute('role', 'tabpanel');
  stages[i].setAttribute('aria-labelledby', tab.id);
  stages[i].tabIndex = 0;
  tab.addEventListener('click', () => selectTab(i));
  tab.addEventListener('keydown', event => {
    const keys = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    selectTab(keys[event.key]);
    tabs[keys[event.key]].focus();
  });
});
function showLinkedStage() {
  const index = stages.findIndex(stage => stage.id === location.hash.slice(1));
  if (index !== -1) activateTab(index);
}
activateTab(0);
showLinkedStage();
window.addEventListener('hashchange', showLinkedStage);
tabList.parentElement.hidden = false;

// Each demo owns its timeline. The tour follows actual playback, including
// visibility pauses, instead of scheduling tab switches with timers.
function setTour(mode) {
  if (tour === mode) return;
  tour = mode;
  const [icon, label] = {
    idle: ['play', 'Play all'],
    ready: ['play', 'Play all'],
    playing: ['pause', 'Pause all'],
    paused: ['play', 'Resume all'],
    finished: ['repeat', 'Replay all']
  }[mode];
  playAll.querySelector('i').className = 'fa fa-' + icon;
  playAll.querySelector('span').textContent = label;
}

function leaveTour() {
  setTour('idle');
}

function startDemo(index, continuous, reveal) {
  const previous = stages[current];
  const paused = tour === 'paused';
  const moveFocus = previous.contains(document.activeElement) || tabList.contains(document.activeElement);
  activateTab(index);
  const stage = stages[index];
  demos.get(stage).start(paused);
  if (continuous) setTour(paused ? 'paused' : 'playing');
  if (previous !== stage && !reducedMotion.matches) {
    stage.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }
  if (moveFocus) tabs[index].focus({ preventScroll: true });
  if (reveal) {
    const box = stage.querySelector('.execution-player').getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({ block: 'start' });
  }
}

// The local play/pause button and the tour button control the same clock.
function toggleTour() {
  if (tour === 'ready') {
    startDemo(current, true, true);
    return true;
  }
  if (tour !== 'playing' && tour !== 'paused') return false;
  const pause = tour === 'playing';
  setTour(pause ? 'paused' : 'playing');
  demos.get(stages[current]).setPaused(pause);
  return true;
}

playAll.addEventListener('click', () => {
  if (!toggleTour()) startDemo(0, true, true);
});

// The timeline always shows the original timestamps. Play all estimates watch time.
function updateTourLength() {
  const total = [...demos.values()].reduce((sum, item) => sum + item.duration, 0);
  const seconds = Math.round(total / playbackRate);
  const length = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  playAll.querySelector('.tour-duration').textContent = '· ' + length;
  playAll.title = 'All three demos take about ' + length + ' at ' + playbackRate + '×';
}

export function registerDemo(stage, demo) {
  const index = stages.indexOf(stage);
  const next = stage.querySelector('.demo-next');
  const speed = stage.querySelector('.playback-speed select');
  speed.value = String(playbackRate);
  speed.addEventListener('change', () => {
    playbackRate = Number(speed.value);
    document.querySelectorAll('.playback-speed select').forEach(control => { control.value = speed.value; });
    updateTourLength();
  });
  demos.set(stage, demo);
  next?.addEventListener('click', () => startDemo(index + 1, tour === 'playing', true));
  if (demos.size === stages.length) {
    // Let the first player's reading and visibility checks start the tour.
    if (current === 0 && !reducedMotion.matches) setTour('ready');
    updateTourLength();
    playAll.hidden = false;
  }
  return {
    get rate() { return playbackRate; },
    leaveTour,
    toggleTour,
    update(position, playing) {
      if (current !== index) return;
      if (playing && tour === 'ready') setTour('playing');
      const ended = position !== null && position >= demo.duration;
      if (next) {
        // Use playback time so the cue follows pauses, seeks and speed changes.
        const upcoming = tour === 'playing' && playing && demo.duration - position <= 1.5 * playbackRate;
        const show = (upcoming || ended) && demos.has(stages[index + 1]);
        if (next.hidden === show) next.hidden = !show;
      }
      if (!ended || tour !== 'playing') return;
      if (index + 1 < stages.length) startDemo(index + 1, true, false);
      else setTour('finished');
    }
  };
}

const dialog = document.querySelector('.figure-preview');
if (dialog.showModal) {
  const preview = dialog.querySelector('img');
  for (const link of document.querySelectorAll('.figure-link')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.src = link.href;
      preview.alt = link.dataset.previewAlt || link.querySelector('img').alt;
      dialog.querySelector('a').href = link.href;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

const copy = document.getElementById('copy');
const citation = document.getElementById('bibtex');
const statusText = document.getElementById('copy-status');
copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent.trim() + '\n');
    statusText.textContent = 'Citation copied to clipboard.';
  } catch {
    citation.closest('pre').focus();
    window.getSelection().selectAllChildren(citation);
    statusText.textContent = 'Citation selected. Press Ctrl+C (or Command+C) to copy.';
  }
});
