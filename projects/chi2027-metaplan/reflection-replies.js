// Local, scripted replies for the two Figure 3 examples. The live app has
// richer records and model-generated wording. Nothing here leaves the page.
const active = 'When was I most active?';
const apps = 'Which apps did I use?';
const mood = 'How did my mood vary?';
const advice = 'Any ideas for next time?';
const tasks = 'How did my tasks compare?';
const average = 'What was my daily average?';
const stuckPoint = 'Where did I get stuck?';
const note = 'What did I write?';
const refocus = 'How could I refocus?';
const section = 'How do I pick a section?';
const retry = 'What if I get stuck again?';
const weekend = 'How did Sunday compare?';
const completed = 'Which days did I finish everything?';
const together = 'How do we pick a question?';
const alone = 'What if I read alone?';
const start = 'How could I start small?';
const question = 'What could I ask myself?';

export const dayPrompts = [[tasks, stuckPoint], [note, refocus], [section, retry]];
export const weekPrompts = [[mood, active], [weekend, completed], [together, alone]];

const weekDays = [
  [/friday|周五|星期五/, 'Friday', 'about 67%'],
  [/saturday|周六|星期六/, 'Saturday', '100%'],
  [/sunday|周日|周天|星期日|星期天/, 'Sunday', '40%'],
  [/monday|周一|星期一/, 'Monday', '100%'],
  [/tuesday|周二|星期二/, 'Tuesday', '100%'],
  [/wednesday|周三|星期三/, 'Wednesday', '100%'],
  [/thursday|周四|星期四/, 'Thursday', 'about 67%']
];

function strategyIn(text) {
  if (/friend|partner|together|group|一起|同学|朋友/.test(text)) return 'company';
  if (/section|paragraph|one part|一节|一段|章节/.test(text)) return 'section';
  if (/\b(notes?|writ\w*|wrote|summar\w*)\b|own words|笔记|写下|总结/.test(text)) return 'notes';
  if (/score|question|result|finding|分数|问题|结果/.test(text)) return 'question';
}

const strategies = {
  company: {
    text: 'I’m glad you mentioned who was there. That’s a detail I’d have missed looking at the chart.',
    ask: 'What do you remember about the first few minutes together?',
    idea: 'You could ask your reading partner to pick one question with you before you open the next paper.'
  },
  section: {
    text: 'You picked out one part of a whole paper. I’m curious about the moment you made that choice.',
    ask: 'What made that particular section feel like a place you could start?',
    idea: 'You could give yourself permission to read **one section** and then decide whether to keep going.'
  },
  notes: {
    text: 'You mentioned putting something into words. I’m curious about what happened as you wrote.',
    ask: 'What, if anything, became clearer as you were writing?',
    idea: 'You could pause after the first paragraph and jot down the part you’d want to explain to a friend.'
  },
  question: {
    text: 'That gives me a much better picture of what you were looking for in the paper.',
    ask: 'How did that shape where you looked next?',
    idea: 'You could write one question at the top of your notes and see which part of the paper you want to open first.'
  }
};

