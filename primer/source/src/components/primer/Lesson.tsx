import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  Delete,
  Eye,
  EyeOff,
  Star,
  Volume2,
} from "lucide-react";
import { getDay, revisionWords, type DayPlan, type WordItem } from "@/lib/primer/curriculum";
import { starsFor, type LessonStep, type LessonCheckpoint } from "@/lib/primer/progress";
import { speak, stopSpeak } from "@/lib/primer/speech";
import { WordPicture } from "@/components/primer/icons";

import { PracticeRound } from "@/components/primer/WordPractice";

type Step = LessonStep;

const STEPS: { id: Step; label: string }[] = [
  { id: "revision", label: "Revise" },
  { id: "look", label: "Look" },
  { id: "blend", label: "Sound" },
  { id: "spell", label: "Spell" },
  { id: "write", label: "Write" },
  { id: "read", label: "Read" },
];

const KEY_ROWS = ["abcdefg", "hijklmn", "opqrstu", "vwxyz"];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const left = copy[i];
    const right = copy[j];
    if (left === undefined || right === undefined) continue;
    copy[i] = right;
    copy[j] = left;
  }
  return copy;
}

function tilesFor(word: string) {
  const letters = word.split("");
  const extras: string[] = [];
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  while (extras.length < 2) {
    const letter = alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!letter || word.includes(letter) || extras.includes(letter)) continue;
    extras.push(letter);
  }
  return shuffle([...letters, ...extras]);
}

function clean(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ");
}

export function Lesson({
  dayNumber,
  onExit,
  onFinish,
  checkpoint,
  onCheckpoint,
}: {
  dayNumber: number;
  checkpoint?: LessonCheckpoint;
  onCheckpoint: (checkpoint: LessonCheckpoint) => void;
  onExit: () => void;
  onFinish: (stars: 1 | 2 | 3, misses: number) => void;
}) {
  const day = getDay(dayNumber);
  const [step, setStep] = useState<Step>(checkpoint?.step ?? "revision");
  const [misses, setMisses] = useState(checkpoint?.misses ?? 0);
  const review = useMemo(() => revisionWords(dayNumber), [dayNumber]);
  function advance(next: Step) { stopSpeak(); setStep(next); onCheckpoint({step: next, misses}); }
  function miss() { const count = misses + 1; setMisses(count); onCheckpoint({step, misses: count}); }

  useEffect(() => () => stopSpeak(), []);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-5 pt-6 pb-10">
      <header className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="grid size-11 place-items-center rounded-full bg-card text-ink shadow-sm"
          aria-label="Back to the month"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-primary">Day {day.day} of 30</p>
          <h1 className="truncate font-display text-2xl leading-tight text-ink">{day.title}</h1>
        </div>
      </header>

      <ol className="mb-5 grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label="Lesson steps">
        {STEPS.map((item, index) => {
          const current = STEPS.findIndex((entry) => entry.id === step);
          const state = index < current ? "done" : index === current ? "now" : "later";
          return (
            <li
              key={item.id}
              className={
                "rounded-full px-1 py-1.5 text-center text-xs font-bold " +
                (state === "now"
                  ? "bg-primary text-primary-ink"
                  : state === "done"
                    ? "bg-ink text-primary-ink"
                    : "bg-card text-muted")
              }
            >
              {item.label}
            </li>
          );
        })}
      </ol>

      <p className="mb-4 rounded-2xl bg-card px-4 py-3 text-sm leading-relaxed text-ink shadow-sm">
        {day.coach}
      </p>
      <p className="mb-4 text-sm font-bold text-muted">{day.words.length} daily words · {step === "revision" || step === "look" || step === "blend" ? "Morning: revise, look and sound" : "Afternoon: spell, write and read"}</p>
      <button type="button" onClick={() => { onCheckpoint({step, misses}); onExit(); }} className="mb-4 self-start rounded-full bg-card px-4 py-2 text-sm font-bold text-primary shadow-sm">Pause &amp; return</button>
      {step === "revision" && (<>
        <h2 className="mb-2 font-display text-2xl text-ink">{dayNumber === 1 ? "Day 1 warm-up" : "Daily revision"}</h2>
        <PracticeRound words={review} pool={dayNumber === 1 ? day.words : [...getDay(dayNumber - 1).words, ...review]} onDone={() => advance("look")} doneLabel="Start new words" />
      </>)}

      {step === "look" ? (
        <LookStep day={day} onNext={() => advance("blend")} />
      ) : null}
      {step === "blend" ? (
        <BlendStep day={day} onNext={() => advance("spell")} />
      ) : null}
      {step === "spell" ? (
        <SpellStep
          day={day}
          onMiss={miss}
          onNext={() => advance("write")}
        />
      ) : null}
      {step === "write" ? (
        <WriteStep
          day={day}
          onMiss={miss}
          onNext={() => advance("read")}
        />
      ) : null}
      {step === "read" ? (
        <ReadStep
          day={day}
          onMiss={miss}
          onNext={() => onFinish(starsFor(misses), misses)}
        />
      ) : null}
    </div>
  );
}

