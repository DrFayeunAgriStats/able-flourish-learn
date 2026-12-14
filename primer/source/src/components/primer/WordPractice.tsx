import { useEffect, useState } from "react";
import { DAYS, getDay, type WordItem } from "@/lib/primer/curriculum";
import { isDayOpen, nextDay, type Progress } from "@/lib/primer/progress";
import { speak, stopSpeak } from "@/lib/primer/speech";
import { WordPicture } from "@/components/primer/icons";
import { Volume2 } from "lucide-react";

const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 font-bold text-primary-ink";
const quiet = "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-card px-4 py-2 font-bold text-ink shadow-sm";

function shuffle<T>(values: T[]): T[] {
  const list = [...values];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Listen, identify, then review the correct word. No penalty for practice mistakes. */
export function PracticeRound({ words, pool, onDone, doneLabel = "Finish practice" }: {
  words: WordItem[]; pool: WordItem[]; onDone: () => void; doneLabel?: string;
}) {
  const [index, setIndex] = useState(0);
  const [choices] = useState(() => words.map(word => {
    const others = [...new Set(pool.map(item => item.text))].filter(text => text !== word.text);
    // Prefer comparable-length distractors over easy, unrelated choices.
    const same = shuffle(others.filter(text => text.length === word.text.length));
    const rest = shuffle(others.filter(text => text.length !== word.text.length));
    return shuffle([word.text, ...[...same, ...rest].slice(0, 2)]);
  }));
  const [correct, setCorrect] = useState(false);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState("");
  useEffect(() => () => stopSpeak(), []);
  const word = words[index];
  if (!word) return null;

  function next() {
    stopSpeak();
    if (index === words.length - 1) onDone();
    else {
      setIndex(index + 1);
      setCorrect(false);
      setHint(false);
      setFeedback("");
    }
  }

  return <section className="flex flex-1 flex-col gap-4" aria-label="Word listening practice">
    <article className="rounded-3xl bg-card px-5 py-6 text-center shadow-sm">
      <p className="text-sm font-bold text-muted">Practice word {index + 1} of {words.length}</p>
      <h2 className="mt-2 font-display text-3xl text-ink">Listen and find the word</h2>
      <button type="button" className={primary + " mt-4"} onClick={() => speak(word.text)}><Volume2 className="size-5" aria-hidden="true"/> Hear practice word</button>
      <div className="mt-5 grid gap-3">
        {choices[index].map(choice => <button key={choice} type="button"
          disabled={correct} onClick={() => {
            if (choice === word.text) { setCorrect(true); setFeedback("Well done! Say the word aloud."); }
            else { setFeedback("Try again. Listen to the word once more."); speak(word.text); }
          }}
          className={"min-h-14 rounded-2xl font-display text-3xl " + (correct && choice === word.text ? "bg-ink text-primary-ink" : "bg-paper text-ink")}
        >{choice}</button>)}
      </div>
      <p className="mt-3 min-h-6 text-base font-bold text-primary" role="status">{feedback}</p>
      {!correct && <button type="button" className={quiet + " mt-2"} onClick={() => { setHint(true); speak(word.text); }}>Show word hint</button>}
      {(hint || correct) && <div className="mt-4 rounded-2xl bg-paper p-4">
        {word.icon && <WordPicture icon={word.icon} className="mx-auto size-10 text-primary" />}
        <p className="font-display text-3xl text-ink">{word.text}</p>
        <p className="mt-1 text-sm text-muted">{word.parts.join(" · ")}</p>
        <p className="mt-1 text-ink">{word.meaning}</p>
      </div>}
    </article>
    {correct && <button type="button" className={primary} onClick={next}>{index === words.length - 1 ? doneLabel : "Next practice word"}</button>}
  </section>;
}

export function WordPractice({ progress, onBack }: { progress: Progress; onBack: () => void }) {
  const [day, setDay] = useState(nextDay(progress));
  const [specific, setSpecific] = useState("");
  const [phase, setPhase] = useState<"choose" | "round" | "done">("choose");
  const [round, setRound] = useState(0);
  const plan = getDay(day);
  const words = specific ? plan.words.filter(word => word.text === specific) : plan.words;
  return <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-5 pt-6 pb-12">
    <button type="button" className="self-start text-sm font-bold text-primary" onClick={onBack}>Back</button>
    <h1 className="mt-3 font-display text-4xl text-ink">Word practice</h1>
    <p className="mt-2 text-muted">Repeat any unlocked day, or focus on a tricky word. Practice does not change your stars.</p>
    {phase === "choose" && <section className="mt-6 space-y-4 rounded-3xl bg-card p-5">
      <label className="block font-bold text-ink">Choose a day
        <select className="mt-2 block min-h-12 w-full rounded-xl bg-paper px-3 text-ink" value={day} onChange={event => { setDay(Number(event.target.value)); setSpecific(""); }}>
          {DAYS.filter(item => isDayOpen(progress, item.day)).map(item => <option key={item.day} value={item.day}>Day {item.day} · {item.title}</option>)}
        </select>
      </label>
      <label className="block font-bold text-ink">Choose words
        <select className="mt-2 block min-h-12 w-full rounded-xl bg-paper px-3 text-ink" value={specific} onChange={event => setSpecific(event.target.value)}>
          <option value="">All {plan.words.length} words</option>
          {plan.words.map(word => <option key={word.text} value={word.text}>{word.text}</option>)}
        </select>
      </label>
      <button type="button" className={primary + " w-full"} onClick={() => setPhase("round")}>Start word practice</button>
    </section>}
    {phase === "round" && <div className="mt-5">
      <PracticeRound key={round} words={words} pool={plan.words} onDone={() => setPhase("done")}/>
    </div>}
    {phase === "done" && <section className="mt-6 rounded-3xl bg-card p-6 text-center">
      <h2 className="font-display text-3xl">Great practice!</h2>
      <p className="mt-2">{words.length} {words.length === 1 ? "word" : "words"} practised. Read them aloud with your helper.</p>
      <button className={primary + " mt-5"} type="button" onClick={() => { setRound(round + 1); setPhase("round"); }}>Practice again</button>
      <button className={quiet + " mt-3"} type="button" onClick={() => setPhase("choose")}>Choose other words</button>
    </section>}
  </main>;
}