export function createReflectionSession(weekly, context = '', previous = []) {
  let topic = strategyIn(context.toLowerCase());
  let lastMove;
  const data = weekly ? [active, mood, average, completed] : [tasks, active, stuckPoint, apps];
  const followUps = {
    comparison: weekly ? [active, completed, average, weekend] : [stuckPoint, start, active, refocus],
    average: [mood, active, completed, weekend],
    completion: weekly ? [weekend, average, mood, active] : [tasks, stuckPoint, active, apps],
    weekend: [weekend, active, average, completed],
    activity: [stuckPoint, weekly ? weekend : apps, note, advice],
    apps: [active, refocus, stuckPoint, note],
    mood: [active, tasks, start, advice],
    stuck: [note, refocus, section, retry],
    note: [refocus, question, section, retry],
    starting: [section, stuckPoint, start, question],
    company: [together, alone, question, section],
    alone: [start, section, retry, question],
    retry: [note, refocus, start, question],
    section: [section, retry, question, start],
    notes: [question, section, advice, start],
    question: [section, alone, retry, start],
    strategy: [start, question, section, advice],
    advice: [question, retry, section, start],
    emotion: [start, advice, refocus, question],
    unsure: [note, active, start, stuckPoint]
  };

  function respond(message) {
    const text = message.trim().toLowerCase().replaceAll('’', "'");
    const matches = label => label.replace(/\?$/, '').toLowerCase() === text.replace(/[?？.!]+$/, '');
    const move = (name, response) => {
      lastMove = name;
      // Offer two new directions after each reply, even on repeated topics.
      const options = followUps[name === 'strategy' ? topic : name] || data;
      previous = [...new Set([...options, ...data, start, advice])]
        .filter(label => !previous.includes(label) && !matches(label))
        .slice(0, 2);
      return { ...response, prompts: previous };
    };
    const intent = text.replace(/^(?:i'm |i am |we're |let's |please |i want to |i'd like to |we can |ok[,. ]+)/, '');
    const finished = /^(?:done|stop|end|finish|that's (?:it|all|enough)|enough|no more|all done|thanks|thank you)(?: (?:here|now|for (?:today|now)|the reflection|reflection|there|reflecting|please))?[.! ,]*$/.test(intent);
    if (finished || /^(?:end|stop|finish) (?:our |the |this )?(?:reflection|conversation|chat)|先这样|到这里|结束反思|^结束|不用了|可以了|再见/.test(intent)) {
      return { ended: true, text: 'We can leave it here. Thanks for taking a moment to look back with me.' };
    }

    if (matches(stuckPoint) || matches(note)) {
      topic = 'stuck';
      return move(matches(note) ? 'note' : 'stuck', {
        text: matches(note)
          ? 'Your note says “I keep jumping between sections while making my slides.”'
          : 'You marked a **stuck point** while moving between sections of the CHI paper to make your slides.',
        chart: weekly ? 'week-activity' : 'day-activity',
        ask: 'What were you looking for in the paper at that point?'
      });
    }
    if (matches(refocus)) {
      return move('advice', { text: topic === 'apps'
        ? 'Before switching apps, you could jot down what you need from the next window. What would tell you it’s time to switch back?'
        : 'Try writing down the one thing your slide needs to explain. Which section would you check first?' });
    }
    if (matches(retry)) {
      return move('retry', { text: 'You could mark the sentence where you lost the thread and write down one question about it before switching sections.' });
    }
    if (matches(section)) {
      return move('advice', { text: 'Start with a result you understand. If you want to know how it was measured, follow it back to **Method**.' });
    }
    if (matches(together)) {
      return move('company', { text: 'Each of you could name one thing you want to learn from the paper. Which question would you both like to answer first?' });
    }
    if (matches(alone)) {
      return move('alone', { text: 'You could write one question in your notes before you start, then read just far enough to find a first answer.' });
    }
    if (matches(question)) {
      return move('question', { text: 'Try asking “What did the students actually do in this study?” Which part of the paper would you open to find out?' });
    }
    if (matches(start)) {
      return move('starting', { text: 'You could read just the first paragraph of the abstract. What would you want to know before reading on?' });
    }

    const strategy = strategyIn(text);
    const feeling = /tired|exhaust|overwhelm|stress|anxious|worrie|upset|frustrat|drained|guilty|疲惫|累|压力|焦虑|难过|沮丧/.test(text);
    const stuck = /stuck|switch|jumping|distract|couldn't focus|卡住|切换|分心/.test(text);
    const helpful = /helped|worked for me|made it easier|有帮助|有用/.test(text);
    const starting = /start|beg[iu]n|put off|getting going|开始|启动|拖延/.test(text);
    const requesting = /advice|any (?:other )?ideas|tips?\b|suggest|recommend|what (?:else )?(?:can|could|should|do) i (?:do|try)|how (?:can|could|should|do) i|help me (?:start|plan|focus)|怎么办|怎么做|有什么办法|建议|下次怎么/.test(text);
    if (requesting && !/no advice|don't (?:want|need)|不需要|不要建议/.test(text)) {
      const key = feeling ? 'emotion' : stuck ? 'stuck' : strategy || topic;
      const ideas = {
        emotion: 'If you’re running low on energy, you could give the abstract two minutes and then decide how much more feels manageable.',
        stuck: 'You could leave a short note beside the section you’re in about what you’re trying to find. It’ll be there if you need to come back.',
        activity: 'You could pick one of those active hours and jot down how the work actually felt. That would give you something to compare with the chart.',
        apps: 'You could leave yourself a few words about what you were looking for just before you switch apps.'
      };
      return move('advice', { text: strategies[key]?.idea || ideas[key] || (weekly
        ? 'You could choose one reading session next week and note what was happening just as you got started. That detail might be worth revisiting.'
        : 'You could open the paper at one paragraph that caught your eye and see how it feels to start there.') });
    }
    if (feeling) {
      topic = 'emotion';
      return move('emotion', { text: lastMove === 'emotion'
        ? 'I hear you. It’s okay to leave this here for today.'
        : 'That sounds like a lot to carry while you’re trying to work. I’m glad you told me. We can leave the numbers aside for a moment.' });
    }
    if (/not sure|don't know|can't remember|no idea|\bidk\b|不知道|不确定|不记得/.test(text)) {
      return move('unsure', lastMove === 'unsure'
        ? { text: 'That’s okay. We can leave it there or come back to the chart whenever you feel ready.' }
        : {
            text: 'That’s okay. We can start with something small, even a moment that felt pretty ordinary.',
            chart: weekly ? 'week-activity' : 'day-activity',
            ask: 'As you look at the chart, what’s the first little thing you remember?'
          });
    }

    const comparison = /compar|differ|versus|\bvs\b|changed|vary|weekend|比较|对比|变化|不同|周末/.test(text);
    const time = /active|activity|busiest|work the most|most productive|peak|morning|afternoon|evening|time of day|活跃|上午|下午|高峰/.test(text);
    const days = weekly ? weekDays.filter(([pattern]) => pattern.test(text)) : [];
    if (/yesterday|last week|previous week|昨天|上周/.test(text)) {
      return move('scope', { text: weekly
        ? 'I have the records for **May 22–28** here. I can compare days within that week.'
        : 'This example covers **May 28**. I can compare the two reading tasks or look at different hours of that day with you.' });
    }
    if (weekly && /saturday|周六|星期六/.test(text) && /just ok|一般/.test(text)) {
      return move('weekend', {
        text: 'That “just okay” would be easy to miss if we looked at your finished tasks alone. I’m curious about **Saturday afternoon**.',
        chart: 'week-activity', ask: 'What do you remember about how you got started that afternoon?'
      });
    }
    if (weekly && (days.length >= 2 || /mood|心情|情绪/.test(text) || (comparison && !time))) {
      const compareWeekend = !days.length || matches(weekend) ||
        (days.length === 2 && days[0][1] === 'Saturday' && days[1][1] === 'Sunday');
      return move('comparison', compareWeekend ? {
        text: 'You marked a brighter mood on **Sunday** than on **Saturday**. On Saturday you finished everything you’d planned, and on Sunday you finished 40%.',
        chart: 'week-overview', ask: 'What stands out when you think back to those two days?'
      } : {
        text: 'Here’s the share of planned tasks you finished. ' + days.map(([, name, rate]) => '**' + name + '** ' + rate).join(', ') + '.',
        chart: 'week-overview', ask: 'What do you remember about the work behind those bars?'
      });
    }
    if (weekly && /averag|per day|daily|how (?:much|long)|平均|每天/.test(text)) {
      return move('average', { text: 'Across the week, you averaged **86 minutes a day** on tasks and completed **3.9 tasks** a day.', chart: 'week-averages' });
    }
    if (/\bapps?\b|browser|edge\b|codex|cursor|slack|wechat|软件|浏览器|应用/.test(text)) {
      topic = 'apps';
      return move('apps', weekly
        ? { text: 'The weekly chart shows when you were active. Switch to Day to see time by app for the daily example.', chart: 'week-activity' }
        : { text: 'You spent the most time in **Edge** (115 minutes) and **Codex** (105 minutes). The chart doesn’t tell me what you were doing in those windows.', chart: 'day-apps', ask: 'Which moment comes back to you as you look at that list?' });
    }
    if (time && !stuck && !strategy) {
      topic = 'activity';
      return move('activity', weekly
        ? { text: 'Across the week, **4 to 5 p.m.** was your busiest hour on the computer.', chart: 'week-activity', ask: 'When you picture one of those afternoons, what were you in the middle of?' }
        : { text: 'You were at your computer for the full hour at **11 a.m.** and again at **4 p.m.** Those two peaks look almost identical here.', chart: 'day-activity', ask: 'What do you remember about how each of those hours felt?' });
    }
    if (!weekly && /mood|心情|情绪/.test(text)) {
      return move('mood', { text: 'You marked the day as **calm**. That one word leaves room for quite a few different moments.', chart: 'day-overview', ask: 'Which part of the day felt closest to that?' });
    }
    if (/how (?:many|much).*tasks|completion|finish(ed)? (?:every|all)|完成率|完成了几/.test(text)) {
      return move('completion', weekly
        ? { text: 'You finished all your planned tasks on **Saturday, Monday, Tuesday and Wednesday**.', chart: 'week-overview' }
        : { text: 'You finished **both planned tasks**, the CHI paper and your reading on WeRead.', chart: 'day-completion' });
    }
    if (!weekly && ((comparison && !starting) || /how long|how much time|duration|minutes|weread|多久|多长|用时|分钟/.test(text))) {
      return move('comparison', {
        text: 'You spent **nearly 49 minutes** on the CHI paper and **14 minutes** on WeRead.',
        chart: 'day-duration', ask: 'How did it feel to get started on each of those readings?'
      });
    }

    if (stuck && !helpful) {
      topic = 'stuck';
      if (/jump|section|slide|段落|章节|幻灯片/.test(text)) return move('stuck', {
        text: 'I’m thinking back to your note about jumping between sections while you worked on your slides.',
        chart: weekly ? 'week-activity' : 'day-activity', ask: 'What were you hoping to find as you moved between sections?'
      });
      return move('stuck', {
        text: 'That sounds like a hard moment to stay with. We can take just one small part of it.',
        ask: 'What were you trying to do just before you lost your place?'
      });
    }
    if (strategy || helpful || /strategy|next time|i could|i might|i plan|方法|下次/.test(text)) {
      const revisit = strategy && strategy === topic;
      topic = strategy || 'strategy';
      if (/next time|i could|i might|i plan|i'll|下次|打算/.test(text)) {
        return move('strategy', { text: 'You’ve got an idea in mind. I’m curious where it would have made a difference.', ask: 'Which moment would you have wanted to try it in?' });
      }
      if (revisit) return move('strategy', { text: 'That helps me picture the moment a little more clearly.', ask: 'What would tell you this approach was helping again?' });
      const detail = strategies[strategy];
      return move('strategy', detail ? { text: detail.text, ask: detail.ask }
        : { text: 'I’m interested in the part that worked for you.', ask: 'What was happening just before things started to feel easier?' });
    }
    if (starting) {
      topic = 'starting';
      if (!weekly && /once i|got into|easier (once|after)|开始之后/.test(text)) return move('starting', {
        text: 'It’s really useful that you noticed that gap between how the task felt before you started and what it was like once you dug in.',
        chart: 'day-duration', ask: 'What small thing happened right before you pushed past that initial stuck feeling to start reading?'
      });
      return move('starting', {
        text: 'I’m glad you brought up the beginning. Looking at the time you spent reading, it’s easy to miss what the first minute felt like.',
        chart: weekly ? 'week-activity' : 'day-duration', ask: 'What do you remember about the moment just before you started reading?'
      });
    }
    if (lastMove === 'emotion') return move('listen', { text: 'I’m glad you put that into words. The chart can’t show how much effort that took.' });
    if (lastMove === 'open') return move('listen', { text: 'Thanks for filling that in. We can stay with what you noticed or look at another part of the chart.' });
    return move('open', {
      text: 'That’s the kind of detail that can get lost when we look at a chart on its own.',
      ask: 'What part of that experience feels most worth remembering?'
    });
  }

  return { respond };
}
