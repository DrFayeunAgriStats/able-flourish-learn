import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { DAYS } from '../primer/source/src/lib/primer/curriculum.ts';
assert.equal(DAYS.length,30);
assert.deepEqual(DAYS.map(d=>d.day),Array.from({length:30},(_,i)=>i+1));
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
 for(const day of DAYS){
   await click('Start today’s lesson');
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
 await page.getByRole('button',{name:/Word bank/}).click();
 await page.getByRole('heading',{name:'Word bank'}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS: all 30 days, 150 lesson stages, speech calls, stars, persistence, navigation, Maths, Reading and Clock.');
} finally {await browser.close();}
