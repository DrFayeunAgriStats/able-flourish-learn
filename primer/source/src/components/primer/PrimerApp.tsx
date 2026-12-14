import { useEffect, useState } from "react";
import { BookOpen, Lock, RotateCcw, Star } from "lucide-react";
import { DAYS, WEEKS, getDay } from "@/lib/primer/curriculum";
import {
  emptyProgress,
  isDayDone,
  isDayOpen,
  loadProgress,
  nextDay,
  saveProgress,
  totalStars,
  type Progress,
} from "@/lib/primer/progress";
import { FinishCard, Lesson } from "@/components/primer/Lesson";
import { WordPractice } from "@/components/primer/WordPractice";
import { WordPicture } from "@/components/primer/icons";
import { speak } from "@/lib/primer/speech";

type Screen =
  | { name: "home" }
  | { name: "guide" }
  | { name: "bank" }
  | { name: "practice" }
  | { name: "lesson"; day: number }
  | { name: "finish"; day: number; stars: 1 | 2 | 3 };

export function PrimerApp() {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [draftName, setDraftName] = useState("");

  useEffect(() => {
    const stored = loadProgress();
    if (stored.name) setProgress(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveProgress(progress);
  }, [progress, hydrated]);

  if (!progress.name) {
    return (
      <NameGate
        draft={draftName}
        onDraft={setDraftName}
        onStart={() => {
          const name = draftName.trim().slice(0, 24);
          if (!name) return;
          setProgress({ name, results: {} });
        }}
      />
    );
  }

  if (screen.name === "lesson") {
    return (
      <Lesson
        dayNumber={screen.day}
        checkpoint={progress.checkpoints?.[String(screen.day)]}
        onCheckpoint={(checkpoint) => setProgress(current => ({...current, checkpoints: {...current.checkpoints, [String(screen.day)]: checkpoint}}))}
        onExit={() => setScreen({ name: "home" })}
        onFinish={(stars, misses) => {
          setProgress((current) => ({
            ...current,
            checkpoints: Object.fromEntries(Object.entries(current.checkpoints ?? {}).filter(([key]) => key !== String(screen.day))),
            results: {
              ...current.results,
              [String(screen.day)]: {
                stars,
                misses,
                completedAt: new Date().toISOString(),
              },
            },
          }));
          setScreen({ name: "finish", day: screen.day, stars });
        }}
      />
    );
  }

  if (screen.name === "finish") {
    return (
      <FinishCard
        dayNumber={screen.day}
        stars={screen.stars}
        onHome={() => setScreen({ name: "home" })}
      />
    );
  }

  if (screen.name === "guide") {
    return <Guide name={progress.name} onBack={() => setScreen({ name: "home" })} onReset={() => {
      setProgress(emptyProgress());
      setDraftName("");
      setScreen({ name: "home" });
    }} />;
  }

  if (screen.name === "practice") return <WordPractice progress={progress} onBack={() => setScreen({name:"home"})} />;

  if (screen.name === "bank") {
    return <WordBank progress={progress} onBack={() => setScreen({ name: "home" })} />;
  }

  return (
    <Home
      progress={progress}
      onOpen={(day) => setScreen({ name: "lesson", day })}
      onGuide={() => setScreen({ name: "guide" })}
      onBank={() => setScreen({ name: "bank" })}
      onPractice={() => setScreen({name:"practice"})}
    />
  );
}

function NameGate({
  draft,
  onDraft,
  onStart,
}: {
  draft: string;
  onDraft: (value: string) => void;
  onStart: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-5 py-10">
      <p className="text-sm font-bold tracking-wide text-primary">A thirty-day book</p>
      <h1 className="mt-2 font-display text-5xl leading-none text-ink">Star Primer</h1>
      <p className="mt-4 max-w-sm text-lg text-ink">
        Learn 10 words a day to start, then build to 16. Listen, spell, write and read at your own pace.
      </p>
      <form
        className="mt-8 rounded-3xl bg-card p-5 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          onStart();
        }}
      >
        <label htmlFor="child-name" className="text-sm font-bold text-muted">
          Child’s name
        </label>
        <input
          id="child-name"
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          autoComplete="off"
          maxLength={24}
          placeholder="Ada"
          className="mt-2 w-full rounded-2xl bg-paper px-4 py-3 font-display text-2xl text-ink outline-none"
        />
        <button
          type="submit"
          disabled={draft.trim().length === 0}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-primary-ink disabled:opacity-40"
        >
          Open the book
        </button>
      </form>
    </main>
  );
}

