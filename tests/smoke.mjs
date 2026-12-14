import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { DAYS, revisionWords } from '../primer/source/src/lib/primer/curriculum.ts';
assert.equal(DAYS.length,30);
assert.deepEqual(DAYS.map(d=>d.day),Array.from({length:30},(_,i)=>i+1));
assert.equal(DAYS.reduce((sum,day)=>sum+day.words.length,0),396);
for(const day of DAYS){
  assert.equal(day.words.length,[10,12,14,16][day.week-1]);
  assert.equal(new Set(day.words.map(word=>word.text)).size,day.words.length);
  assert.equal(revisionWords(day.day).length,day.day===1?4:6);
  for(const word of day.words) { assert.equal(word.parts.join(''),word.text); assert.ok(word.meaning); }
  if(day.day>1) assert.ok(revisionWords(day.day).every(word=>DAYS.slice(0,day.day-1).some(d=>d.words.some(w=>w.text===word.text))));
}
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   window.spoken=[];
   window.speechSynthesis.speak=u=>window.spoken.push({text:u.text,lang:u.lang,rate:u.rate});
   window.speechSynthesis.cancel=()=>{};
 });
 const base=process.env.BASE_URL || 'http://localhost:8000';
 await page.goto(base);
 await page.getByRole('link',{name:/Maths Club/}).click();
 await page.locator('#equation').waitFor({state:'visible'});
 assert.ok((await page.locator('#math-choices button').count())>0);
 await page.getByRole('link',{name:'All activities'}).first().click();
 await page.getByRole('link',{name:/Reading Club/}).click();
 await page.locator('#reading-title').waitFor({state:'visible'});
 await page.getByRole('link',{name:'All activities'}).first().click();
 await page.getByRole('link',{name:/Clock Club/}).click();
 await page.locator('#digital').waitFor({state:'visible'});
 await page.getByRole('button',{name:'Read it'}).click();
 await page.locator('#practice').waitFor({state:'visible'});
 await page.getByRole('link',{name:'All activities'}).click();
 await page.getByRole('link',{name:/Star Primer/}).click();
 await page.locator('#child-name').fill('Test learner');
 await page.getByRole('button',{name:'Open the book'}).click();
 assert.equal(await page.getByRole('button',{name:'Day 2 is locked'}).isDisabled(),true);
 const click=async(name)=>page.getByRole('button',{name,exact:true}).click();

 // Exercise focused repeatable practice and its hint/retry feedback before Day 1.
 await click('Word practice');
 await page.getByLabel('Choose words').selectOption('mat');
 await click('Start word practice');
 await click('Hear practice word');
 assert.equal(await page.evaluate(()=>window.spoken.at(-1).text),'mat');
 const wrongPractice=page.locator('section[aria-label="Word listening practice"] article button').filter({hasText:/^(?!mat$)[a-z]{2,3}$/}).first();
 await wrongPractice.click();
 await page.getByText('Try again. Listen to the word once more.').waitFor();
 await click('Show word hint');
 await page.getByText('Sit on the mat.',{exact:true}).waitFor();
 await click('mat');
 await click('Finish practice');
 await page.getByRole('heading',{name:'Great practice!'}).waitFor();
 await click('Practice again');
 await click('Hear practice word');
 await click('mat'); await click('Finish practice');
 await click('Back');
 for(const day of DAYS){
   await click('Start today’s lesson');
   for(const [i,word] of revisionWords(day.day).entries()){
     await click('Hear practice word');
     assert.equal(await page.evaluate(()=>window.spoken.at(-1).text),word.text);
     await click(word.text);
     await click(i===revisionWords(day.day).length-1?'Start new words':'Next practice word');
   }
   for(const [i,word] of day.words.entries()){
     await click('Hear it');
     const spoken=await page.evaluate(()=>window.spoken.at(-1));
     assert.equal(spoken.text,word.text);
     assert.equal(spoken.lang,'en-GB');
     assert.ok(Math.abs(spoken.rate-0.82)<1e-6);
     await click(i===day.words.length-1?'Sound them':'Next word');
   }
   for(const [i,word] of day.words.entries()){
     const tiles=page.locator('article button');
     for(let j=0;j<word.parts.length;j++) await tiles.nth(j).click();
     await click(i===day.words.length-1?'Spell them':'Next word');
   }
   if(day.day===1) {
     await click('Pause & return');
     await page.reload();
     await click('Resume today’s lesson');
     await page.getByRole('button',{name:'Hear the word',exact:true}).waitFor();
   }
   for(const [i,word] of day.words.entries()){
     for(const char of word.text) await page.locator('article button:enabled').filter({hasText:new RegExp('^'+char+'$')}).first().click();
     await click(i===day.words.length-1?'Write the line':'Check');
   }
   for(const char of day.copy.toLowerCase().replace(/[^a-z ]/g,'')) await click(char===' '?'space':char);
   await click('Check my writing');
   await click('Tap the word you hear');
   for(const word of day.words) {await click('Hear it again');await click(word.text);}
   await page.getByLabel('3 stars',{exact:true}).waitFor();
   await click('Back to the month');
 }
 await page.getByText('Month complete',{exact:true}).waitFor();
 await page.reload();
 await page.getByText('Month complete',{exact:true}).waitFor();
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('star-primer-progress')));
 assert.equal(Object.keys(progress.results).length,30);
 assert.equal(Object.values(progress.results).reduce((a,b)=>a+b.stars,0),90);
 assert.deepEqual(progress.checkpoints,{});
 await page.getByRole('button',{name:/Word bank/}).click();
 await page.getByRole('heading',{name:'Word bank'}).waitFor();
 assert.deepEqual(errors,[]);
 // Check migration of an existing learner: older four-word completed days remain unlocked.
 const legacy=await browser.newPage();
 await legacy.addInitScript(()=>{if(!localStorage.getItem('star-primer-progress'))localStorage.setItem('star-primer-progress',JSON.stringify({name:'Returning learner',results:{1:{stars:3,misses:0,completedAt:'2026-12-14'}}}));});
 await legacy.goto(base+'/primer/');
 await legacy.getByText('Today · Day 2',{exact:true}).waitFor();
 assert.equal(await legacy.getByRole('button',{name:/Day 1, Words with a, done/}).isEnabled(),true);
 await legacy.getByRole('button',{name:/Day 1, Words with a, done/}).click();
 await legacy.getByText(/10 daily words/).waitFor();
 await legacy.close();
 console.log('PASS: 396 word entries; all 30 days and 180 stages; 178 revision entries; focused practice, hints, retries, pause/resume, speech calls, rewards, persistence, legacy progress and existing clubs.');
} finally {await browser.close();}
