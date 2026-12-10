import { maths, reading } from './lessons.js';

const byId = id => document.getElementById(id);
const sections = ['home', 'maths', 'reading'];
let currentSection;
let player;
let cancelClip;
let playback = 0;
let spokenGuidance = false;

function stopAudio() {
  playback++;
  player?.pause();
  cancelClip?.();
  document.querySelectorAll('.letters [aria-current]').forEach(tile => tile.removeAttribute('aria-current'));
  byId('audio-status').textContent = '';
}

async function playClips(clips, tiles = []) {
  stopAudio();
  const request = playback;
  player ??= new Audio();
  for (const [index, clip] of clips.entries()) {
    if (request !== playback) return;
    const tile = tiles[index];
    tile?.setAttribute('aria-current', 'true');
    try {
      await new Promise((resolve, reject) => {
        const listeners = new AbortController();
        const finish = handler => {
          listeners.abort();
          cancelClip = null;
          handler();
        };
        cancelClip = () => finish(resolve);
        player.src = './audio/' + clip + '.mp3';
        player.addEventListener('ended', () => finish(resolve), {signal:listeners.signal});
        player.addEventListener('error', () => finish(reject), {signal:listeners.signal});
        player.play().catch(() => {
          if (!listeners.signal.aborted) finish(reject);
        });
      });
    } catch {
      if (request === playback) {
        byId('audio-status').textContent = 'Tap Replay instructions to try the audio again.';
      }
      return;
    } finally {
      if (request === playback) tile?.removeAttribute('aria-current');
    }
  }
}

function speakInstructions() {
  if (currentSection === 'maths') playClips(['math-help']);
  if (currentSection === 'reading') {
    const step = currentReading()[readingIndex];
    const clips = [readingModes[step.kind].audio];
    if (step.options) clips.push(step.audio);
    playClips(clips);
  }
}

function speakOnEntry(section) {
  if (spokenGuidance && currentSection === section) speakInstructions();
}

for (const subject of ['math', 'reading']) {
  byId(subject + '-audio').addEventListener('click', () => {
    spokenGuidance = !spokenGuidance;
    for (const name of ['math', 'reading']) {
      const button = byId(name + '-audio');
      button.lastElementChild.textContent = spokenGuidance ? 'Turn off spoken guidance' : 'Start with audio';
    }
    if (spokenGuidance) speakInstructions();
    else stopAudio();
  });
  byId(subject + '-help').addEventListener('click', speakInstructions);
}

function route() {
  const hash = location.hash.slice(1);
  const previous = currentSection;
  currentSection = sections.includes(hash) ? hash : 'home';
  if (previous && previous !== currentSection) stopAudio();
  sections.forEach(section => { byId(section).hidden = section !== currentSection; });
  if (hash) {
    byId(currentSection).querySelector('h1').focus({preventScroll:true});
    scrollTo(0, 0);
  }
  if (previous !== currentSection) speakOnEntry(currentSection);
}
window.addEventListener('hashchange', route);

function message(id, text = '', kind = '') {
  byId(id).textContent = text;
  byId(id).className = 'feedback' + (kind ? ' ' + kind : '');
}

function choiceButtons(container, options, onChoose) {
  container.replaceChildren(...options.map(value => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = value;
    button.addEventListener('click', () => onChoose(value, button));
    return button;
  }));
}

function finishChoices(container, correctButton) {
  [...container.children].forEach(button => { button.disabled = true; });
  correctButton.classList.add('correct-choice');
}

let mathIndex = 0;
let moved = 0;
let modelShown = false;
let mathSolved = false;

function getProblem() {
  return maths[byId('math-level').value][mathIndex];
}

function makeBlocks(value, first, delta) {
  const wrapper = document.createElement('div');
  wrapper.className = 'blocks';
  wrapper.setAttribute('role', 'img');
  wrapper.setAttribute('aria-label', Math.floor(value / 10) + ' groups of ten and ' + (value % 10) + ' ones');
  const count = Math.max(value, delta < 0 ? first : value);
  let group;
  for (let i = 0; i < count; i++) {
    if (i % 10 === 0 || i === Math.floor(value / 10) * 10) {
      group = document.createElement('div');
      group.className = i + 10 <= value && i % 10 === 0 ? 'ten' : 'block-bank';
      wrapper.append(group);
    }
    const item = document.createElement('span');
    item.className = 'counter';
    if (i >= value) item.classList.add('removed');
    else if (delta > 0 && i >= first) item.classList.add('extra');
    group.append(item);
  }
  return wrapper;
}