function HearButton({ text, label = "Hear it" }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-5 text-base font-bold text-primary-ink"
    >
      <Volume2 className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-bold text-primary-ink disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function LookStep({ day, onNext }: { day: DayPlan; onNext: () => void }) {
  const [index, setIndex] = useState(0);
  const word = day.words[index];
  if (!word) return null;
  const last = index === day.words.length - 1;

  return (
    <section className="flex flex-1 flex-col">
      <article className="flex flex-1 flex-col items-center rounded-3xl bg-card px-5 py-8 text-center shadow-sm">
        <Picture word={word} />
        <p className="mt-5 font-display text-6xl leading-none tracking-wide text-ink">{word.text}</p>
        {word.sight ? (
          <p className="mt-3 text-sm font-bold text-primary">Say the whole word</p>
        ) : (
          <p className="mt-3 text-lg tracking-[0.35em] text-muted">{word.parts.join(" · ")}</p>
        )}
        <p className="mt-4 text-lg text-ink">{word.meaning}</p>
        <div className="mt-6">
          <HearButton text={word.text} />
        </div>
      </article>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-muted">
          Word {index + 1} of {day.words.length}
        </p>
        <PrimaryButton
          onClick={() => {
            if (last) onNext();
            else setIndex((value) => value + 1);
          }}
        >
          {last ? "Sound them" : "Next word"}
        </PrimaryButton>
      </div>
    </section>
  );
}

function Picture({ word }: { word: WordItem }) {
  return (
    <div className="grid size-28 place-items-center rounded-full bg-paper text-primary">
      {word.icon ? (
        <WordPicture icon={word.icon} className="size-14" />
      ) : (
        <span className="font-display text-5xl leading-none">{word.text.slice(0, 1)}</span>
      )}
    </div>
  );
}

function BlendStep({ day, onNext }: { day: DayPlan; onNext: () => void }) {
  const [index, setIndex] = useState(0);
  const [tapped, setTapped] = useState(0);
  const [blended, setBlended] = useState(false);
  const word = day.words[index];
  if (!word) return null;
  const last = index === day.words.length - 1;

  function tap(partIndex: number) {
    if (partIndex !== tapped) {
      setTapped(0);
      return;
    }
    const next = tapped + 1;
    setTapped(next);
    const part = word?.parts[partIndex];
    if (part) speak(part.length === 1 ? part : part, 0.7);
    if (word && next === word.parts.length) {
      window.setTimeout(() => speakSlowWord(word.text), 280);
      setBlended(true);
    }
  }

  return (
    <section className="flex flex-1 flex-col">
      <article className="rounded-3xl bg-card px-5 py-8 text-center shadow-sm">
        <p className="text-sm font-bold text-muted">Tap the sounds in order</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {word.parts.map((part, partIndex) => {
            const done = partIndex < tapped;
            return (
              <button
                key={`${word.text}-${part}-${partIndex}`}
                type="button"
                onClick={() => tap(partIndex)}
                className={
                  "min-h-16 min-w-16 rounded-2xl border-2 px-4 font-display text-3xl " +
                  (done
                    ? "border-primary bg-primary text-primary-ink"
                    : "border-line bg-paper text-ink")
                }
              >
                {part}
              </button>
            );
          })}
        </div>
        <p className="mt-6 font-display text-4xl text-ink" aria-live="polite">
          {blended ? word.text : word.meaning}
        </p>
        {tapped > 0 && tapped < word.parts.length ? (
          <p className="mt-3 text-sm text-muted">Keep going from the next sound.</p>
        ) : null}
      </article>
      <div className="mt-4 flex justify-end">
        <PrimaryButton
          disabled={!blended}
          onClick={() => {
            if (last) onNext();
            else {
              setIndex((value) => value + 1);
              setTapped(0);
              setBlended(false);
            }
          }}
        >
          {last ? "Spell them" : "Next word"}
        </PrimaryButton>
      </div>
    </section>
  );
}

function speakSlowWord(text: string) {
  speak(text, 0.62);
}

function SpellStep({
  day,
  onMiss,
  onNext,
}: {
  day: DayPlan;
  onMiss: () => void;
  onNext: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const word = day.words[index];
  const tiles = useMemo(() => (word ? tilesFor(word.text) : []), [word]);

  if (!word) return null;
  const built = picked.map((tileIndex) => tiles[tileIndex] ?? "").join("");
  const last = index === day.words.length - 1;

  function choose(tileIndex: number) {
    if (picked.includes(tileIndex) || picked.length >= word.text.length) return;
    setPicked((current) => [...current, tileIndex]);
    setNote("");
  }

  function check() {
    if (built === word.text) {
      if (last) onNext();
      else {
        setIndex((value) => value + 1);
        setPicked([]);
        setNote("");
      }
      return;
    }
    onMiss();
    setNote(`Not yet. The word is “${word.text}”. Listen, then try again.`);
    setPicked([]);
    speak(word.text);
  }

  return (
    <section className="flex flex-1 flex-col">
      <article className="rounded-3xl bg-card px-5 py-6 text-center shadow-sm">
        <Picture word={word} />
        <p className="mt-4 text-lg text-ink">{word.meaning}</p>
        <div className="mt-4">
          <HearButton text={word.text} label="Hear the word" />
        </div>
        <p className="mt-6 flex min-h-14 items-center justify-center gap-2" aria-live="polite">
          {word.text.split("").map((_, letterIndex) => (
            <span
              key={letterIndex}
              className="grid h-14 w-11 place-items-center rounded-xl border-b-4 border-primary bg-paper font-display text-3xl text-ink"
            >
              {built[letterIndex] ?? ""}
            </span>
          ))}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {tiles.map((letter, tileIndex) => {
            const used = picked.includes(tileIndex);
            return (
              <button
                key={`${letter}-${tileIndex}`}
                type="button"
                disabled={used}
                onClick={() => choose(tileIndex)}
                className="grid size-12 place-items-center rounded-2xl bg-paper font-display text-2xl text-ink disabled:opacity-30"
              >
                {letter}
              </button>
            );
          })}
        </div>
        {note ? <p className="mt-4 text-sm font-bold text-primary">{note}</p> : null}
      </article>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setPicked((current) => current.slice(0, -1))}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-card px-4 font-bold text-ink"
        >
          <Delete className="size-5" aria-hidden="true" />
          Undo
        </button>
        <PrimaryButton onClick={check} disabled={built.length !== word.text.length}>
          {last ? "Write the line" : "Check"}
        </PrimaryButton>
      </div>
    </section>
  );
}

function WriteStep({
  day,
  onMiss,
  onNext,
}: {
  day: DayPlan;
  onMiss: () => void;
  onNext: () => void;
}) {
  const [covered, setCovered] = useState(false);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");

  function press(key: string) {
    setValue((current) => `${current}${key}`.slice(0, 48));
    setNote("");
  }

  function check() {
    if (clean(value) === clean(day.copy)) {
      onNext();
      return;
    }
    onMiss();
    setCovered(false);
    setNote("Look again, then cover the line and write it once more.");
  }

  return (
    <section className="flex flex-1 flex-col">
      <article className="rounded-3xl bg-card px-5 py-6 shadow-sm">
        <p className="text-sm font-bold text-muted">Look, cover, write</p>
        {day.sight.length > 0 ? (
          <p className="mt-2 text-sm text-muted">
            Words we already know: {day.sight.join(", ")}
          </p>
        ) : null}
        <div className="mt-4 min-h-20">
          {covered ? (
            <p className="font-display text-2xl text-muted">The line is covered.</p>
          ) : (
            <p className="font-display text-3xl leading-tight text-ink">{day.copy}</p>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <HearButton text={day.copy} />
          <button
            type="button"
            onClick={() => setCovered((open) => !open)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-paper px-4 font-bold text-ink"
          >
            {covered ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
            {covered ? "Peek" : "Cover"}
          </button>
        </div>
        <p
          className="mt-5 min-h-14 rounded-2xl border-b-4 border-primary bg-paper px-3 py-3 font-display text-2xl text-ink"
          aria-live="polite"
        >
          {value || <span className="text-muted">Write here</span>}
        </p>
        {note ? <p className="mt-3 text-sm font-bold text-primary">{note}</p> : null}
      </article>

      <div className="mt-4 grid gap-1.5">
        {KEY_ROWS.map((row) => (
          <div key={row} className="grid grid-cols-7 gap-1.5">
            {row.split("").map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => press(letter)}
                className="grid h-11 place-items-center rounded-xl bg-card font-display text-xl text-ink shadow-sm"
              >
                {letter}
              </button>
            ))}
          </div>
        ))}
        <div className="grid grid-cols-7 gap-1.5">
          <button
            type="button"
            onClick={() => press(" ")}
            className="col-span-4 h-11 rounded-xl bg-card text-sm font-bold text-ink shadow-sm"
          >
            space
          </button>
          <button
            type="button"
            onClick={() => setValue((current) => current.slice(0, -1))}
            className="col-span-3 h-11 rounded-xl bg-ink text-sm font-bold text-primary-ink"
          >
            delete
          </button>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <PrimaryButton onClick={check} disabled={clean(value).length === 0}>
          Check my writing
        </PrimaryButton>
      </div>
    </section>
  );
}

function ReadStep({
  day,
  onMiss,
  onNext,
}: {
  day: DayPlan;
  onMiss: () => void;
  onNext: () => void;
}) {
  const [phase, setPhase] = useState<"story" | "quiz">("story");
  const [question, setQuestion] = useState(0);
  const [note, setNote] = useState("");
  const prompts = useMemo(() => {
    return day.words.map((word, index) => {
      const others = day.words.filter((item) => item.text !== word.text).map((item) => item.text);
      const choices = shuffle([word.text, ...others.slice(0, 2)]);
      return { say: word.text, choices, key: index };
    });
  }, [day]);
  const current = prompts[question];

  if (phase === "story") {
    return (
      <section className="flex flex-1 flex-col">
        <article className="rounded-3xl bg-card px-5 py-6 shadow-sm">
          <p className="text-sm font-bold text-primary">Read with your eyes. Hear it if you need a friend.</p>
          <ul className="mt-4 space-y-3">
            {day.story.map((line) => (
              <li key={line} className="flex items-center justify-between gap-3">
                <p className="font-display text-2xl leading-snug text-ink">{line}</p>
                <button
                  type="button"
                  onClick={() => speak(line)}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-ink"
                  aria-label={`Hear: ${line}`}
                >
                  <Volume2 className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        </article>
        <div className="mt-4 flex justify-end">
          <PrimaryButton onClick={() => setPhase("quiz")}>Tap the word you hear</PrimaryButton>
        </div>
      </section>
    );
  }

  if (!current) return null;

  return (
    <section className="flex flex-1 flex-col">
      <article className="rounded-3xl bg-card px-5 py-8 text-center shadow-sm">
        <Star className="mx-auto size-8 fill-primary text-primary" aria-hidden="true" />
        <p className="mt-3 text-lg text-ink">Which word did you hear?</p>
        <div className="mt-4">
          <HearButton text={current.say} label="Hear it again" />
        </div>
        <div className="mt-6 grid gap-3">
          {current.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => {
                if (choice === current.say) {
                  setNote("");
                  if (question === prompts.length - 1) onNext();
                  else setQuestion((value) => value + 1);
                  return;
                }
                onMiss();
                setNote("Listen once more, then tap the matching word.");
                speak(current.say);
              }}
              className="min-h-14 rounded-2xl bg-paper font-display text-3xl text-ink"
            >
              {choice}
            </button>
          ))}
        </div>
        {note ? <p className="mt-4 text-sm font-bold text-primary">{note}</p> : null}
      </article>
    </section>
  );
}

export function FinishCard({
  dayNumber,
  stars,
  onHome,
}: {
  dayNumber: number;
  stars: 1 | 2 | 3;
  onHome: () => void;
}) {
  const day = getDay(dayNumber);
  const last = dayNumber === 30;
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-5 py-10 text-center">
      <div className="rounded-3xl bg-card px-6 py-10 shadow-sm">
        <div className="flex justify-center gap-1" aria-label={`${stars} stars`}>
          {[1, 2, 3].map((star) => (
            <Star
              key={star}
              className={
                "size-10 " + (star <= stars ? "fill-primary text-primary" : "text-line")
              }
            />
          ))}
        </div>
        <h1 className="mt-4 font-display text-4xl text-ink">
          {last ? "You can read and write" : `Day ${dayNumber} is done`}
        </h1>
        <p className="mt-3 text-lg text-ink">
          {last
            ? "Thirty days. Two letters grew into five. Keep reading a little every day."
            : `${day.title} is in your book. Come back tomorrow for day ${dayNumber + 1}.`}
        </p>
        <p className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-primary">
          <Check className="size-4" aria-hidden="true" />
          {day.family}
        </p>
        <div className="mt-6">
          <PrimaryButton onClick={onHome}>Back to the month</PrimaryButton>
        </div>
      </div>
    </div>
  );
}
