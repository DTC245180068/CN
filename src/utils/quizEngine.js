export const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function cloneDeep(x) {
  return JSON.parse(JSON.stringify(x));
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createEmptyAnswer(q) {
  if (q.type === 'single' || q.type === 'multi') return [];
  if (q.type === 'tfset') return q.statements.map(() => null);
  if (q.type === 'drag_pairs') return {};
  if (q.type === 'drag_groups') {
    const obj = {};
    Object.keys(q.groups).forEach((g) => {
      obj[g] = [];
    });
    return obj;
  }
  return null;
}

export function prepareQuizSession(bank, shuffleAll = true) {
  let work = cloneDeep(bank);
  if (shuffleAll) {
    work = shuffle(work);
  }
  work.forEach((q) => {
    if (Array.isArray(q.options)) {
      q.options = shuffle(q.options);
    }
    if (q.type === 'drag_pairs') {
      const entries = Object.entries(q.pairs);
      q.__prompts = shuffle(entries.map(([k]) => k));
      q.__options = shuffle(entries.map(([, v]) => v));
      q.__extras = q.extras ? shuffle(q.extras) : [];
      q.__pool = shuffle([...q.__options, ...q.__extras]);
    }
    if (q.type === 'drag_groups') {
      q.__items = shuffle(q.items);
      q.__groupNames = Object.keys(q.groups);
    }
  });
  return work;
}

export function hasAnswer(q, user) {
  if (!user) return false;
  if (q.type === 'single' || q.type === 'multi') {
    return Array.isArray(user) && user.length > 0;
  }
  if (q.type === 'tfset') {
    return Array.isArray(user) && user.some((x) => x !== null);
  }
  if (q.type === 'drag_pairs') {
    return typeof user === 'object' && Object.values(user).some((val) => Boolean(val));
  }
  if (q.type === 'drag_groups') {
    return (
      typeof user === 'object' &&
      Object.values(user).some((arr) => Array.isArray(arr) && arr.length > 0)
    );
  }
  return false;
}

export function isCorrect(q, ans) {
  if (!ans) return false;
  if (q.type === 'single' || q.type === 'multi') {
    return (
      Array.isArray(ans) &&
      ans.length === q.answer.length &&
      ans.every((a) => q.answer.includes(a))
    );
  }
  if (q.type === 'tfset') {
    return Array.isArray(ans) && ans.every((a, i) => a === q.statements[i].answer);
  }
  if (q.type === 'drag_pairs') {
    return Object.entries(q.pairs).every(
      ([prompt, expected]) => ans[prompt] === expected
    );
  }
  if (q.type === 'drag_groups') {
    return Object.entries(q.groups).every(
      ([g, arr]) =>
        Array.isArray(ans[g]) &&
        arr.every((item) => ans[g].includes(item)) &&
        ans[g].length === arr.length
    );
  }
  return false;
}

export function getQuestionTypeLabel(q) {
  if (q.type === 'single') return 'Chọn 1 đáp án';
  if (q.type === 'multi') return 'Chọn nhiều đáp án';
  if (q.type === 'tfset') return 'Đúng / Sai';
  if (q.type === 'drag_pairs') return 'Ghép cặp / Điền từ';
  if (q.type === 'drag_groups') return 'Phân nhóm';
  return 'Trắc nghiệm';
}

export function getScoreStorageKey(lessonId) {
  return `lsd_score_bai_${lessonId}`;
}

export function loadSavedScore(lessonId) {
  try {
    const raw = localStorage.getItem(getScoreStorageKey(lessonId));
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data && typeof data.score === 'number') return data;
  } catch (e) {
    // ignore storage errors
  }
  return null;
}

export function saveLessonScore(lessonId, correct, total, pct) {
  try {
    localStorage.setItem(
      getScoreStorageKey(lessonId),
      JSON.stringify({ score: correct, total, pct, time: Date.now() })
    );
  } catch (e) {
    // ignore storage errors
  }
}

export function clearAllScores(lessonIds = [1, 2, 3, 4, 5, 6]) {
  try {
    lessonIds.forEach((id) => localStorage.removeItem(getScoreStorageKey(id)));
  } catch (e) {
    // ignore storage errors
  }
}