function showModel(keepFocus = false) {
  const [first, delta] = getProblem();
  const size = Math.abs(delta);
  const direction = Math.sign(delta);
  const value = first + direction * moved;
  const visual = byId('visual');
  visual.replaceChildren();
  if (!modelShown) return;
  const space = document.createElement('div');
  space.className = 'model-space';
  const status = document.createElement('p');
  status.setAttribute('role','status');
  const additional = delta > 0 ? ' to add' : ' to take away';
  status.textContent = moved === size || mathSolved
    ? value + ' counters now'
    : value + ' counters now · ' + (size - moved) + additional;
  space.append(status, makeBlocks(value, first, delta));
  if (moved < size && !mathSolved) {
    const controls = document.createElement('div');
    controls.className = 'button-row';
    for (const step of [1, 10]) {
      if (step > size - moved) continue;
      const button = document.createElement('button');
      button.className = 'quiet';
      button.textContent = (delta > 0 ? 'Add ' : 'Take away ') + step;
      button.addEventListener('click', () => {
        moved += step;
        showModel(true);
      });
      controls.append(button);
    }
    space.append(controls);
  }
  visual.append(space);
  if (keepFocus) (space.querySelector('button') || byId('math-choices').querySelector('button'))?.focus();
}

const workedExamples = {
  bridge: ['9 + 2 = 9 + 1 + 1 = 11', '12 − 3 = 12 − 2 − 1 = 9'],
  within: ['12 + 2 = 14', '15 − 3 = 12'],
  two: ['21 + 12 = 33', '35 − 12 = 23'],
  regroup: ['18 + 4 = 18 + 2 + 2 = 22', '21 − 3 = 21 − 1 − 2 = 18']
};

function revealCounters(focus = false) {
  if (modelShown) return;
  modelShown = true;
  byId('hint').hidden = true;
  showModel(focus);
}

function mathQuestion(focus = false) {
  const [first, delta] = getProblem();
  const result = first + delta;
  let misses = 0;
  const total = maths[byId('math-level').value].length;
  mathSolved = false;
  moved = 0;
  modelShown = mathIndex === 0;
  byId('math-progress').textContent = 'Exercise ' + (mathIndex + 1) + ' of ' + total;
  byId('equation').textContent = first + (delta < 0 ? ' − ' : ' + ') + Math.abs(delta) + ' = ?';
  byId('hint').hidden = modelShown;
  byId('math-next').hidden = true;
  byId('math-example').hidden = true;
  message('math-feedback');
  showModel();
  const options = [result, result + 1, result - 1]
    .map((value, index) => value > 60 ? result - 2 : value < 0 && index !== 0 ? result + 2 : value);
  const rotation = (mathIndex + Math.floor(Math.random() * 3)) % 3;
  const container = byId('math-choices');
  choiceButtons(container, options.slice(rotation).concat(options.slice(0, rotation)), (value, button) => {
    if (value !== result) {
      misses++;
      revealCounters();
      if (misses === 2) {
        const example = byId('math-example');
        const examples = workedExamples[byId('math-level').value];
        example.textContent = 'Try this example · ' + examples[delta < 0 ? 1 : 0];
        example.hidden = false;
      }
      message('math-feedback', delta < 0 ? 'Take away the second number, then count what is left.' : 'Add the second number, then count both groups.', 'retry');
      if (spokenGuidance) playClips([delta < 0 ? 'math-take-away-hint' : 'math-add-hint']);
      return;
    }
    stopAudio();
    mathSolved = true;
    moved = Math.abs(delta);
    showModel();
    finishChoices(container, button);
    byId('equation').textContent = byId('equation').textContent.replace('?', String(result));
    byId('hint').hidden = true;
    const last = mathIndex === total - 1;
    message('math-feedback', last ? 'Well done! You finished this lesson.' : 'You got it. The answer is ' + result + '.', 'good');
    byId('math-next').textContent = last ? 'Practise again' : 'Next exercise';
    byId('math-next').hidden = false;
    byId('math-next').focus();
  });
  if (focus) {
    byId('equation').tabIndex = -1;
    byId('equation').focus();
  }
  speakOnEntry('maths');
}
byId('hint').addEventListener('click', () => revealCounters(true));
byId('math-level').addEventListener('change', () => { mathIndex = 0; mathQuestion(); });
byId('math-next').addEventListener('click', () => {
  mathIndex = (mathIndex + 1) % maths[byId('math-level').value].length;
  mathQuestion(true);
});

let readingIndex = 0;
const readingLevels = Object.keys(reading);
const readingLevel = byId('reading-level');
const exerciseCount = Object.values(reading).reduce((total, lesson) => total + lesson.length, 0);
byId('reading-overview').textContent = readingLevels.length + ' lessons · ' + exerciseCount + ' exercises';

