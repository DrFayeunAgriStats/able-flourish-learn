export const maths = {
  bridge: [[8,5], [13,-5], [7,6], [15,-7], [9,4], [16,-9], [8,8], [14,-6], [9,8], [17,-8]],
  within: [[14,3], [17,-4], [21,6], [28,-5], [12,5], [26,-3], [20,9], [29,-8], [18,2], [30,-10]],
  two: [[24,13], [37,-15], [32,25], [59,-23], [41,18], [58,-45], [25,25], [50,-20], [34,22], [30,30]],
  regroup: [[27,8], [34,-6], [28,17], [43,-18], [36,19], [52,-27], [39,21], [60,-24], [48,12], [55,-29]]
};

function wordLesson(words, spelling) {
  return [
    ...words.map(text => ({kind:'blend', text, audio:text.toLowerCase(), sounds:[...text.toLowerCase()]})),
    ...words.map((answer, index) => {
      const distractors = words.filter(word => word !== answer);
      distractors.splice((index + 1) % words.length, 0, answer);
      return {kind:'match', audio:answer.toLowerCase(), answer, options:distractors};
    }),
    ...words.map((word, index) => {
      const [missing, options] = spelling[index];
      const letters = Array.from(word.toLowerCase());
      return {
        kind:'spell', word, audio:word.toLowerCase(),
        text:letters.map((letter, position) => position === missing ? '_' : letter).join(''),
        answer:letters[missing], options
      };
    })
  ];
}

function sentence(text, id, question, answer, options) {
  return [
    {kind:'sentence', text, audio:id},
    {kind:'understand', text, question, audio:id + '-question', answer, options}
  ];
}

export const reading = {
  shortA: wordLesson(['mat', 'sat', 'Sam'], [
    [0, ['t','m','s']], [1, ['a','i','o']], [2, ['p','t','m']]
  ]),
  shortI: wordLesson(['sit', 'pin', 'tin'], [
    [1, ['i','a','o']], [0, ['t','p','s']], [2, ['t','m','n']]
  ]),
  shortO: wordLesson(['pot', 'top', 'cot'], [
    [0, ['t','c','p']], [1, ['o','e','u']], [2, ['p','t','n']]
  ]),
  shortE: wordLesson(['pen', 'net', 'ten'], [
    [1, ['a','e','i']], [2, ['t','n','p']], [0, ['n','p','t']]
  ]),
  shortU: wordLesson(['sun', 'cup', 'cut'], [
    [2, ['t','p','n']], [1, ['u','i','o']], [0, ['p','c','s']]
  ]),
  sentences: [
    ...sentence('Sam sat on a mat.', 'sam-on-mat', 'What did Sam sit on?', 'A mat', ['A mat', 'A cot', 'A pot']),
    ...sentence('Pat can tap a tin.', 'pat-and-tin', 'What can Pat tap?', 'A tin', ['A cup', 'A pen', 'A tin']),
    ...sentence('Sam set a cup on a mat.', 'sam-and-cup', 'What did Sam set on the mat?', 'A cup', ['A net', 'A cup', 'A pen'])
  ]
};

export const readingAudio = [...new Set([
  'reading-help', 'reading-test', 'spelling-help', 'sentence-help', 'comprehension-help', 'math-help',
  ...Object.values(reading).flatMap(steps => steps.flatMap(step => step.sounds
    ? [step.audio, step.audio + '-sounds', ...step.sounds]
    : [step.audio]))
])];