function Home({
  progress,
  onOpen,
  onGuide,
  onBank,
  onPractice,
}: {
  progress: Progress;
  onOpen: (day: number) => void;
  onGuide: () => void;
  onBank: () => void;
  onPractice: () => void;
}) {
  const today = nextDay(progress);
  const doneCount = DAYS.filter((day) => isDayDone(progress, day.day)).length;
  const plan = getDay(today);
  const finished = doneCount === 30;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-5 pt-6 pb-12">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-primary">Hello, {progress.name}</p>
          <h1 className="font-display text-4xl leading-none text-ink">Star Primer</h1>
        </div>
        <p className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-2 text-sm font-bold text-ink shadow-sm">
          <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
          {totalStars(progress)}
        </p>
      </header>

      <section className="mt-6 rounded-3xl bg-ink px-5 py-5 text-primary-ink shadow-sm">
        <p className="text-sm font-bold text-margin">
          {finished ? "Month complete" : `Today · Day ${today}`}
        </p>
        <h2 className="mt-1 font-display text-3xl leading-tight">
          {finished ? "Read the book again" : plan.title}
        </h2>
        <p className="mt-2 text-base leading-relaxed">
          {finished
            ? "Every day can be opened again. The words stay."
            : `${plan.words.length} words today · Morning: revise, look, sound. Afternoon: spell, write, read.`}
        </p>
        <button
          type="button"
          onClick={() => onOpen(today)}
          className="mt-4 inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-5 font-bold text-primary-ink"
        >
          {progress.checkpoints?.[String(today)] ? "Resume today’s lesson" : finished ? "Replay day 30" : isDayDone(progress, today) ? "Practice again" : "Start today’s lesson"}
        </button>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onGuide}
          className="min-h-12 rounded-2xl bg-card px-3 text-left text-sm font-bold text-ink shadow-sm"
        >
          Why this works
        </button>
        <button
          type="button"
          onClick={onBank}
          className="min-h-12 rounded-2xl bg-card px-3 text-left text-sm font-bold text-ink shadow-sm"
        >
          Word bank · {doneCount === 0 ? "empty yet" : `${doneCount} days`}
        </button>
      </div>

      <button type="button" onClick={onPractice} className="mt-3 min-h-12 rounded-2xl bg-primary px-4 font-bold text-primary-ink">Word practice</button>
      <p className="mt-3 text-sm text-muted">Pause between stages to finish later. Your completed stages and stars stay on this device.</p>

      <div className="mt-8 space-y-6">
        {WEEKS.map((week) => (
          <section key={week.week}>
            <h3 className="font-display text-2xl text-ink">{week.title}</h3>
            <p className="text-sm text-muted">{week.blurb}</p>
            <ol className="mt-3 grid grid-cols-7 gap-1.5">
              {DAYS.filter((day) => day.week === week.week).map((day) => {
                const open = isDayOpen(progress, day.day);
                const done = isDayDone(progress, day.day);
                return (
                  <li key={day.day}>
                    <button
                      type="button"
                      disabled={!open}
                      onClick={() => onOpen(day.day)}
                      aria-label={
                        open
                          ? `Day ${day.day}, ${day.title}${done ? ", done" : ""}`
                          : `Day ${day.day} is locked`
                      }
                      className={
                        "flex h-14 w-full flex-col items-center justify-center rounded-xl text-sm font-bold " +
                        (day.day === today && !finished
                          ? "bg-primary text-primary-ink"
                          : done
                            ? "bg-ink text-primary-ink"
                            : open
                              ? "bg-card text-ink"
                              : "bg-card text-muted")
                      }
                    >
                      {open ? day.day : <Lock className="size-3.5" aria-hidden="true" />}
                      {done ? (
                        <Star className="size-3 fill-primary-ink text-primary-ink" aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </main>
  );
}

function Guide({
  name,
  onBack,
  onReset,
}: {
  name: string;
  onBack: () => void;
  onReset: () => void;
}) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-lg px-5 pt-6 pb-16">
      <button type="button" onClick={onBack} className="text-sm font-bold text-primary">
        Back
      </button>
      <h1 className="mt-3 font-display text-4xl leading-tight text-ink">Why this works</h1>
      <div className="mt-4 space-y-4 text-base text-ink">
        <p>
          Queen Primer and the old Premier readers do not start with long stories. They start with words
          a child can win: two letters, then a family of three, then four, then five.
        </p>
        <p>
          Each day starts with a short revision, then uses the same five moves, so the child spends effort on the word, not on a new game.
          Look at it. Sound it. Spell it. Cover the line and write it. Read it in a sentence.
        </p>
        <p>
          Families do the speeding up. Once <span className="font-bold">at</span> is easy,{" "}
          <span className="font-bold">cat, hat, sat</span> are almost free. Blends such as{" "}
          <span className="font-bold">sh</span> and <span className="font-bold">st</span> are taught as one
          push, the way the mouth actually says them.
        </p>
        <p>
          Holiday routine for {name}: try two short sessions, morning revision, looking and sounding, then afternoon spelling, sentence writing and reading. Start with about 20 minutes per session, take breaks and continue later as needed. Sit beside them and let them press Hear it. Do not spell the word for them on the first try.
        </p>
        <p>
          The goal is to grow comfortable reading and writing the words in this book, from{" "}
          <span className="font-bold">am</span> to <span className="font-bold">write</span>, and copy a
          short line. That is a real start. Keep a little reading aloud together after day 30.
        </p>
      </div>
      <ol className="mt-6 space-y-3">
        {WEEKS.map((week) => (
          <li key={week.week} className="rounded-2xl bg-card px-4 py-3 shadow-sm">
            <p className="text-sm font-bold text-primary">Week {week.week}</p>
            <p className="font-display text-xl text-ink">{week.title}</p>
            <p className="text-sm text-muted">{week.blurb}</p>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-card px-4 text-sm font-bold text-ink"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Start the month over
      </button>
    </main>
  );
}

function WordBank({ progress, onBack }: { progress: Progress; onBack: () => void }) {
  const learned = DAYS.filter((day) => isDayDone(progress, day.day)).flatMap((day) =>
    day.words.map((word) => ({ ...word, day: day.day })),
  );
  const unique = new Map<string, (typeof learned)[number]>();
  for (const word of learned) {
    if (!unique.has(word.text)) unique.set(word.text, word);
  }
  const words = [...unique.values()];

  return (
    <main className="mx-auto min-h-screen w-full max-w-lg px-5 pt-6 pb-16">
      <button type="button" onClick={onBack} className="text-sm font-bold text-primary">
        Back
      </button>
      <h1 className="mt-3 font-display text-4xl text-ink">Word bank</h1>
      <p className="mt-2 text-base text-muted">
        {words.length === 0
          ? "Finish day 1 and the first words land here."
          : `${words.length} words ${progress.name} can read. Tap one to see it again.`}
      </p>
      {words.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-card px-5 py-8 text-center shadow-sm">
          <BookOpen className="mx-auto size-8 text-primary" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl text-ink">The pages are still blank</p>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-2">
          {words.map((word) => (
            <li key={word.text}>
              <button
                type="button"
                onClick={() => speak(word.text)}
                className="flex min-h-20 w-full flex-col items-start justify-center rounded-2xl bg-card px-3 py-3 text-left shadow-sm"
              >
                {word.icon ? (
                  <WordPicture icon={word.icon} className="mb-1 size-5 text-primary" />
                ) : null}
                <span className="font-display text-2xl text-ink">{word.text}</span>
                <span className="text-xs text-muted">Day {word.day}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