const readingModes = {
  blend: {
    title: 'Blend the sounds',
    instruction: 'Tap the letters to hear the sounds. Say them together, then hear the word.',
    audio: 'reading-help',
    play: 'Hear the word'
  },
  match: {
    title: 'Find the word you hear',
    instruction: 'Listen to the word. Tap the word you heard.',
    audio: 'reading-test',
    play: 'Listen to the word',
    retry: 'Listen again. Pay attention to the sounds in the word.'
  },
  spell: {
    title: 'Find the missing letter',
    instruction: 'Listen to the word. Tap the letter that fills the gap.',
    audio: 'spelling-help',
    play: 'Listen to the word',
    retry: 'Try again. Say the word slowly to hear the missing sound.'
  },
  sentence: {
    title: 'Read the sentence aloud',
    instruction: 'Read each word, then read the whole sentence. Listen when you are ready.',
    audio: 'sentence-help',
    play: 'Hear the sentence'
  },
  understand: {
    title: 'Answer a question',
    instruction: 'Read the sentence. Listen to the question or read it below.',
    audio: 'comprehension-help',
    play: 'Hear the question',
    retry: 'Read the sentence again, then try another answer.'
  }
};

function currentReading() {
  return reading[readingLevel.value];
}

function nextReadingLevel() {
  return readingLevels[readingLevels.indexOf(readingLevel.value) + 1];
}

function showReadingNext() {
  const last = readingIndex === currentReading().length - 1;
  const nextLevel = nextReadingLevel();
  const button = byId('reading-next');
  button.textContent = last
    ? nextLevel ? 'Next lesson' : 'Start again'
    : 'Next exercise';
  button.hidden = false;
  byId('reading-repeat').hidden = !last;
}

function readingQuestion(focus = false) {
  stopAudio();
  const lesson = currentReading();
  const step = lesson[readingIndex];
  const mode = readingModes[step.kind];
  const letters = byId('letters');
  const choices = byId('reading-choices');
  choices.hidden = !step.options;
  choices.classList.toggle('sentence-choices', step.kind === 'understand');
  letters.hidden = step.kind === 'match';
  byId('reading-progress').textContent = 'Lesson ' + (readingLevels.indexOf(readingLevel.value) + 1)
    + ' of ' + readingLevels.length + ' · Exercise ' + (readingIndex + 1) + ' of ' + lesson.length;
  byId('reading-title').textContent = mode.title;
  byId('reading-instructions').textContent = step.question || mode.instruction;
  byId('say-sounds').hidden = step.kind !== 'blend';
  byId('say-word').textContent = mode.play;
  byId('reading-next').hidden = true;
  byId('reading-repeat').hidden = true;
  message('reading-feedback');
  letters.replaceChildren();

  if (step.kind === 'blend') {
    letters.append(...Array.from(step.text, (letter, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = letter;
      button.setAttribute('aria-label', 'Play the sound for ' + letter);
      button.addEventListener('click', () => playClips([step.sounds[index]], [button]));
      return button;
    }));
  } else if (!letters.hidden) {
    const text = document.createElement('p');
    text.className = 'reading-line';
    text.textContent = step.text;
    letters.append(text);
  }

  if (step.options) {
    let misses = 0;
    choiceButtons(choices, step.options, (value, button) => {
      if (value !== step.answer) {
        misses++;
        message('reading-feedback', mode.retry, 'retry');
        if (spokenGuidance) {
          const hint = step.kind === 'understand' ? step.audio.replace(/-question$/, '') : step.audio + '-sounds';
          playClips(misses >= 2 ? [hint, step.audio] : [step.audio]);
        }
        return;
      }
      stopAudio();
      if (step.kind === 'spell') letters.firstElementChild.textContent = step.word;
      finishChoices(choices, button);
      const last = readingIndex === lesson.length - 1;
      message('reading-feedback', last ? 'Well done! You finished this lesson.' : 'You got it!', 'good');
      showReadingNext();
      byId('reading-next').focus();
    });
  }

  if (focus) {
    byId('reading-title').tabIndex = -1;
    byId('reading-title').focus();
  }
  speakOnEntry('reading');
}
readingLevel.addEventListener('change', () => {
  readingIndex = 0;
  readingQuestion();
});
byId('say-sounds').addEventListener('click', () => {
  const step = currentReading()[readingIndex];
  playClips([step.audio + '-sounds']);
});
byId('say-word').addEventListener('click', () => {
  const step = currentReading()[readingIndex];
  playClips([step.audio]);
  if (!step.options) showReadingNext();
});
byId('reading-next').addEventListener('click', () => {
  readingIndex++;
  if (readingIndex === currentReading().length) {
    readingLevel.value = nextReadingLevel() || readingLevels[0];
    readingIndex = 0;
  }
  readingQuestion(true);
});
byId('reading-repeat').addEventListener('click', () => {
  readingIndex = 0;
  readingQuestion(true);
});

let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  byId('install').hidden = false;
});
byId('install').addEventListener('click', async () => {
  if (!installPrompt) return;
  try {
    await installPrompt.prompt();
  } finally {
    installPrompt = null;
    byId('install').hidden = true;
  }
});
window.addEventListener('appinstalled', () => { byId('install').hidden = true; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {type:'module'}).catch(error => console.warn('Offline setup failed', error));

mathQuestion();
readingQuestion();
route();
