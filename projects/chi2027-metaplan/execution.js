import { registerDemo } from './project.js?v=continuous-demo';

// Leave the original figures in place if the walkthrough isn't supported.
(() => {
  if (!Element.prototype.animate || !window.IntersectionObserver || !('inert' in HTMLElement.prototype)) return;

  const stage = document.getElementById('stuck');
  const find = selector => stage.querySelector(selector);
  const demo = find('.execution-demo');
  const player = find('.execution-player');
  const chapters = find('.execution-chapters');
  const steps = [...chapters.children];
  const timeline = [...steps].reverse();
  const play = find('.execution-toggle');
  const seek = find('input[type="range"]');
  const clock = find('.execution-time');
  const duration = Number(seek.max);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const timers = stage.querySelectorAll('.task-time');
  const widget = find('.task-widget');
  const prompt = find('.obstacle-window');
  const conversation = find('.conversation-window');
  const difficulty = find('.obstacle-field');
  const talk = find('.task-talk');
  const chat = find('.task-chat');
  const practiceChat = find('.practice-chat');
  const draft = find('.task-draft');
  const send = find('.task-send');
  const tryIt = find('.execution-try');
  const blocker = chat.querySelector('.conversation-reason span').textContent;
  const turns = [...chat.querySelectorAll('[data-at]')].map(node => ({
    node, at: Number(node.dataset.at), type: Number(node.dataset.type), text: node.lastChild.textContent
  }));
  const returnAt = Number(steps[3].dataset.start);
  const studentTurns = turns.filter(turn => turn.type);
  const placeholder = draft.placeholder;
  const continueTask = find('.task-continue');

  // Time in seconds. One clock drives the entire scene, including reverse seeks.
  const tracks = [];
  function track(target, ...stops) {
    const element = typeof target === 'string' ? find(target) : target;
    const start = stops[0][0];
    const end = stops[stops.length - 1][0];
    const frames = stops.map(([time, style]) => ({
      ...style, offset: (time - start) / (end - start), easing: 'ease-in-out'
    }));
    const animation = element.animate(frames, { duration: (end - start) * 1000, fill: 'both' });
    animation.pause();
    tracks.push({ animation, start, end });
  }

  function tap(button, time) {
    const touch = document.createElement('i');
    touch.className = 'execution-touch';
    button.append(touch);
    track(touch,
      [time - .65, { opacity: 0, transform: 'translate(12px, 12px)' }],
      [time - .2, { opacity: 1, transform: 'scale(1)' }],
      [time, { opacity: 1, transform: 'scale(.72)' }],
      [time + .28, { opacity: 0, transform: 'scale(1.4)' }]);
  }

  const off = { opacity: 0 };
  const on = { opacity: 1 };
  const closed = { opacity: 0, transform: 'translateY(-8px) scale(.96)' };
  const open = { opacity: 1, transform: 'none' };
  tap(find('.task-stuck'), 2.25);
  track('.task-shade', [2.25, off], [2.55, on], [returnAt - .15, on], [returnAt + .2, off]);
  track(prompt, [2.3, closed], [2.62, open], [6.84, open], [7.06, closed]);
  tap(talk, 6.8);
  track(conversation, [6.94, closed], [7.2, open], [returnAt - .15, open], [returnAt + .12, closed]);
  for (const { node, at, type } of turns) {
    track(node, [at, { opacity: 0, transform: 'translateY(7px)' }], [at + .25, open]);
    if (type) tap(send, at - .04);
  }
  tap(continueTask, returnAt - .25);

  let position = 0;
  let chapter;
  let paused = reduced.matches;
  let playing = false;
  let inView = false;
  let frame;
  let lastTick;
  let practice = false;
  const playback = registerDemo(stage, {
    duration,
    start(paused) { setPractice(false); showFrame(0, !paused); },
    setPaused(value) { paused = value; sync(); }
  });
  const pad = n => String(n).padStart(2, '0');
  const format = seconds => '0:' + pad(Math.floor(seconds));

  // Keep complete bubbles in view. Older turns remain available by scrolling up.
  function followChat(log, smooth = false) {
    if (!log.clientHeight) return;
    const messages = [...log.children].filter(node => !node.hidden);
    if (!messages.length) return;
    for (const node of messages) node.style.marginBottom = '';
    const last = messages[messages.length - 1];
    const bottom = last.offsetTop + last.offsetHeight;
    const first = messages.find(node => bottom - node.offsetTop <= log.clientHeight);
    if (first && first !== messages[0]) {
      last.style.marginBottom = (log.clientHeight - bottom + first.offsetTop) + 'px';
    }
    log.scrollTo({ top: log.scrollHeight, behavior: smooth && !reduced.matches ? 'smooth' : 'instant' });
  }

  function typeInto(field, text, start, end) {
    const fraction = Math.max(0, Math.min(1, (position - start) / (end - start)));
    const value = text.slice(0, Math.ceil(text.length * fraction));
    if (field.value !== value) {
      field.value = value;
      field.scrollTop = field.scrollHeight;
    }
    field.classList.toggle('writing', !!value);
  }

  function renderExample() {
    typeInto(difficulty, blocker, 2.9, 5.65);
    talk.disabled = !difficulty.value;
    let changed = false;
    for (const { node, at } of turns) {
      if (node.hidden !== (position < at)) {
        node.hidden = position < at;
        changed = true;
      }
    }
    if (changed) followChat(chat, playing && !paused);
    const finished = position >= studentTurns[studentTurns.length - 1].at;
    if (draft.disabled !== finished) {
      draft.disabled = finished;
      draft.placeholder = finished ? '' : placeholder;
    }
    const typing = studentTurns.find(turn => turn.type <= position && position < turn.at);
    if (typing) typeInto(draft, typing.text, typing.type, typing.at - .35);
    else if (draft.value) {
      draft.value = '';
      draft.classList.remove('writing');
    }
    send.classList.toggle('ready', !!draft.value);
  }

  function render(time) {
    position = Math.min(time, duration);
    for (const { animation, start, end } of tracks) {
      const ms = (Math.max(start, Math.min(end, position)) - start) * 1000;
      if (animation.currentTime !== ms) animation.currentTime = ms;
    }
    const next = timeline.find(step => position >= Number(step.dataset.start));
    if (chapter !== next) {
      chapter?.removeAttribute('aria-current');
      next.setAttribute('aria-current', 'step');
      chapter = next;
      prompt.inert = chapter !== steps[1];
      conversation.inert = chapter !== steps[2];
      widget.inert = !prompt.inert || !conversation.inert;
    }
    if (!practice) renderExample();
    const seconds = 7 * 60 + 37 + Math.floor(position);
    const elapsed = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
    for (const timer of timers) {
      if (timer.textContent !== elapsed) timer.textContent = elapsed;
    }
    seek.value = position;
    seek.style.setProperty('--played', (position / duration * 100) + '%');
    const label = format(position) + ' / ' + format(duration);
    if (clock.textContent !== label) {
      clock.textContent = label;
      seek.setAttribute('aria-valuetext', Math.floor(position) + ' seconds of ' + duration);
    }
  }

  function tick(now) {
    render(position + (now - (lastTick ?? now)) * playback.rate / 1000);
    lastTick = now;
    if (position >= duration) return sync();
    playback.update(position, playing);
    frame = requestAnimationFrame(tick);
  }

  function isVisible(box) {
    const height = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
    return box.height > 0 && height >= Math.min(box.height, innerHeight) * .55;
  }
  // Pausing for a tab, an off-screen player or a figure never clears manual pause.
  function sync() {
    cancelAnimationFrame(frame);
    lastTick = undefined;
    playing = !practice && !paused && inView && position < duration &&
      !stage.hidden && !document.hidden && !document.querySelector('.figure-preview[open]');
    play.setAttribute('aria-label', playing ? 'Pause demo' : 'Play demo');
    play.title = play.getAttribute('aria-label');
    play.firstElementChild.className = playing ? 'fa fa-pause' : 'fa fa-play';
    if (playing) frame = requestAnimationFrame(tick);
    playback.update(practice ? null : position, playing);
  }

  // On a phone the chapter list sits below the player. Keep the chosen frame visible.
  function revealPlayer() {
    const box = player.getBoundingClientRect();
    inView = isVisible(box);
    if (box.top < 0 || box.bottom > innerHeight) player.scrollIntoView({ block: 'nearest' });
  }
  function showFrame(time, autoplay = false) {
    playback.leaveTour();
    paused = !autoplay;
    render(time);
    sync();
  }
  function restart() {
    revealPlayer();
    showFrame(0, true);
  }
  play.addEventListener('click', () => {
    if (playback.toggleTour()) return;
    if (position >= duration) return restart();
    paused = playing;
    if (!paused) revealPlayer();
    sync();
  });
  find('.execution-replay').addEventListener('click', restart);
  seek.addEventListener('input', () => showFrame(seek.valueAsNumber));
  for (const step of steps) {
    step.addEventListener('click', () => {
      setPractice(false);
      showFrame(Number(step.dataset.frame));
      revealPlayer();
      if (step === steps[2]) followChat(chat);
    });
  }
  for (const event of ['wheel', 'touchstart', 'keydown']) {
    chat.addEventListener(event, () => {
      if (playing) showFrame(position);
    }, { passive: true });
  }

  // Practice uses only local, scripted prompts. Never put typed text into HTML or storage.
  let replies = 0;
  let startedWithScore = false;

  function setPractice(active) {
    if (active === practice) return;
    practice = active;
    find('.execution-controls').hidden = chat.hidden = practice;
    find('.practice-controls').hidden = practiceChat.hidden = !practice;
    tryIt.parentElement.hidden = practice;
    practiceChat.replaceChildren();
    difficulty.value = draft.value = '';
    draft.placeholder = practice ? 'Write your reply…' : placeholder;
    draft.disabled = false;
    draft.readOnly = !practice;
    send.disabled = talk.disabled = true;
    send.classList.remove('ready');
    difficulty.classList.remove('writing');
    draft.classList.remove('writing');
    replies = 0;
    startedWithScore = false;
  }

  function describe(text = '') {
    setPractice(true);
    showFrame(Number(steps[1].dataset.frame));
    difficulty.value = text;
    talk.disabled = !text;
    revealPlayer();
    difficulty.focus({ preventScroll: true });
  }
  tryIt.addEventListener('click', () => describe());
  find('.task-stuck').addEventListener('click', () => describe());
  difficulty.addEventListener('focus', () => {
    if (!practice) describe();
  });
  difficulty.addEventListener('input', () => { talk.disabled = !difficulty.value.trim(); });
  for (const option of stage.querySelectorAll('.obstacle-options button')) {
    option.addEventListener('click', () => describe(option.textContent));
  }

  function addTurn(role, text) {
    const bubble = document.createElement('div');
    const label = document.createElement(role === 'Blocker' ? 'b' : 'small');
    label.textContent = role;
    bubble.className = { Blocker: 'conversation-reason', MetaPlan: 'ai-turn', Student: 'student-turn' }[role];
    bubble.append(label, role === 'Blocker' ? ' ' + text : text);
    practiceChat.append(bubble);
  }

  // Draw out a goal, offer one route, then connect an earlier success to another route.
  function promptFor(text) {
    const measurement = /measur|scale|questionnaire|survey|量表|问卷|测量/i;
    const finding = /result|finding|effect|evidence|found|结果|发现|证据/i;
    if (replies === 0) {
      if (measurement.test(text)) return 'What would help you understand the measure better, seeing what students did or how their answers were scored?';
      if (finding.test(text)) return 'What would convince you that a finding is worth including in your summary?';
      if (/[?？]|need to explain|trying to understand|想弄懂|想解释/i.test(text)) return 'Think of the last passage that made sense to you. Where did you lose the thread?';
      if (/slide|presentation|presenting|ppt|汇报|演讲|幻灯/i.test(text)) return 'What question does your slide need to answer?';
      if (/distract|focus|attention|分心|专注/i.test(text)) return 'Just before your attention drifted, what were you trying to find in the paper?';
      return 'What would you like to be able to explain after reading this paper?';
    }
    if (replies === 1) {
      if (/scor|计分|分数|评分/i.test(text) && measurement.test(difficulty.value)) {
        startedWithScore = true;
        return 'You could trace one score in Findings back to the questionnaire in the Method section. How does that fit your goal?';
      }
      if (measurement.test(text) || /method|how did|方法/i.test(text)) return 'You could skim the Method section for what students were asked to do. Would that help with your question?';
      if (finding.test(text) || finding.test(difficulty.value)) return 'You could read the first paragraph of Findings for one change the authors observed. How well does that fit your goal?';
      if (measurement.test(difficulty.value)) return 'You could look for the pre-study questionnaire in the Method section. What becomes clearer when you see what students filled out?';
      return 'You could read the last paragraph of the introduction for the authors’ main question. Would that give you a starting point?';
    }
    if (replies === 2) {
      return /lost|tried|confus|hard|stuck|too many|mixing up|没懂|试过|困惑/i.test(text)
        ? 'Think of a paper that was easier to follow. What did you do then that helped it make sense?'
        : 'When you read a similar paper, what helped you tell whether you’d understood it?';
    }
    if (/note|summar|explain|word|笔记|总结|复述/i.test(text)) return 'Try explaining one finding in your own words, then check it against the paper.';
    if (/example|case|例子|案例/i.test(text)) return 'You could start with a concrete example from the paper and connect it to one claim.';
    if (/figure|chart|table|graph|图|表格/i.test(text)) return 'You could start with a figure and find the sentence that explains it.';
    if (!startedWithScore && /result|finding|score|结果|分数/i.test(text)) return 'Try tracing one score in Findings back to the questionnaire in the Method section.';
    return 'You could turn one claim in the abstract into a question and look for evidence in Findings.';
  }

  function showPracticeChat(time = 8) {
    showFrame(time);
    followChat(practiceChat);
    draft.focus({ preventScroll: true });
  }
  talk.addEventListener('click', () => {
    if (!difficulty.value.trim()) return;
    if (!practice) return showFrame(7.75, !reduced.matches);
    addTurn('Blocker', difficulty.value.trim());
    addTurn('MetaPlan', promptFor(difficulty.value));
    showPracticeChat();
  });

  // The viewer can also take over at the most recent question in the sample.
  draft.addEventListener('focus', () => {
    if (practice) return;
    const answered = studentTurns.filter(turn => turn.at <= position).length;
    setPractice(true);
    addTurn('Blocker', blocker);
    difficulty.value = blocker;
    replies = answered;
    for (const { node } of turns.slice(0, replies * 2 + 1)) {
      const copy = node.cloneNode(true);
      copy.hidden = false;
      practiceChat.append(copy);
    }
    showPracticeChat(Math.max(8, position));
  });
  draft.addEventListener('input', () => { send.disabled = !draft.value.trim(); });
  send.addEventListener('click', () => {
    const answer = draft.value.trim();
    if (!practice || !answer || draft.disabled) return;
    addTurn('Student', answer);
    draft.value = '';
    send.disabled = true;
    replies++;
    addTurn('MetaPlan', promptFor(answer));
    if (replies < studentTurns.length) {
      draft.focus({ preventScroll: true });
    } else {
      // The suggestion is the last turn. The student can go straight back to work.
      draft.disabled = true;
      draft.placeholder = '';
      continueTask.focus({ preventScroll: true });
    }
    followChat(practiceChat, true);
  });
  for (const [field, action] of [[difficulty, talk], [draft, send]]) {
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        action.click();
      }
    });
  }

  function returnToTask() {
    setPractice(false);
    showFrame(duration);
    play.focus({ preventScroll: true });
  }
  continueTask.addEventListener('click', returnToTask);
  stage.querySelectorAll('.task-close').forEach(button => button.addEventListener('click', returnToTask));
  find('.practice-controls button').addEventListener('click', () => {
    setPractice(false);
    showFrame(0, !reduced.matches);
    play.focus({ preventScroll: true });
  });

  reduced.addEventListener('change', () => {
    if (reduced.matches && !practice) showFrame(Number(steps[2].dataset.frame));
  });
  document.addEventListener('visibilitychange', sync);
  const visibility = new MutationObserver(sync);
  visibility.observe(stage, { attributes: true, attributeFilter: ['hidden'] });
  visibility.observe(document.querySelector('.figure-preview'), { attributes: true, attributeFilter: ['open'] });
  const observer = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    inView = entry.isIntersecting && isVisible(entry.boundingClientRect);
    sync();
  }, { threshold: [0, .25, .4, .55, .75, 1] });
  if (window.ResizeObserver) {
    const resize = new ResizeObserver(() => followChat(practice ? practiceChat : chat));
    resize.observe(chat);
    resize.observe(practiceChat);
  }

  render(reduced.matches ? Number(steps[2].dataset.frame) : 0);
  find('.execution-flow').hidden = true;
  demo.hidden = chapters.hidden = false;
  observer.observe(player);
})();
