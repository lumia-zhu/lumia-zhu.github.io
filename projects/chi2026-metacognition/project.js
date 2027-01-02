(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    many = (s) => Array.from(document.querySelectorAll(s));
  const snippets = {
    collect:
      '<div class="minor"><svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10a6 6 0 0 1 12 0c0 4 2 5 2 7H4c0-2 2-3 2-7m4 10q2 2 4 0M12 2v2"/></svg> My tasks</div><div class="added"><span>French class</span><span>Tomorrow</span></div>',
    steps:
      '<div class="stepList"><div><span>1</span>Turn on the computer</div><div><span>2</span>Open Unity</div><div><span>3</span>Decide on a style for the effects</div></div>',
    go: '<svg viewBox="0 0 170 106" aria-hidden="true" class="cue"><g stroke="#25463e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none"><g class="rays" stroke="#54837a"><path d="M29 30 15 19m9 31H6m23 20-15 11M141 30l14-11m-9 31h18m-23 20 15 11"/></g><g class="visage"><circle cx="85" cy="52" r="44" fill="#bfe5d7"/><path stroke="#dc967b" stroke-width="5" d="M56 57h6m46 0h6"/><path stroke-width="3.5" d="M65 47q5-9 10 0m20 0q5-9 10 0M72 63q13 19 26 0Z"/></g></g></svg><strong>You’ve taken the first step!</strong>',
    delay:
      '<svg viewBox="0 0 170 106" aria-hidden="true" class="cue"><g stroke="#25463e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none"><g class="rays" stroke="#54837a"><path d="M29 30 15 19m9 31H6m23 20-15 11M141 30l14-11m-9 31h18m-23 20 15 11"/></g><g class="visage"><circle cx="85" cy="52" r="44" fill="#fad8c4"/><path stroke="#dc967b" stroke-width="5" d="M56 57h6m46 0h6"/><path stroke-width="3.5" d="M65 34l12-3m17 0 11 4M70 44v4m30-4v4M79 68q6-7 12 0"/></g></g></svg><label class="reschedule">Start later at <input type="time" aria-label="Example start time"></label>',
    cancel:
      '<svg viewBox="0 0 170 106" aria-hidden="true" class="cue"><g stroke="#25463e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none"><g class="rays" stroke="#54837a"><path d="M29 30 15 19m9 31H6m23 20-15 11M141 30l14-11m-9 31h18m-23 20 15 11"/></g><g class="visage"><circle cx="85" cy="52" r="44" fill="#d7e1e0"/><path stroke="#dc967b" stroke-width="5" d="M56 57h6m46 0h6"/><path stroke-width="3.5" d="M64 46q6 7 12 0m18 0q6 7 12 0M79 66h12"/></g></g></svg><strong>Reminder canceled</strong>',
  };
  // Original drawings for the two study companions. The expression follows the conversation.
  const writing = `<g fill="none" stroke="#46635e" stroke-linecap="round" stroke-width="1.4">
    <path d="M123 162q17-1 32 4m-35 1q22 0 33 4m15-5 32-4m-31 9 26-4"/></g>`;
  function face(mood, theo = false) {
    const hair = theo ? '#513c35' : '#253f3d',
      skin = theo ? '#f4be98' : '#f7c99f';
    const cheerful = mood === 'joy',
      attentive = mood === 'listen',
      studying = mood === 'work';
    return `<g stroke="#243d3a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      ${theo ? '' : '<path fill="#253f3d" d="M-31 -19Q-20-48 10-39Q35-38 36-2L45 32Q16 48-43 30Q-30 1-31-19Z"/><ellipse cx="17" cy="-38" rx="18" ry="13" fill="#253f3d"/>'}
      <path fill="${theo ? '#d78f70' : '#4c9186'}" d="M-57 75Q-52 40-33 37L-13 30 15 30 34 37Q51 40 57 75Z"/>
      <path fill="${skin}" d="M-11 19V33Q0 48 12 33V19Z"/>
      <path d="M-19 33Q0 58 20 33" stroke="${theo ? '#944c3c' : '#286c67'}" fill="none"/>
      <g transform="rotate(${attentive ? -7 : studying ? 7 : 0})">
        <ellipse cx="-29" cy="4" rx="6" ry="8" fill="${skin}"/>
        <ellipse cx="29" cy="4" rx="6" ry="8" fill="${skin}"/>
        <path fill="${skin}" d="M-29-13Q-26-37 2-35Q31-35 29-9L28 6Q27 25 6 31Q-1 34-12 29Q-30 21-29-2Z"/>
        ${
          theo
            ? `<path fill="${hair}" d="M-30 1Q-41-15-34-29L-40-29Q-37-42-17-42L-21-48Q-4-50 6-43Q22-49 30-30Q43-23 32 2L26-9 22-23Q12-10-4-9L2-18Q-10-7-26-9Z"/>`
            : `<path fill="${hair}" d="M-30 0Q-36-42 1-41Q35-39 30-1L24-16Q13-14 2-29Q-8-14-26-14Z"/><path d="M-24-21l9-6" stroke="#f9e8bb" stroke-width="3"/>`
        }
        ${attentive ? '<path d="m-18-6 9-3m16 0 9 3"/>' : '<path d="M-18-7q5-2 10 0m16 0q6-2 10 0" fill="none"/>'}
        ${cheerful || studying ? '<path d="M-17 3q4 ' + (cheerful ? '-7' : '5') + ' 9 0m16 0q4 ' + (cheerful ? '-7' : '5') + ' 9 0" fill="none" stroke-width="2.3"/>' : '<path d="M-12 0v4m24-4v4" stroke-width="3.5"/>'}
        <path d="M0 5l-2 4 3 1" fill="none" stroke="#b47554" stroke-width="1.3"/>
        <path d="M-20 10h6m28 0h6" stroke="#e8967d" stroke-width="4"/>
        ${cheerful ? '<path d="M-8 15q8 12 16 0Z" fill="#fff"/>' : '<path d="M-6 16q6 ' + (attentive ? '1' : '5') + ' 12 0" fill="none"/>'}
      </g>
    </g>`;
  }
  function room(mood) {
    return `<svg viewBox="0 0 320 182" aria-hidden="true">
      <g stroke="#8eafa7" stroke-width="1.5" fill="#f7faf9" stroke-linejoin="round">
        <rect x="7" y="22" width="80" height="82" rx="3"/>
        <path d="M13 28H81V98H13Z" fill="#deeeee"/>
        <path d="M47 28v70M13 63h68M3 104h88v4H3Z"/>
        <path d="M19 51 36 34M23 58l17-17m16 42 12-12" stroke="#fff" stroke-width="3"/>
      </g>
      <path d="M-150 145H470V185H-150Z" fill="#f2e5c8"/>
      <path d="M-150 146H470" stroke="#bbab8d" stroke-width="1.5"/>
      <g stroke="#375954" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M40 128q-6-27-17-37m16 26q3-20 19-30m-17 38q14-13 26-16" fill="none"/>
        <path d="M32 105Q9 108 15 84q20 2 17 21ZM45 103q-3-21 17-23 4 16-17 23ZM53 117q7-17 22-10-5 15-22 10Z" fill="#83b097"/>
        <path d="M24 122h34l-6 27H30Z" fill="#da9375"/>
        <path d="M22 119h38v7H22Z" fill="#f7d1c8"/>
        <rect x="233" y="141" width="65" height="12" rx="2" fill="#f7faf9"/>
        <rect x="238" y="129" width="65" height="12" rx="2" fill="#87b7a7"/>
        <rect x="230" y="118" width="64" height="11" rx="2" fill="#f9e8bb"/>
        <path d="M242 147h56m-47-12h48m-63-11h51" stroke-width="1.1" stroke="#758e82"/>
      </g>
      <g transform="translate(158 77)">${face(mood)}</g>
      <g stroke="#243d3a" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
        <path d="M102 145q18-15 35-10l-3 14-31 4ZM218 146q-20-14-38-11l2 15 32 3Z" fill="#4c9186"/>
        <path d="M104 151q27-3 56 4 31-7 57-4l13 25-69 2-70-2Z" fill="#fff"/>
        <path d="M160 155v22" stroke-width="1.1"/>
        ${writing}
        <path d="M126 140q10-9 22 5l-2 8q-4 4-17-5ZM197 139q-12-7-19 5l-2 9q6 4 19-4Z" fill="#f7c99f"/>
        <path d="M133 123 152 156l-6-3-17-28Z" fill="#e7aa50"/>
      </g></svg>`;
  }

  function partner(mood) {
    const tilt = mood === 'listen' ? -7 : mood === 'work' ? 7 : 0;
    const lights = [
      [178, 5],
      [200, 13],
      [223, 18],
      [246, 21],
      [269, 20],
      [292, 17],
      [315, 12],
      [338, 4],
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 285 165" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="overflow:visible;width:100%;height:100%;display:block">
    <path fill="#f9e8dc" d="M-135-12H420V180H-135Z"/>
    <path fill="#f6dfd1" d="M-135 108h555v33h-555z"/>
    <g stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#af9483" stroke-width="1.3">
        <rect x="218" y="28" width="110" height="74" rx="2" fill="#fff7e9"/>
        <path fill="#f4b69f" d="M223 33H323V97H223Z"/>
        <path fill="#ffcf9e" stroke="none" d="M224 54h98v42h-98z"/>
        <circle cx="250" cy="66" r="12" fill="#fff4c9" stroke="none"/>
        <path fill="#cb9283" stroke="none" d="M224 78h9v-5h8v7h12V69h7v-4h5v15h7V67h9v11h9v-6h8v8h6V65h8v14h10v17h-98Z"/>
        <path fill="#8f9386" stroke="none" d="M224 87q11-12 20 0 10-8 19 0 11-5 17 0 8-10 17-5 17-9 25 2v12h-98Z"/>
        <path d="M272 33V97M223 54H323" stroke="#fff5e9" stroke-width="3"/>
        <path d="M230 46l7-7m0 10 8-8m49 23 8-8" stroke="#fff2df" stroke-width="2.3"/>
        <rect x="212" y="101" width="122" height="5" rx="1" fill="#fff6eb"/>
      </g>
      <path d="M155-11Q254 54 361-9" fill="none" stroke="#af9483" stroke-width="1.25"/>
      ${lights.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle cy="4" r="6.5" fill="#fff3b8" opacity=".55"/><path d="M0-1V4" stroke="#ae8e76" stroke-width="1.3"/><circle cy="5.5" r="2.8" stroke="#c18d5a" fill="#fffae4"/></g>`).join('')}
      <g stroke="#8b8d80" stroke-width="1.25">
        <path fill="#e6b698" d="M-109 85H61v6h-170z"/>
        <path d="M-89 91v10l11-10M40 91v10L29 91" fill="#e2b299"/>
        <rect x="-22" y="47" width="10" height="38" rx="1.5" fill="#e1a289"/>
        <rect x="-12" y="44" width="9" height="41" rx="1.5" fill="#b1c7b1"/>
        <rect x="-3" y="52" width="11" height="33" rx="1.5" fill="#f4d797"/>
        <rect x="8" y="48" width="8" height="37" rx="1.5" fill="#8db7b0"/>
        <path d="M-9 49h3M-9 54h3M0 76h5M0 79h5M11 54h2M11 58h2" stroke="#fff5e5"/>
        <path d="M40 73Q40 55 29 50M41 70q0-20 8-26M38 73q8-14 21-15" fill="none"/>
        <path d="M37 58q-16 1-15-15 16 2 15 15ZM44 52q-5-14 11-16 2 12-11 16ZM47 64q2-13 16-9-5 12-16 9Z" fill="#8bba9c"/>
        <path d="M28 68H52l-3 17H31Z" fill="#fff4e0"/>
        <path d="M28 72H52" stroke="#db9a76" stroke-width="2.4"/>
        <rect x="356" y="28" width="38" height="50" rx="2" fill="#fff7e9"/>
        <path d="M361 33h28v40h-28z" fill="#d3e4dc" stroke="none"/>
        <circle cx="380" cy="44" r="5" fill="#ecb16d" stroke="none"/>
        <path d="M361 73V55l11-9 17 19v8Z" fill="#80aaa0" stroke="none"/>
      </g>
      <path d="M-135 132H420V180H-135Z" fill="#f1d8b6"/>
      <path d="M-135 132H420" stroke="#be997e" stroke-width="1.4"/>
      <g fill="#d9b18f" opacity=".66">
        <ellipse cx="145" cy="149" rx="80" ry="6"/>
        <ellipse cx="47" cy="146" rx="21" ry="3"/>
        <ellipse cx="252" cy="147" rx="32" ry="3"/>
      </g>
      <g stroke="#435e58" stroke-width="1.6">
        <path d="M34 121C17 113 20 142 35 138" fill="none" stroke-width="4.5"/>
        <path d="M34 121C17 113 20 142 35 138" fill="none" stroke="#c9e3d9" stroke-width="1.8"/>
        <path d="M31 116H62L60 138Q59 145 53 145H40Q34 145 33 138Z" fill="#91bfb0"/>
        <path d="M32 121H61" fill="none" stroke="#d6e9df" stroke-width="2"/>
        <path d="M42 110q-4-4 0-9m8 10q5-5 1-9" stroke="#fffdf6" fill="none" stroke-width="2"/>
        <rect x="221" y="136" width="62" height="11" rx="2" fill="#e8ab80"/>
        <rect x="225" y="126" width="63" height="10" rx="2" fill="#a5c7bd"/>
        <rect x="222" y="115" width="56" height="11" rx="2" fill="#fff9e8"/>
        <path d="M229 121h38m-34 10h44m-49 10h47" fill="none" stroke="#6c837a" stroke-width="1.1"/>
        <path d="M-64 126l-8-33 5-1 8 33m5-1 2-41 6 1-3 41m3 0 10-34 4 1-9 34" fill="#f7d68e"/>
        <path d="M-73 112h37l-5 29h-27Z" fill="#87b6ae"/>
        <path d="M331 143l44-4 7 2-7 3-44 4Z" fill="#e69a70"/>
        <path d="M339 142l1 5" stroke="#faf0dd" stroke-width="2"/>
      </g>
      <g transform="translate(142.5 71) scale(1.055)">
        <ellipse transform="rotate(${tilt})" cx="0" cy="-36" rx="20" ry="12" fill="#513c35"/>
        ${face(mood, true)}
        <g transform="rotate(${tilt})" stroke="#263e3b" stroke-linejoin="round">
          <path d="M-39 2C-46-68 45-68 39 2" fill="none" stroke-width="6.5"/>
          <path d="M-39 2C-46-68 45-68 39 2" fill="none" stroke="#77a9a1" stroke-width="3.1"/>
          <g stroke-width="1.6" fill="#4e837c">
            <rect x="-43" y="-8" width="13" height="24" rx="6"/>
            <rect x="30" y="-8" width="13" height="24" rx="6"/>
            <path stroke="#b6dcd1" d="M-39-3v13M39-3v13"/>
          </g>
        </g>
      </g>
      <g stroke="#243d3a" stroke-width="1.65">
        <path d="M85 141Q96 129 119 133L116 149H89Q82 149 85 141ZM200 141Q189 129 166 133L169 149H196Q203 149 200 141Z" fill="#d78f70"/>
        <path d="M114 134l-3 14m60-14 3 14" stroke="#914f3c"/>
        <path fill="#f4be98" d="M119 134q14-6 21 9l-3 5h-21Zm47 0q-14-6-21 9l3 5h21Z"/>
        <path d="M93 145q24-5 50 0 26-5 50 0l10 16H84Z" fill="#fff6e3"/>
        <path d="M143 145v16m-43-12q24-2 36 1m-30 4 30 1m13-5 35-1m-35 6 31-1" stroke="#849d90" stroke-width="1.25" fill="none"/>
        ${mood === 'work' ? '<path d="M118 121l14 28-5-3-13-23Z" fill="#ffce7c"/>' : ''}
      </g>
      ${mood === 'joy' ? '<path transform="translate(-6 -2)" d="M206 56C183 44 198 29 205 41 214 26 228 42 206 56Z" fill="#e08872" stroke="#9c5146" stroke-width="1.4"/><path d="M83 43v12m-6-6h12" stroke="#cd8f4f" stroke-width="2.2"/>' : ''}
    </g>
  </svg>`;
  }

  // All three carousels share one playback slot. A paused or finished example
  // keeps its place so another demo won't start while the reader is still there.
  const demos = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = $('#light');
  // The homepage Demo link targets the introduction on desktop and the first heading on mobile.
  let landingDemo = ['#demos', '#awareness-title'].includes(location.hash) ? $('#demo0 .version') : null;
  let activeDemo = null,
    preferred = null,
    startTimer = 0,
    scrollFrame = 0;

  function activate(next) {
    clearTimeout(startTimer);
    if (next === activeDemo) return;
    // Record the position after the initial anchor scroll settles, just as for a manual selection.
    if (next && landingDemo) {
      if (next === landingDemo) preferred = { view: next, y: window.scrollY };
      landingDemo = null;
    }
    const previous = activeDemo;
    activeDemo = next;
    demos.get(previous)?.sync();
    demos.get(next)?.sync();
  }

  function takeControl(v) {
    // A click, key press, or swipe takes precedence over the viewport midpoint.
    preferred = { view: v, y: window.scrollY };
    activate(v);
  }

  function inView(box) {
    const visible = Math.min(box.bottom, window.innerHeight) - Math.max(0, box.top);
    return box.height > 0 && visible >= Math.min(box.height, window.innerHeight) * 0.65;
  }

  function updatePlayback() {
    scrollFrame = 0;
    if (document.hidden || dialog.open) {
      activate(null);
      return;
    }
    if (preferred && Math.abs(window.scrollY - preferred.y) > 48) preferred = null;
    const height = window.innerHeight;
    let next = null,
      closest = Infinity;
    for (const [v, { stage }] of demos) {
      if (v.hidden) continue;
      const box = stage.getBoundingClientRect();
      if (preferred?.view === v && box.top < height && box.bottom > 0) {
        next = v;
        break;
      }
      if (!inView(box)) continue;
      if (v === landingDemo) {
        next = v;
        break;
      }
      const distance = Math.abs((box.top + box.bottom - height) / 2);
      if (distance <= height * 0.3 && distance < closest) {
        next = v;
        closest = distance;
      }
    }
    if (next && next === activeDemo) return;
    activate(null);
    // Let fast scrolling pass without starting each example along the way.
    if (next) startTimer = setTimeout(() => activate(next), 180);
  }

  function schedulePlayback() {
    clearTimeout(startTimer);
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updatePlayback);
  }

  // Illustrative conversations based on Figures 5a and 5b.
  const chatScenes = {
    '5a': [
      [0, 'student', 'I keep putting off my thesis draft.', 'work'],
      [2250, 'partner', 'What’s been on your mind?', 'listen'],
      [4510, 'student', 'I’m scared I’ll let my advisor down.', 'listen'],
      [7350, 'partner', 'That’s a lot of pressure. I’m here with you.', 'listen'],
      [10200, 'student', 'Wait, how did it get so late?', 'listen'],
      [13100, 'partner', 'Your draft is due soon. Shall we work on it together?', 'ready'],
      [16300, 'student', 'Yes, please. I’ll open my draft.', 'work'],
    ],
    '5b': [
      [0, 'student', 'I need an essay outline. Where do I start?', 'ready'],
      [2660, 'partner', 'Write your main point first. Then add two examples.', 'ready'],
      [5700, 'student', 'I did both! The outline’s done.', 'joy'],
      [8090, 'partner', 'I’m so proud of you. I wish I could give you a hug.', 'joy'],
      [12360, 'divider', 'Another evening', 'ready'],
      [13080, 'student', 'I didn’t stick to our plan today.', 'listen'],
      [15450, 'silence', 'The character stays silent for the night.', 'listen'],
    ],
  };
  function createChatShow(v) {
    const id = v.dataset.idea,
      turns = chatScenes[id],
      get = (sel) => v.querySelector(sel);
    const play = get('.playchat'),
      reset = get('.reset'),
      art = get('.study'),
      chat = get('.transcript'),
      meter = get('.chatMeter div'),
      stage = get('.stage'),
      status = get('.status');
    const stopPath = 'M8 5v14M16 5v14',
      playPath = 'M6 4l13 8-13 8Z';
    const end = turns[turns.length - 1][0] + 2200;
    let last = 0,
      now = 0,
      idx = 0,
      paused = false,
      frame = 0,
      running = false,
      typing = null,
      mood = '',
      percent = -1;
    const orator = id === '5a' ? 'Study companion' : 'Game character';
    function controls() {
      play.hidden = now >= end;
      play.querySelector('path').setAttribute('d', running ? stopPath : playPath);
      const title = running ? 'Pause conversation' : now ? 'Resume conversation' : 'Play conversation';
      play.title = title;
      play.setAttribute('aria-label', title);
      status.textContent = now >= end ? 'Demo ended' : !running && now ? 'Paused' : 'Chat demo';
      v.classList.toggle('moving', running);
      v.dataset.playstate = now >= end ? 'ended' : paused ? 'paused' : running ? 'playing' : 'waiting';
    }
    function drawMood(next) {
      if (next === mood) return;
      mood = next;
      art.innerHTML = id === '5a' ? room(next) : partner(next);
      art.dataset.expression = next;
    }
    function removeTyping() {
      if (typing) typing.remove();
      typing = null;
    }
    function follow(animate) {
      if (!chat.offsetHeight || !chat.lastElementChild) return;
      const bottom = chat.lastElementChild.offsetTop + chat.lastElementChild.offsetHeight;
      const start = Array.from(chat.children).find((el) => bottom - el.offsetTop <= chat.clientHeight - 24);
      const y =
        start === chat.firstElementChild
          ? 0
          : Math.max(0, (start ? start.offsetTop : bottom - chat.clientHeight + 24) - 6);
      chat.style.paddingBottom = Math.max(12, chat.clientHeight + y - bottom) + 'px';
      chat.scrollTo({ top: y, behavior: animate && !reduced.matches ? 'smooth' : 'instant' });
    }
    function add(turn, instant = false) {
      removeTyping();
      const [, speaker, body, expression] = turn;
      const row = document.createElement('div');
      row.className = 'utterance ' + speaker + (instant ? '' : ' arriving');
      if (speaker === 'partner' || speaker === 'student') {
        const name = document.createElement('span');
        name.className = 'sr-name';
        name.textContent = (speaker === 'partner' ? orator : 'Student') + ' — ';
        row.append(name);
      }
      const msg = document.createElement('span');
      msg.textContent = body;
      row.append(msg);
      chat.append(row);
      drawMood(expression);
      stage.classList.toggle('quiet', speaker === 'silence');
      follow(!instant);
    }
    function render() {
      while (idx < turns.length && turns[idx][0] <= now) {
        add(turns[idx], now === 0);
        idx++;
      }
      const t = turns[idx];
      if (t && t[1] === 'partner' && t[0] - now < 770 && !typing && !reduced.matches) {
        typing = document.createElement('div');
        typing.className = 'utterance partner isTyping';
        typing.setAttribute('aria-hidden', 'true');
        typing.innerHTML = '<i></i><i></i><i></i>';
        chat.append(typing);
        follow(true);
        if (mood === 'work') drawMood('listen');
      }
      const pct = Math.floor((now / end) * 500);
      if (percent !== pct) {
        percent = pct;
        meter.style.transform = 'scaleX(' + pct / 500 + ')';
      }
    }
    function animate(stamp) {
      if (!running) return;
      if (last) now = Math.min(end, now + Math.max(0, Math.min(stamp - last, 200)));
      last = stamp;
      render();
      if (now >= end) {
        sync();
        return;
      }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      const on = activeDemo === v && !v.hidden && !paused && now < end;
      if (on !== running) {
        running = on;
        last = 0;
        cancelAnimationFrame(frame);
        if (on) {
          frame = requestAnimationFrame(animate);
          follow(false);
        } else {
          chat.scrollTo({ top: chat.scrollTop, behavior: 'instant' });
        }
      }
      controls();
    }
    function restart(staticView = false) {
      cancelAnimationFrame(frame);
      running = false;
      last = 0;
      now = 0;
      idx = 0;
      paused = false;
      percent = -1;
      removeTyping();
      chat.replaceChildren();
      chat.style.paddingBottom = '12px';
      stage.classList.remove('quiet');
      if (staticView) {
        for (const turn of turns) add(turn, true);
        idx = turns.length;
        now = end;
        chat.scrollTop = 0;
      }
      render();
      sync();
    }
    play.onclick = () => {
      if (now < end) {
        paused = running;
        if (!paused) takeControl(v);
        sync();
      }
    };
    reset.onclick = () => {
      restart();
      takeControl(v);
    };
    const hold = () => {
      if (running) {
        paused = true;
        sync();
      }
    };
    chat.addEventListener('wheel', hold, { passive: true });
    chat.addEventListener('touchmove', hold, { passive: true });
    chat.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) hold();
    });
    demos.set(v, { stage, sync, restart });
    let oldWidth = 0;
    new ResizeObserver(() => {
      if (chat.offsetWidth !== oldWidth && chat.offsetHeight && !reduced.matches) {
        oldWidth = chat.offsetWidth;
        follow(false);
      }
    }).observe(chat);
    reduced.addEventListener('change', () => restart(reduced.matches));
    restart(reduced.matches);
  }
  function updatePriority(slider) {
    const rating = slider.closest('.priority').querySelector('.rating');
    const stars = Math.round(slider.valueAsNumber);
    const position = (slider.valueAsNumber - 1) / 4;
    slider.style.setProperty('--position', position * 100 + '%');
    const label = stars + ' out of 5 stars';
    if (slider.getAttribute('aria-valuetext') === label) return;
    slider.setAttribute('aria-valuetext', label);
    rating.querySelectorAll('svg').forEach((star, i) => {
      star.classList.toggle('gold', i < stars);
      star.classList.toggle('blank', i >= stars);
    });
    rating.querySelector('strong').textContent = 'Your priority · ' + stars + (stars === 1 ? ' star' : ' stars');
  }

  const assignmentHold = 700;
  // Time in milliseconds, target, and gesture duration for the first five illustrations.
  const showPlans = {
    '3a': { length: 5350, steps: [[2040, '[data-act="collect"]', 820]] },
    '3b': { length: 5810, steps: [[3020, 'input[type="range"]', 980]] },
    '4a': { length: 5840, steps: [[2190, '[data-act="steps"]', assignmentHold]] },
    '4b': { length: 5280, steps: [[2410, '[data-act="go"]', 225]] },
    '4c': {
      length: 8270,
      steps: [
        [2270, '.chart button:nth-child(2)', 210],
        [5110, '.chart button:nth-child(3)', 210],
      ],
    },
  };
  function createGuidedDemo(v, resetContent) {
    const q = (sel) => v.querySelector(sel),
      id = v.dataset.idea,
      plan = showPlans[id];
    const stage = q('.stage'),
      mount = q('.mount'),
      status = q('.status'),
      play = q('.playchat'),
      replay = q('.reset');
    const description = status.textContent,
      bar = q('.demoMeter i'),
      pointer = q('.touch-demo');
    let ms = 0,
      last = 0,
      tick = 0,
      step = 0,
      live = false,
      paused = false,
      manual = false,
      pressed = null;
    let target = null,
      point = null,
      activeUntil = 0;
    function statusUI() {
      const done = ms >= plan.length;
      play.hidden = manual || done;
      play.querySelector('path').setAttribute('d', live ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8Z');
      const title = live ? 'Pause demo' : 'Play demo';
      play.setAttribute('aria-label', title);
      play.title = title;
      status.textContent = manual ? description : done ? 'Demo ended' : !live && ms ? 'Paused' : description;
      v.classList.toggle('auto-live', live);
      v.classList.toggle('controlled', manual);
      v.dataset.playstate = manual ? 'manual' : done ? 'ended' : paused ? 'paused' : live ? 'playing' : 'waiting';
    }
    function clearPoint() {
      if (pressed) {
        pressed.classList.remove('pressing', 'guided-contact');
        pressed.style.removeProperty('--progress');
      }
      target = point = pressed = null;
      activeUntil = 0;
      pointer.style.opacity = '0';
      pointer.style.setProperty('--hold', '0turn');
    }
    function handover() {
      const alreadyManual = manual;
      manual = true;
      takeControl(v);
      if (alreadyManual) return;
      paused = false;
      // A reader can take over halfway through the animated drag.
      const slider = mount.querySelector('input[type="range"]');
      if (slider) {
        slider.step = '1';
        slider.value = Math.round(slider.valueAsNumber);
        updatePriority(slider);
      }
      clearPoint();
      v.classList.remove('auto-shown');
      bar.style.transform = 'scaleX(0)';
      sync();
    }
    function locate(el) {
      const a = mount.getBoundingClientRect(),
        b = el.getBoundingClientRect();
      if (el.type === 'range') {
        const thumb = parseFloat(getComputedStyle(el).getPropertyValue('--thumb-size'));
        return {
          x: b.right - a.left - thumb / 2,
          y: b.top - a.top + b.height / 2,
          travel: (b.width - thumb) / 4,
          w: a.width,
        };
      }
      const x = b.left - a.left + b.width * (id === '3a' ? 0.82 : id === '4a' ? 0.87 : id === '4c' ? 0.52 : 0.78);
      const y = b.top - a.top + b.height * (id === '3a' ? 0.73 : id === '4c' ? 0.43 : 0.65);
      return { x, y, w: a.width, h: a.height };
    }
    function animatePointer(el, due, duration) {
      const hold = Math.min(1, Math.max(0, (ms - due + duration) / duration));
      const drag = hold * hold * (3 - 2 * hold);
      if (el.type === 'range' && hold > 0 && (!reduced.matches || hold === 1)) {
        // Ease from five stars to four, then return to whole-star steps.
        el.step = hold === 1 ? '1' : 'any';
        el.value = 5 - drag;
        updatePriority(el);
      }
      if (reduced.matches) return;
      if (target !== el || !point) {
        target = el;
        point = locate(el);
      }
      if (point.w !== mount.offsetWidth && Math.abs(point.w - mount.offsetWidth) > 1) point = locate(el);
      const lead = due - duration - 825,
        frac = Math.min(1, Math.max(0, (ms - lead) / 630));
      const k = 1 - Math.pow(1 - frac, 3);
      let x = point.x + (1 - k) * (point.w * 0.48 - point.x);
      let y = point.y + (1 - k) * (Math.max(15, point.y - 70) - point.y);
      if (el.type === 'range') x -= point.travel * drag;
      if (id === '4a') el.style.setProperty('--progress', hold);
      pointer.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (hold ? 0.8 : 1) + ')';
      pointer.style.opacity = String(Math.min(1, frac * 3));
      pointer.style.setProperty('--hold', hold + 'turn');
      if (hold > 0 && pressed !== el) {
        el.classList.add('guided-contact');
        if (id === '3a' || id === '4a') el.classList.add('pressing');
        pressed = el;
      }
    }
    function present(ts) {
      if (!live) return;
      if (last !== 0) ms = Math.min(plan.length, ms + Math.max(0, Math.min(200, ts - last)));
      last = ts;
      bar.style.transform = 'scaleX(' + ms / plan.length + ')';
      if (activeUntil > 0 && ms > activeUntil) clearPoint();
      const pending = plan.steps[step];
      if (pending) {
        const [due, sel, hold] = pending;
        if (ms >= due - hold - 825) {
          const el = mount.querySelector(sel);
          if (el) animatePointer(el, due, hold);
          if (ms >= due && el) {
            step++;
            activeUntil = ms + 170;
            el.classList.remove('guided-contact', 'pressing');
            if (el.type !== 'range') el.click();
            if (id === '4a') clearPoint();
            if (!live) return;
          }
        }
      }
      if (ms >= plan.length) {
        clearPoint();
        sync();
        return;
      }
      tick = requestAnimationFrame(present);
    }
    function sync() {
      const should = activeDemo === v && !v.hidden && !paused && !manual && ms < plan.length;
      if (should !== live) {
        live = should;
        last = 0;
        cancelAnimationFrame(tick);
        if (live) {
          v.classList.add('auto-shown');
          tick = requestAnimationFrame(present);
        }
      }
      statusUI();
    }
    function restart(skipMotion = false) {
      cancelAnimationFrame(tick);
      live = false;
      clearPoint();
      manual = false;
      paused = skipMotion;
      ms = last = step = 0;
      bar.style.transform = 'scaleX(0)';
      v.classList.remove('auto-shown');
      resetContent();
      sync();
    }
    play.onclick = () => {
      paused = live;
      if (!paused) takeControl(v);
      sync();
    };
    replay.onclick = () => {
      restart();
      takeControl(v);
    };
    for (const name of ['pointerdown', 'keydown', 'click', 'focusin'])
      mount.addEventListener(
        name,
        (e) => {
          if (e.isTrusted && e.target.closest('button,input,select')) handover();
        },
        true,
      );
    demos.set(v, { stage, sync, restart });
    reduced.addEventListener('change', () => restart(reduced.matches));
    new ResizeObserver(() => {
      point = null;
    }).observe(stage);
    paused = reduced.matches;
    sync();
  }
  // Each finding remembers its own selected example.
  for (const g of many('.group')) {
    const picks = Array.from(g.querySelectorAll('[data-pick]')),
      stories = Array.from(g.querySelectorAll('.detail')),
      views = Array.from(g.querySelectorAll('.version'));
    let now = +g.dataset.index,
      start = null,
      swiped = 0;
    function select(n, userSelected = true) {
      now = (n + picks.length) % picks.length;
      g.dataset.index = now;
      g.dataset.idea = picks[now].dataset.id;
      picks.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === now));
        stories[i].hidden = i !== now;
        views[i].hidden = i !== now;
      });
      g.querySelector('.counter').textContent = now + 1 + ' / ' + picks.length;
      if (userSelected) {
        const view = views[now];
        const demo = demos.get(view);
        if (view.dataset.playstate === 'ended' && !reduced.matches) demo.restart();
        // On mobile the picker can be visible before its illustration.
        if (inView(demo.stage.getBoundingClientRect())) takeControl(view);
        else {
          preferred = null;
          activate(null);
        }
      }
    }
    views.forEach((v) => {
      if (v.dataset.idea.startsWith('5')) {
        createChatShow(v);
        return;
      }
      const mount = v.querySelector('.mount'),
        initial = mount.innerHTML;
      const feedback = (sel, html) => {
        const area = mount.querySelector(sel);
        area.setAttribute('role', 'status');
        area.classList.remove('appear');
        void area.offsetHeight;
        area.innerHTML = html;
        area.classList.add('appear');
      };
      function reset() {
        mount.innerHTML = initial;
        init();
      }
      createGuidedDemo(v, reset);
      function init() {
        const slider = mount.querySelector('input[type="range"]');
        if (slider) slider.oninput = () => updatePriority(slider);
        const b = mount.querySelector('.bubble, .project');
        if (!b) return;
        const duration = b.dataset.act === 'steps' ? assignmentHold : 440;
        let frame, startX, startY;
        function clear() {
          if (!frame) return;
          cancelAnimationFrame(frame);
          frame = null;
          b.classList.remove('pressing');
          b.style.removeProperty('--progress');
        }
        b.onpointerdown = (e) => {
          if (e.button !== 0 || !e.isPrimary || b.disabled) return;
          clear();
          startX = e.clientX;
          startY = e.clientY;
          const start = performance.now();
          b.classList.add('pressing');
          function advance() {
            if (!b.isConnected || v.hidden || document.hidden) return clear();
            const elapsed = performance.now() - start;
            if (elapsed >= duration) {
              clear();
              b.click();
              return;
            }
            b.style.setProperty('--progress', elapsed / duration);
            frame = requestAnimationFrame(advance);
          }
          frame = requestAnimationFrame(advance);
        };
        b.onpointermove = (e) => {
          if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) clear();
        };
        b.onpointercancel = b.onpointerleave = b.onpointerup = b.onblur = clear;
        b.oncontextmenu = (e) => e.preventDefault();
      }
      init();
      mount.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        if (act === 'steps') {
          // A completed hold, the guided demo and keyboard activation all generate a zero-detail click.
          if (e.detail !== 0 || b.disabled) return;
          b.setAttribute('aria-expanded', 'true');
          b.disabled = true;
          feedback('.result', snippets.steps);
          return;
        }
        if (act === 'collect' && b.hasAttribute('aria-pressed')) return;
        if (act === 'delay' && mount.querySelector('.reschedule')) {
          mount.querySelector('input').focus();
          return;
        }
        for (const opt of mount.querySelectorAll('[data-act]')) opt.setAttribute('aria-pressed', String(opt === b));
        if (act === 'collect') {
          feedback('.result', snippets.collect);
          b.querySelector('small').innerHTML =
            '<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l5 5L20 6"/></svg> Added to My tasks';
        } else if (act === 'day') {
          const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            day = days[Array.from(b.parentNode.children).indexOf(b)];
          const n = +b.dataset.n,
            goal = +b.dataset.goal;
          feedback(
            '.summary',
            '<span>' +
              day +
              ' · ' +
              n +
              ' of ' +
              goal +
              ' pages</span><strong>Read ' +
              (goal - n) +
              ' more pages to meet the goal.</strong>',
          );
        } else {
          feedback('.changing', snippets[act]);
        }
      });
    });
    picks.forEach((p, i) => (p.onclick = () => select(i)));
    g.querySelector('.backward').onclick = () => select(now - 1);
    g.querySelector('.forward').onclick = () => select(now + 1);
    g.addEventListener('keydown', (e) => {
      if (
        !e.target.matches('[data-pick],.forward,.backward') ||
        !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
      )
        return;
      e.preventDefault();
      select(e.key === 'Home' ? 0 : e.key === 'End' ? picks.length - 1 : now + (e.key === 'ArrowRight' ? 1 : -1));
      if (e.target.matches('[data-pick]')) picks[now].focus({ preventScroll: true });
    });
    g.addEventListener(
      'touchstart',
      (e) => {
        start = e.touches.length === 1 && !e.target.closest('select,button,input,.priority-scale,.transcript')
          ? e.touches[0]
          : null;
      },
      { passive: true },
    );
    g.addEventListener(
      'touchend',
      (e) => {
        if (!start) return;
        const end = e.changedTouches[0],
          diff = end.clientX - start.clientX,
          dy = end.clientY - start.clientY;
        start = null;
        if (Math.abs(diff) > 42 && Math.abs(diff) > 1.6 * Math.abs(dy)) {
          select(now + (diff > 0 ? -1 : 1));
          swiped = Date.now();
        }
      },
      { passive: true },
    );
    g.addEventListener(
      'click',
      (e) => {
        if (Date.now() - swiped < 280 && e.isTrusted) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    const linked = picks.findIndex((x) => x.dataset.id === location.hash.slice(1));
    select(linked >= 0 ? linked : now, false);
  }
  window.addEventListener('scroll', schedulePlayback, { passive: true });
  window.addEventListener('resize', schedulePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  new MutationObserver(updatePlayback).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  const layout = new ResizeObserver(schedulePlayback);
  for (const group of many('.group')) layout.observe(group);
  layout.observe($('#main'));
  schedulePlayback();

  // Compare the diagram and sketches with the published figures.
  function settings(a, b, selector, after) {
    function choose(original) {
      $(a).setAttribute('aria-pressed', String(!original));
      $(b).setAttribute('aria-pressed', String(original));
      for (const item of many(selector)) {
        let imgs = item.querySelectorAll('img');
        imgs[0].hidden = original;
        imgs[1].hidden = !original;
      }
      if (after) after(original);
    }
    $(a).onclick = () => choose(false);
    $(b).onclick = () => choose(true);
  }

  if ($('#frametext')) {
    const note = $('#frametext').textContent;
    settings(
      '#adapted',
      '#published',
      '.framebutton',
      (x) => ($('#frametext').textContent = x ? 'Figure 2 as published in the paper.' : note),
    );
  }
  const view = $('#view');

  for (const btn of many('.picture,.framebutton'))
    btn.onclick = () => {
      const chart = btn.classList.contains('framebutton');
      const render = (cn) => {
        const image = chart ? btn.querySelector('img:not([hidden])') : btn.querySelectorAll('img')[cn ? 1 : 0];
        $('#dt').textContent = chart
          ? 'Fig. 2 · ' + $('#figure-title').textContent
          : btn.dataset.caption + (cn ? ' · Appendix Fig. ' + btn.dataset.ref : ' · English translation');
        $('#context').textContent = btn.dataset.note || '';
        $('#evidence').hidden = chart;
        $('#large').src = image.src;
        $('#large').alt = image.alt;
        $('#switchView').textContent = cn ? 'Show English' : '中文原稿';
        $('#switchView').setAttribute('aria-pressed', String(cn));
        $('#switchView').onclick = () => render(!cn);
        $('#pageRef').href = '../../papers/chi2026-adhd.pdf#page=' + (cn ? btn.dataset.cn : btn.dataset.pg);
        $('#pageRef').textContent = cn ? 'Appendix p. ' + btn.dataset.cn + ' ↗' : 'Account p. ' + btn.dataset.pg + ' ↗';
        const enlarged = chart && window.matchMedia('(max-width: 780px)').matches;
        view.classList.toggle('big', enlarged);
        view.classList.toggle('chart', chart);
        $('#magnify').textContent = enlarged ? 'Fit to screen' : 'Zoom in';
        if (!dialog.open) dialog.showModal();
        view.scrollTo(0, 0);
      };
      render(!chart);
    };
  $('#magnify').onclick = () => {
    $('#magnify').textContent = view.classList.toggle('big') ? 'Fit to screen' : 'Zoom in';
    view.scrollTo(0, 0);
  };
  $('#dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  (() => {
    const root = document.querySelector('.materials');
    if (!root) return;
    const copy = root.querySelector('#copy-citation'),
      code = root.querySelector('#bibtex'),
      status = root.querySelector('#copy-status');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied';
      } catch {
        code.closest('details').open = true;
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'BibTeX selected. Use Ctrl+C or ⌘C to copy.';
      }
    });
  })();
})();
