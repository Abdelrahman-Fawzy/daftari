/**
 * Saved study records. Same keys and field names as the old app:
 *   scfg          StudyConfig
 *   sp-<id>       StudyPlan
 *   ss-<id>       StudySession
 *   ex-<id>       Exam
 *   sv-<id>       LooseLesson (a lesson to review, without a plan)
 *   pomo          Pomodoro (only while a timer runs)
 *   slast         { v: "<planKey>|<phaseId>" } the last thing studied (pre-selects the dropdown)
 */

/** Old SC(): `daily` is minutes per day, `days` is study days per week. */
export interface StudyConfig {
  daily: number;
  days: number;
}

export interface StudyResource {
  /** title */
  t: string;
  /** url */
  u: string;
}

export interface StudyLesson {
  id: string;
  n: string;
  /** Day key it was finished, '' when not done. */
  done: string;
  /** How many reviews were done (0..4). */
  rv: number;
  /** Day key of the last review, '' when none. */
  rd: string;
}

export interface StudyPhase {
  id: string;
  n: string;
  /** Planned hours, 2.25 = ساعتين و١٥ دقيقة. */
  h: number;
  res?: StudyResource[];
  lessons?: StudyLesson[];
}

export interface StudyPlan {
  k: string;
  name: string;
  /** Optional deadline (day key) or ''. */
  due: string;
  t?: number;
  phases?: StudyPhase[];
}

export interface StudySession {
  k: string;
  t?: number;
  date: string;
  min: number;
  /** Plan key, '' for general study. */
  plan: string;
  /** Phase id, ''. */
  ph: string;
  note?: string;
}

export interface ExamScore {
  d: string;
  s: number;
}

export interface Exam {
  k: string;
  name: string;
  date: string;
  scores?: ExamScore[];
  t?: number;
}

export interface Pomodoro {
  k?: string;
  plan: string;
  ph: string;
  mode: 'work' | 'break';
  /** Length in minutes. */
  len: number;
  /** End time (ms). */
  end: number;
  /** While paused: the remaining ms. null/undefined when running. */
  pause?: number | null;
}

/** A lesson added to the reviews alone, without a plan. */
export interface LooseLesson extends StudyLesson {
  k: string;
}

/** A lesson waiting for its next review. */
export interface ReviewItem {
  id: string;
  lesson: StudyLesson;
  /** "<plan> · <phase>", '' for a lesson without a plan */
  from: string;
  inPlan?: { plan: string; phase: string; index: number };
  next: Date;
}
