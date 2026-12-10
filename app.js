const byId = id => document.getElementById(id);
const sections = ['home', 'maths', 'reading'];
let currentSection;
let player;
let playback = 0;

function stopAudio() {
  playback++;
  if (player) {
    player.pause();
    player.dispatchEvent(new Event('lesson-audio-stop'));
    player = null;
  }
  document.querySelectorAll('[aria-current]').forEach(tile => tile.removeAttribute('aria-current'));
}

async function playClips(clips, tiles = []) {
  stopAudio();
  const request = playback;
  byId('audio-status').textContent = '';
  for (const [index, clip] of clips.entries()) {
    if (request !== playback) return;
    const tile = tiles[index];
    tile?.setAttribute('aria-current', 'true');
    const audio = new Audio('./audio/' + clip + '.mp3');
    player = audio;
    try {
      await new Promise((resolve, reject) => {
        audio.addEventListener('ended', resolve, {once:true});
        audio.addEventListener('lesson-audio-stop', resolve, {once:true});
        audio.addEventListener('error', reject, {once:true});
        audio.play().catch(reject);
      });
    } catch {
      if (request === playback) {
        byId('audio-status').textContent = 'The audio could not play. Tap the audio button to try again.';
        const feedback = currentSection === 'reading' ? 'reading-feedback' : 'math-feedback';
        message(feedback, 'The audio could not play. Tap the audio button to try again.', 'retry');
      }
      break;
    } finally {
      if (player === audio) {
        player = null;
        tile?.removeAttribute('aria-current');
      }
    }
  }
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

const maths = {
  bridge: [[8,5],[13,-5],[7,6],[15,-7],[9,4],[16,-9]],
  within: [[14,3],[17,-4],[11,6],[18,-5],[12,5],[16,-3]],
  two: [[24,13],[37,-15],[32,25],[59,-23],[41,36],[68,-45]]
};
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

function mathQuestion(focus = false) {
  const [first, delta] = getProblem();
  const result = first + delta;
  const total = maths[byId('math-level').value].length;
  mathSolved = false;
  moved = 0;
  modelShown = mathIndex === 0;
  byId('math-progress').textContent = 'Exercise ' + (mathIndex + 1) + ' of ' + total;
  byId('equation').textContent = first + (delta < 0 ? ' − ' : ' + ') + Math.abs(delta) + ' = ?';
  byId('hint').hidden = modelShown;
  byId('math-next').hidden = true;
  message('math-feedback');
  showModel();
  const options = [result, result + 1, result - 1];
  const rotation = (mathIndex + Math.floor(Math.random() * 3)) % 3;
  const container = byId('math-choices');
  choiceButtons(container, options.slice(rotation).concat(options.slice(0, rotation)), (value, button) => {
    if (value !== result) {
      message('math-feedback', delta < 0 ? 'Try again. Take away the second number, then count what is left.' : 'Try again. Add the second number, then count both groups.', 'retry');
      return;
    }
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
}
byId('hint').addEventListener('click', () => {
  modelShown = true;
  byId('hint').hidden = true;
  showModel(true);
});
byId('math-level').addEventListener('change', () => { mathIndex = 0; mathQuestion(); });
byId('math-next').addEventListener('click', () => {
  mathIndex = (mathIndex + 1) % maths[byId('math-level').value].length;
  mathQuestion(true);
});
byId('math-help').addEventListener('click', () => playClips(['math-help']));

const reading = [
  {word:'mat', clips:['m','a','t']},
  {word:'sat', clips:['s','a','t']},
  {word:'Sam', clips:['s','a','m']},
  {word:'sat', options:['mat','sat','Sam']},
  {word:'Sam', options:['Sam','sat','mat']}
];
let readingIndex = 0;
let letterTiles = [];

function readingQuestion(focus = false) {
  stopAudio();
  const step = reading[readingIndex];
  const isCheck = Boolean(step.options);
  const letters = byId('letters');
  const choices = byId('reading-choices');
  choices.hidden = !isCheck;
  letters.hidden = isCheck;
  byId('reading-progress').textContent = 'Exercise ' + (readingIndex + 1) + ' of ' + reading.length;
  byId('reading-title').textContent = isCheck ? 'Find the word you hear' : 'Blend the sounds';
  byId('reading-instructions').textContent = isCheck
    ? 'Listen to the word. Tap the word you heard.'
    : 'Tap the letters to hear the sounds. Say the sounds together before you hear the word.';
  byId('say-sounds').hidden = isCheck;
  byId('say-word').textContent = isCheck ? 'Listen to the word' : 'Hear the word';
  byId('reading-next').hidden = true;
  message('reading-feedback');
  letters.replaceChildren();
  letterTiles = [];
  if (isCheck) {
    choiceButtons(choices, step.options, (value, button) => {
      if (value !== step.word) {
        message('reading-feedback', 'Try again. Listen to the first and last sounds.', 'retry');
        return;
      }
      finishChoices(choices, button);
      const last = readingIndex === reading.length - 1;
      message('reading-feedback', last ? 'You found it. You finished the reading lesson!' : 'You found it!', 'good');
      byId('reading-next').textContent = last ? 'Practise again' : 'Next word';
      byId('reading-next').hidden = false;
      byId('reading-next').focus();
    });
  } else {
    letterTiles = [...step.word].map((letter, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = letter;
      button.setAttribute('aria-label', 'Play the sound for ' + letter);
      button.addEventListener('click', () => playClips([step.clips[index]], [button]));
      return button;
    });
    letters.append(...letterTiles);
  }
  if (focus) {
    byId('reading-title').tabIndex = -1;
    byId('reading-title').focus();
  }
}
byId('say-sounds').addEventListener('click', () => playClips([reading[readingIndex].word.toLowerCase() + '-sounds']));
byId('say-word').addEventListener('click', () => {
  const step = reading[readingIndex];
  playClips([step.word.toLowerCase()]);
  if (!step.options) {
    byId('reading-next').textContent = 'Next word';
    byId('reading-next').hidden = false;
  }
});
byId('reading-next').addEventListener('click', () => {
  readingIndex = (readingIndex + 1) % reading.length;
  readingQuestion(true);
});
byId('reading-help').addEventListener('click', () => playClips([reading[readingIndex].options ? 'reading-test' : 'reading-help']));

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
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed', error));

mathQuestion();
readingQuestion();
route();
