import { registerDemo } from './project.js?v=continuous-demo';
import { createReflectionSession, dayPrompts, weekPrompts } from './reflection-replies.js?v=reflection-prompts';

// Initiation and Reflection share the same controls and timing conventions as Execution.
(() => {
  if (!Element.prototype.animate || !window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const between = (time, from, to) => clamp((time - from) / (to - from));
  const format = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

  function typeInto(field, text, progress) {
    const value = text.slice(0, Math.ceil(text.length * progress));
    if (value === field.value) return;
    field.value = value;
    field.classList.toggle('writing', !!value);
    field.scrollTop = field.scrollHeight;
  }

  function show(element, visible, animate) {
    if (element.hidden === !visible) return;
    element.hidden = !visible;
    if (visible && animate && !reduced.matches) {
      element.animate([
        { opacity: 0, transform: 'translateY(7px) scale(.985)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 240, easing: 'ease-out' });
    }
  }

  function setup(id, build) {
    const stage = document.getElementById(id);
    const find = selector => stage.querySelector(selector);
    const demo = find('.execution-demo');
    const player = find('.execution-player');
    const chapters = find('.execution-chapters');
    const steps = chapters ? [...chapters.children] : [];
    const duration = Number(demo.dataset.duration);
    const tryIt = find('.execution-try');
    const controls = document.querySelector('#stuck .execution-controls').cloneNode(true);
    const practice = document.querySelector('#stuck .practice-controls').cloneNode(true);
    practice.firstElementChild.textContent = id === 'start' ? 'Practice · No data saved' : 'Scripted replies · No data saved';
    practice.hidden = true;
    player.append(controls, practice);
    const play = find('.execution-toggle');
    const seek = find('input[type="range"]');
    const clock = find('.execution-time');
    seek.max = duration;

    let time = 0;
    let frame;
    let previous;
    let current;
    let manual = false;
    let paused = reduced.matches;
    let inView = false;
    let playing = false;
    let waitingForIntro = id === 'start' && !stage.hidden && !reduced.matches;
    let entryTimer;
    const playback = registerDemo(stage, {
      duration,
      start: paused => go(0, paused ? 'pause' : 'play'),
      setPaused(value) { paused = value; sync(); }
    });
    const taps = [];
    function tap(target, at) {
      const dot = document.createElement('i');
      dot.className = 'execution-touch';
      dot.setAttribute('aria-hidden', 'true');
      target.append(dot);
      const effect = dot.animate([
        { opacity: 0, transform: 'translate(12px, 12px)' },
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 1, transform: 'scale(.72)', offset: .7 },
        { opacity: 0, transform: 'scale(1.35)' }
      ], { duration: 900, fill: 'both', easing: 'ease-in-out' });
      effect.pause();
      taps.push({ at, effect });
    }

    function render(next, animate = false) {
      time = Math.min(duration, next);
      const step = steps.filter(s => time >= Number(s.dataset.start)).pop();
      if (step && step !== current) {
        current?.removeAttribute('aria-current');
        step.setAttribute('aria-current', 'step');
        current = step;
      }
      for (const { at, effect } of taps) {
        const ms = clamp((time - at + .63) / .9) * 900;
        if (effect.currentTime !== ms) effect.currentTime = ms;
      }
      scene.render(time, manual, animate);
      if (manual) return;
      seek.value = time;
      seek.style.setProperty('--played', time / duration * 100 + '%');
      const label = format(time) + ' / ' + format(duration);
      if (label !== clock.textContent) {
        clock.textContent = label;
        seek.setAttribute('aria-valuetext', Math.floor(time) + ' seconds of ' + duration);
      }
    }
    function tick(now) {
      render(time + (now - (previous ?? now)) * playback.rate / 1000, true);
      previous = now;
      if (time >= duration) return sync();
      playback.update(time, playing);
      frame = requestAnimationFrame(tick);
    }

    // On first arrival, let the reader finish the introduction or scroll past.
    // Explicit playback and later resumes use the normal visibility threshold.
    function stopWaiting() {
      if (!waitingForIntro) return;
      waitingForIntro = false;
      clearTimeout(entryTimer);
      window.removeEventListener('scroll', waitForReadingPosition);
      window.removeEventListener('resize', waitForReadingPosition);
    }
    function waitForReadingPosition() {
      clearTimeout(entryTimer);
      if (!inView || document.hidden || document.querySelector('.figure-preview[open]')) return;
      entryTimer = setTimeout(() => {
        const box = player.getBoundingClientRect();
        const visibleHeight = Math.min(box.bottom, innerHeight) - Math.max(0, box.top);
        const threshold = location.hash === '#design-title' ? .55 : .8;
        if (!box.height || visibleHeight < threshold * Math.min(box.height, innerHeight)) return;
        stopWaiting();
        sync();
      }, 350);
    }
    if (waitingForIntro) {
      window.addEventListener('scroll', waitForReadingPosition, { passive: true });
      window.addEventListener('resize', waitForReadingPosition);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = undefined;
      if (stage.hidden) stopWaiting();
      if (waitingForIntro) waitForReadingPosition();
      const visible = inView && !stage.hidden && !document.hidden && !document.querySelector('.figure-preview[open]');
      playing = visible && !waitingForIntro && !manual && !paused && time < duration;
      play.title = playing ? 'Pause demo' : 'Play demo';
      play.setAttribute('aria-label', play.title);
      play.firstElementChild.className = playing ? 'fa fa-pause' : 'fa fa-play';
      if (playing) frame = requestAnimationFrame(tick);
      scene.onVisibility?.(visible && manual);
      playback.update(manual ? null : time, playing);
    }
    function reveal() {
      const box = player.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) player.scrollIntoView({ block: 'nearest' });
    }
    function go(next, mode = 'pause') {
      stopWaiting();
      playback.leaveTour();
      if (manual && mode !== 'practice') scene.reset?.();
      manual = mode === 'practice';
      paused = mode !== 'play';
      controls.hidden = tryIt.parentElement.hidden = manual;
      practice.hidden = !manual;
      render(next);
      sync();
    }
    const scene = build({
      find, tap, go, reveal, pause() {
        playback.leaveTour();
        if (playing) go(time);
      },
      get manual() { return manual; }, get time() { return time; }
    });
    for (const step of steps) {
      step.addEventListener('click', () => {
        go(Number(step.dataset.frame));
        reveal();
      });
    }
    play.addEventListener('click', () => {
      if (!playing) reveal();
      if (playback.toggleTour()) return;
      go(time >= duration ? 0 : time, playing ? 'pause' : 'play');
    });
    find('.execution-replay').addEventListener('click', () => { reveal(); go(0, 'play'); });
    seek.addEventListener('input', () => go(seek.valueAsNumber));
    tryIt.addEventListener('click', scene.tryIt);
    practice.querySelector('button').addEventListener('click', () => {
      go(0, reduced.matches ? 'pause' : 'play');
      play.focus({ preventScroll: true });
    });
    const still = scene.still ?? Number(steps[2].dataset.frame);
    reduced.addEventListener('change', () => { if (reduced.matches && !manual) go(still); });
    document.addEventListener('visibilitychange', sync);
    const visibility = new MutationObserver(sync);
    visibility.observe(stage, { attributes: true, attributeFilter: ['hidden'] });
    visibility.observe(document.querySelector('.figure-preview'), { attributes: true, attributeFilter: ['open'] });
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      const height = entry.boundingClientRect.height;
      inView = entry.isIntersecting && entry.intersectionRect.height >= Math.min(height, innerHeight) * .55;
      sync();
    }, { threshold: [0, .25, .4, .55, .75, .8, 1] });

    render(reduced.matches ? still : 0);
    find('.first-step, .review-original').hidden = true;
    demo.hidden = false;
    if (chapters) chapters.hidden = false;
    observer.observe(player);
  }

  function initiation(ui) {
    const { find, go } = ui;
    const hub = find('.task-hub');
    const tasks = [...find('.hub-list').children];
    const prompt = find('.start-prompt');
    const input = find('#first-action');
    const confirm = find('.start-confirm');
    const options = [...find('.start-options').children];
    const desktop = find('.start-desktop');
    const step = find('.started-step');
    const example = step.lastElementChild.textContent;
    const firstOptions = options.map(button => [button.querySelector('span').textContent, button.lastElementChild.textContent]);
    const otherOptions = [
      ['Open WeRead', 'Find the book you were reading.'],
      ['Return to the last page you read', 'Use your most recent bookmark.']
    ];
    const pause = find('.task-pause');
    const timer = find('.task-time');
    let selected = 0;
    let seconds = 0;
    let stopped = false;
    let interval;
    ui.tap(tasks[0].lastElementChild, 2.4);
    ui.tap(confirm, 10.4);

    function setTask(index) {
      selected = index;
      const name = tasks[index].firstElementChild.textContent;
      find('.start-prompt .task-title strong').textContent = find('.task-name').textContent = name;
      (index ? otherOptions : firstOptions).forEach(([label, hint], i) => {
        options[i].querySelector('span').textContent = label;
        options[i].lastElementChild.textContent = hint;
      });
      find('.reading-page').hidden = !!index;
    }
    function choose(index) {
      setTask(index);
      input.value = '';
      input.classList.remove('writing');
      confirm.disabled = true;
      go(5, 'practice');
      ui.reveal();
      input.focus({ preventScroll: true });
    }
    function clock() {
      timer.textContent = format(seconds).padStart(5, '0');
    }
    function setPaused(value) {
      stopped = value;
      pause.firstElementChild.className = value ? 'fa fa-play' : 'fa fa-pause';
      pause.lastElementChild.textContent = value ? 'Resume' : 'Pause';
      pause.setAttribute('aria-label', pause.lastElementChild.textContent);
    }
    function start(action) {
      step.hidden = !action;
      step.lastElementChild.textContent = action;
      seconds = 0;
      setPaused(false);
      go(11, 'practice');
      ui.reveal();
      clock();
      (action ? step : pause).focus({ preventScroll: true });
    }
    function backToList() {
      go(1, 'practice');
      (tasks.find(button => !button.disabled) || find('.hub-reflect')).focus({ preventScroll: true });
    }
    function markDone() {
      tasks[selected].disabled = true;
      tasks[selected].lastElementChild.className = 'fa fa-check';
      const count = tasks.filter(button => !button.disabled).length;
      find('.hub-count').textContent = count;
      find('.hub-footer').firstChild.textContent = count + (count === 1 ? ' task' : ' tasks') + ' left today ';
      backToList();
    }
    tasks.forEach((button, index) => button.addEventListener('click', () => choose(index)));
    input.addEventListener('focus', () => { if (!ui.manual) choose(0); });
    input.addEventListener('input', () => { confirm.disabled = !input.value.trim(); });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        confirm.click();
      }
    });
    prompt.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing) backToList();
    });
    confirm.addEventListener('click', () => { if (input.value.trim()) start(input.value.trim()); });
    options.forEach(button => button.addEventListener('click', () => start(button.querySelector('span').textContent)));
    find('.start-skip').addEventListener('click', () => start(''));
    find('.task-close').addEventListener('click', backToList);
    find('.start-cancel').addEventListener('click', backToList);
    pause.addEventListener('click', () => {
      setPaused(!stopped);
      if (!ui.manual) go(ui.time, 'practice');
    });
    step.addEventListener('click', () => {
      if (!ui.manual) go(ui.time, 'practice');
      step.hidden = true;
      pause.focus({ preventScroll: true });
    });
    find('.task-complete').addEventListener('click', markDone);
    find('.task-stuck').addEventListener('click', () => document.getElementById('tab-stuck').click());
    find('.hub-reflect').addEventListener('click', () => document.getElementById('tab-reflect').click());

    return {
      tryIt: () => choose(0),
      render(time, manual, animate) {
        show(hub, time < 2.5, animate);
        show(prompt, time >= 2.5 && time < 10.5, animate);
        show(desktop, time >= 10.5, animate);
        tasks[0].classList.toggle('indicated', !manual && time >= .8 && time < 2.5);
        options[1].classList.toggle('indicated', !manual && time >= 3.6 && time < 6);
        if (manual) return;
        typeInto(input, example, between(time, 6, 9.1));
        confirm.disabled = !input.value;
        seconds = Math.floor(Math.max(0, time - 10.5));
        clock();
      },
      onVisibility(active) {
        clearInterval(interval);
        if (active && !desktop.hidden) {
          interval = setInterval(() => {
            if (!stopped) { seconds++; clock(); }
          }, 1000);
        }
      },
      reset() {
        setTask(0);
        setPaused(false);
        tasks.forEach(button => {
          button.disabled = false;
          button.lastElementChild.className = 'fa fa-play';
        });
        find('.hub-count').textContent = '2';
        find('.hub-footer').firstChild.textContent = '2 tasks left today ';
        step.lastElementChild.textContent = example;
        step.hidden = false;
      }
    };
  }

  // Move the live player so the open chart, conversation and timeline all
  // survive enlargement. The figure keeps its place in the page underneath.
  function enableReviewZoom(find) {
    const modal = document.createElement('dialog');
    if (!modal.showModal) return;
    modal.className = 'review-zoom';
    modal.setAttribute('aria-label', 'Expanded activity review');
    const player = find('.execution-player');
    const expand = find('.review-expand');
    expand.hidden = false;
    player.after(modal);
    function updateButton(expanded) {
      expand.title = expanded ? 'Exit expanded view' : 'Expand review';
      expand.setAttribute('aria-label', expand.title);
      expand.firstElementChild.className = expanded ? 'fa fa-compress' : 'fa fa-expand';
      expand.focus({ preventScroll: true });
    }
    expand.addEventListener('click', () => {
      if (modal.open) return modal.close();
      modal.append(player);
      modal.showModal();
      updateButton(true);
    });
    modal.addEventListener('click', event => {
      if (event.target === modal) modal.close();
    });
    modal.addEventListener('close', () => {
      modal.before(player);
      updateButton(false);
    });
    new MutationObserver(() => {
      if (modal.open && modal.closest('.stage').hidden) modal.close();
    }).observe(modal.closest('.stage'), { attributes: true, attributeFilter: ['hidden'] });
  }

  function reflection(ui) {
    const { find, go } = ui;
    enableReviewZoom(find);
    find('.chart-instructions').hidden = false;
    const dashboard = find('.review-dashboard');
    const periods = [...find('.review-range [role="group"]').children];
    const chat = find('.task-chat');
    const practice = find('.practice-chat');
    const input = find('.task-draft');
    const send = find('.task-send');
    const end = find('.end-review');
    const suggestions = find('.explore-prompts');
    const prompts = [...suggestions.querySelectorAll('button')];
    const mood = find('.mood-toggle');
    const highlightDuration = 3500;
    const chartNames = {
      'day-completion': 'Completion rate', 'day-overview': 'Mood that day', 'day-duration': 'Task time',
      'day-activity': 'Computer activity', 'day-apps': 'App usage',
      'week-overview': 'Completion & mood', 'week-averages': 'Daily averages',
      'week-activity': 'Weekly activity'
    };
    // Timings belong to the scripted examples only. Practice follows the visitor.
    const still = 8;
    const firstReply = { type: 13.4, at: 17.4 };
    const secondReply = { type: 30, at: 33.4 };
    const day = {
      date: 'May 28 Thu',
      // Adapted from the exchange in Figure 3a.
      turns: [
        {
          at: 0, chart: 'day-duration', prompts: dayPrompts[0],
          text: 'Good afternoon! 😊 You spent **nearly 49 minutes** reading the CHI paper.',
          ask: 'When you think back to that reading, what comes to mind first?'
        },
        { ...firstReply, text: 'The paper felt harder to start than it actually was once I got into it.' },
        {
          at: 19, chart: 'day-activity', prompts: dayPrompts[1],
          text: 'Getting started felt harder than the reading itself. Later, you noted that you were **jumping between sections**.',
          ask: 'What helped you get back on track?'
        },
        { ...secondReply, text: 'I think focusing on just the next section helped.' },
        {
          at: 35, prompts: dayPrompts[2],
          text: 'You had a whole paper in front of you, and you gave yourself just **one section** to think about.',
          ask: 'How might you try that again next time?'
        }
      ]
    };
    const week = {
      date: 'May 22–28',
      // Figure 3b supplies the weekly charts. The dialogue is illustrative.
      turns: [
        {
          at: 0, chart: 'week-averages', prompts: weekPrompts[0],
          text: 'Good afternoon! 😊 You spent about **86 minutes a day** on tasks this week.',
          ask: 'When you think about the days behind that average, which one stands out?'
        },
        { ...firstReply, text: 'Saturday surprised me. I felt just okay, but I finished everything I’d planned.' },
        {
          at: 19, chart: 'week-activity', prompts: weekPrompts[1],
          text: 'You felt “just okay” on Saturday but finished everything. Take a look at **Saturday afternoon**.',
          ask: 'How did you get started that day?'
        },
        { ...secondReply, text: 'I sat down with a friend and we picked a question we both wanted the paper to answer.' },
        {
          at: 35, prompts: weekPrompts[2],
          text: 'You and your friend started with **one question you both cared about**. The chart alone couldn’t tell me that.',
          ask: 'What would you like to try again next week?'
        }
      ]
    };
    let example = day;
    let turns = [];
    const sessions = new Map();
    let session;
    let target = null;
    let fadeTimer;
    let autoChart;
    let lastCue;
    let filled = false;
    let pinned;
    const heat = ['#f2f4f6', '#cdf8e5', '#6fe1b9', '#13b889', '#077c5d'];
    for (const level of [1,0,0,0,0,0,0,0,0,0,3,4,2,2,2,3,4,4,3,2,0,2,1,0]) {
      const cell = document.createElement('i');
      cell.style.background = heat[level];
      find('.activity-hours').append(cell);
    }
    ui.tap(send, firstReply.at - .04);
    ui.tap(send, secondReply.at - .04);

    function appendObservation(node, { text, chart }) {
      for (const [i, part] of text.split('**').entries()) {
        if (i % 2 === 0) node.append(part);
        else {
          const emphasis = document.createElement('strong');
          emphasis.textContent = part;
          node.append(emphasis);
        }
      }
      if (chart) {
        const ref = document.createElement('button');
        ref.type = 'button';
        ref.className = 'reference-link';
        ref.setAttribute('aria-controls', chart);
        ref.setAttribute('aria-pressed', 'false');
        ref.title = 'Highlight ' + chartNames[chart];
        const icon = document.createElement('i');
        icon.className = 'fa fa-bar-chart';
        icon.setAttribute('aria-hidden', 'true');
        ref.append(icon, chartNames[chart]);
        node.append(' ', ref);
      }
    }

    function bubble(turn) {
      const { text, type, ask } = turn;
      const node = document.createElement('div');
      node.className = type ? 'student-turn' : 'ai-turn';
      if (type) {
        node.textContent = text;
        return node;
      }
      appendObservation(node, turn);
      if (ask) {
        const question = document.createElement('span');
        question.className = 'review-question';
        question.textContent = ask;
        node.append(question);
      }
      return node;
    }

    function frameChart() {
      if (!target || !dashboard.clientHeight) return;
      const box = target.getBoundingClientRect();
      const panel = dashboard.getBoundingClientRect();
      if (box.top < panel.top || box.bottom > panel.bottom) {
        const margin = Math.max(0, (panel.height - box.height) / 2);
        dashboard.scrollTop += box.top - panel.top - margin;
      }
    }
    function spotlight(id, temporary = false, source = null) {
      clearTimeout(fadeTimer);
      target?.classList.remove('in-focus');
      target = id ? find('#' + id) : null;
      target?.classList.add('in-focus');
      const log = ui.manual ? practice : chat;
      const active = source || (id && [...log.querySelectorAll('.ai-turn:not([hidden]) .reference-link')]
        .reverse().find(link => link.getAttribute('aria-controls') === id));
      for (const link of find('.review-dialogue').querySelectorAll('.reference-link')) {
        link.setAttribute('aria-pressed', String(link === active));
      }
      frameChart();
      if (temporary) fadeTimer = setTimeout(() => spotlight(null), highlightDuration);
    }
    find('.review-dialogue').addEventListener('click', event => {
      const link = event.target.closest('.reference-link');
      if (!link) return;
      ui.pause();
      hideNote();
      spotlight(link.getAttribute('aria-controls'), true, link);
    });
    function hideNote() {
      find('.review-dashboard').querySelectorAll('.trace-point').forEach(point => {
        point.setAttribute('aria-expanded', 'false');
        find('#' + point.getAttribute('aria-controls')).hidden = true;
      });
      pinned = null;
    }
    function showNote(point) {
      ui.pause();
      hideNote();
      spotlight(point.closest('.review-section').id);
      point.setAttribute('aria-expanded', 'true');
      find('#' + point.getAttribute('aria-controls')).hidden = false;
    }
    for (const point of dashboard.querySelectorAll('.trace-point')) {
      point.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') showNote(point);
      });
      point.addEventListener('pointerleave', () => {
        if (!pinned) { hideNote(); spotlight(null); }
      });
      point.addEventListener('click', () => {
        if (pinned === point) { hideNote(); spotlight(null); }
        else { showNote(point); pinned = point; }
      });
      point.addEventListener('blur', () => { hideNote(); spotlight(null); });
    }
    dashboard.addEventListener('keydown', event => {
      if (event.key === 'Escape') { hideNote(); spotlight(null); }
    });
    mood.addEventListener('click', () => {
      ui.pause();
      const hidden = find('.week-plot').parentElement.classList.toggle('no-mood');
      mood.setAttribute('aria-pressed', String(!hidden));
      mood.textContent = hidden ? 'Show mood trend' : 'Hide mood trend';
    });

    function selectPeriod(selected) {
      example = selected;
      const daily = selected === day;
      find('.review-day').hidden = !daily;
      find('.review-week').hidden = daily;
      find('.review-date').textContent = example.date;
      find('.review-source').textContent = daily ? 'Day example · Fig. 3a' : 'Week example · Fig. 3b';
      periods.forEach((button, i) => button.setAttribute('aria-pressed', String((i === 0) === daily)));
      turns = example.turns.map(turn => ({ ...turn, node: bubble(turn) }));
      chat.replaceChildren(...turns.map(turn => turn.node));
      hideNote();
      spotlight(null);
      autoChart = lastCue = undefined;
      dashboard.scrollTop = chat.scrollTop = 0;
    }
    periods.forEach((button, i) => button.addEventListener('click', () => {
      const selected = i === 0 ? day : week;
      if (selected === example) return;
      if (ui.manual) session.draft = input.value;
      selectPeriod(selected);
      if (ui.manual) begin();
      else go(reduced.matches ? still : 0, reduced.matches ? 'pause' : 'play');
    }));
    selectPeriod(day);

    function follow(log, smooth = false) {
      if (!log.clientHeight) return;
      const visible = [...log.children].filter(node => !node.hidden);
      if (!visible.length) return;
      for (const node of visible) node.style.marginBottom = '';
      const last = visible[visible.length - 1];
      const bottom = last.offsetTop + last.offsetHeight;
      // Keep a reply with its questions. Never scroll past the reply just to fit the chips.
      const first = visible.find(node => node !== suggestions && bottom - node.offsetTop <= log.clientHeight);
      if (first && first !== visible[0]) {
        last.style.marginBottom = (log.clientHeight - bottom + first.offsetTop) + 'px';
      }
      const top = !first && last === suggestions ? last.previousElementSibling.offsetTop : log.scrollHeight;
      log.scrollTo({ top, behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
    }
    if (window.ResizeObserver) {
      const resize = new ResizeObserver(() => {
        frameChart();
        follow(ui.manual ? practice : chat);
      });
      resize.observe(dashboard);
      resize.observe(chat);
      resize.observe(practice);
    }
    for (const event of ['wheel', 'touchstart', 'keydown']) {
      chat.addEventListener(event, ui.pause, { passive: true });
    }
    for (const event of ['wheel', 'touchmove']) {
      dashboard.addEventListener(event, () => {
        ui.pause();
        hideNote();
        spotlight(null);
      }, { passive: true });
    }

    function renderSample(time, animate) {
      let changed = false;
      const speed = reduced.matches || !animate ? 1 : between(time, 0, 1);
      if (speed !== 1 || !filled) {
        dashboard.style.setProperty('--remaining', 100 * (1 - speed));
        dashboard.style.setProperty('--bar', .15 + .85 * speed);
        filled = speed === 1;
      }
      for (const turn of turns) {
        if (turn.node.hidden !== (time < turn.at)) {
          changed = true;
          show(turn.node, time >= turn.at, animate);
        }
      }
      const typing = turns.find(turn => time >= turn.type && time < turn.at);
      typeInto(input, typing?.text || '', typing ? between(time, typing.type, typing.at - .4) : 0);
      send.classList.toggle('ready', !!typing);
      const latest = turns.findLast(turn => time >= turn.at);
      if (changed || !animate) {
        showPrompts(latest.node, latest.prompts, animate);
        follow(chat, animate);
      }

      // As in MetaPlan, a chart reference lights up the data pane after the
      // assistant speaks. A reader can reactivate any reference in the thread.
      const elapsed = time - latest.at;
      const cue = latest.chart && elapsed >= .3 && elapsed < (latest.at === 0 ? 10 : 7) ? latest : null;
      const showMarker = cue?.chart === 'day-activity' && time >= cue.at + 1.2;
      if (autoChart !== cue?.chart || !animate) {
        autoChart = cue?.chart;
        spotlight(autoChart);
      }
      if (lastCue !== showMarker || !animate) {
        lastCue = showMarker;
        hideNote();
        if (showMarker) {
          find('.review-day .trace-point').setAttribute('aria-expanded', 'true');
          find('#reading-trace').hidden = false;
        }
      }
    }

    function newSession(resume = false) {
      // Try it yourself begins at the invitation. Clicking the composer lets
      // a visitor continue the exchange they were reading, even at its end.
      const messages = example.turns.filter(turn => turn.at <= (resume ? ui.time : still));
      const student = messages.filter(turn => turn.type).at(-1);
      return {
        router: createReflectionSession(example === week, student?.text, messages.at(-1).prompts),
        messages, draft: '', ended: false
      };
    }

    // Move one set of controls with the active reply, including on reverse seeks.
    function showPrompts(node, choices, animate) {
      suggestions.hidden = !choices;
      if (!choices) return;
      prompts.forEach((button, i) => { button.textContent = choices[i]; });
      if (node.nextElementSibling !== suggestions) {
        node.after(suggestions);
        if (animate && !reduced.matches) suggestions.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      }
    }

    function updateComposer(ended) {
      end.querySelector('span').textContent = ended ? 'New reflection' : 'End reflection';
      end.firstElementChild.className = ended ? 'fa fa-repeat' : 'fa fa-check';
      input.disabled = ended;
      input.placeholder = ended ? 'Reflection ended' : 'Share what you’re thinking…';
      send.disabled = ended || !ui.manual || !input.value.trim();
    }

    function updatePractice() {
      const { ended, messages } = session;
      showPrompts(practice.lastElementChild, !ended && messages.at(-1).prompts, true);
      updateComposer(ended);
    }

    function begin(resume = false) {
      hideNote();
      session = sessions.get(example) || newSession(resume);
      sessions.set(example, session);
      practice.replaceChildren(...session.messages.map(bubble));
      input.value = session.draft;
      input.classList.remove('writing');
      send.classList.remove('ready');
      go(ui.time, 'practice');
      updatePractice();
      const chart = !session.ended && session.messages.at(-1)?.chart;
      spotlight(chart, !!chart);
      follow(practice);
      if (!session.ended) input.focus({ preventScroll: true });
    }

    function exchange(text) {
      if (session.ended) return;
      const next = session.router.respond(text);
      const added = [{ text, type: true }, next];
      session.messages.push(...added);
      practice.append(...added.map(bubble));
      input.value = session.draft = '';
      session.ended = !!next.ended;
      hideNote();
      spotlight(next.chart, !!next.chart);
      updatePractice();
      follow(practice, true);
      (session.ended ? end : input).focus({ preventScroll: true });
    }

    input.addEventListener('focus', () => { if (!ui.manual) begin(true); });
    input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        send.click();
      }
    });
    send.addEventListener('click', () => {
      const text = input.value.trim();
      if (ui.manual && text && !input.disabled) exchange(text);
    });
    for (const button of prompts) {
      button.addEventListener('click', () => {
        const question = button.textContent;
        if (!ui.manual) begin(true);
        exchange(question);
      });
    }
    end.addEventListener('click', () => {
      if (ui.manual && session.ended) {
        sessions.delete(example);
        begin();
        return;
      }
      if (!ui.manual) begin(true);
      session.ended = true;
      input.value = session.draft = '';
      hideNote();
      spotlight(null);
      updatePractice();
      follow(practice);
      end.focus({ preventScroll: true });
    });

    return {
      still,
      tryIt: () => { ui.reveal(); begin(); },
      render(time, manual, animate) {
        chat.hidden = manual;
        practice.hidden = !manual;
        input.readOnly = !manual;
        if (!manual) renderSample(time, animate);
        else {
          dashboard.style.removeProperty('--bar');
          dashboard.style.removeProperty('--remaining');
        }
      },
      reset() {
        sessions.clear();
        practice.replaceChildren();
        input.value = '';
        updateComposer(false);
        hideNote();
        spotlight(null);
      }
    };
  }

  setup('start', initiation);
  setup('reflect', reflection);

  // A fragment can point at a hidden tab. Wait for project.js to reveal it first.
  function revealLinkedPanel() {
    if (!['#start', '#stuck', '#reflect'].includes(location.hash)) return;
    const panel = document.getElementById(location.hash.slice(1));
    if (!panel.hidden) panel.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  window.addEventListener('hashchange', revealLinkedPanel);
  window.addEventListener('load', revealLinkedPanel, { once: true });
})();
