export type DayResult = {
  stars: 1 | 2 | 3;
  misses: number;
  completedAt: string;
};

export type LessonStep = "revision" | "look" | "blend" | "spell" | "write" | "read";
export type LessonCheckpoint = { step: LessonStep; misses: number };

export type Progress = {
  name: string;
  results: Record<string, DayResult>;
  checkpoints?: Record<string, LessonCheckpoint>;
};

export const PROGRESS_KEY = "star-primer-progress";

export const emptyProgress = (): Progress => ({ name: "", results: {} });

export function loadProgress(): Progress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Progress;
    if (!parsed || typeof parsed !== "object" || typeof parsed.results !== "object") {
      return emptyProgress();
    }
    return {
      name: typeof parsed.name === "string" ? parsed.name.slice(0, 24) : "",
      results: parsed.results ?? {},
      checkpoints: parsed.checkpoints && typeof parsed.checkpoints === "object" ? parsed.checkpoints : {},
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: Progress) {
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function isDayDone(progress: Progress, day: number) {
  return Boolean(progress.results[String(day)]);
}

export function isDayOpen(progress: Progress, day: number) {
  if (day <= 1) return true;
  return isDayDone(progress, day - 1);
}

export function nextDay(progress: Progress) {
  for (let day = 1; day <= 30; day += 1) {
    if (!isDayDone(progress, day)) return day;
  }
  return 30;
}

export function starsFor(misses: number): 1 | 2 | 3 {
  if (misses <= 0) return 3;
  if (misses <= 3) return 2;
  return 1;
}

export function totalStars(progress: Progress) {
  return Object.values(progress.results).reduce((sum, result) => sum + result.stars, 0);
}
