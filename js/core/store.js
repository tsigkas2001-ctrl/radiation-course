// Αποθήκευση προόδου στο localStorage. Αν δεν είναι διαθέσιμο, δουλεύει στη μνήμη.
const KEY = 'radiation-course-v1';
let mem = { done: {}, data: {}, visited: {} };
const listeners = new Set();

try {
  const raw = localStorage.getItem(KEY);
  if (raw) mem = { done: {}, data: {}, visited: {}, ...JSON.parse(raw) };
} catch (_) { /* αγνοούμε */ }

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (_) { /* αγνοούμε */ }
  listeners.forEach((fn) => fn());
}

export const store = {
  isDone: (id) => !!mem.done[id],
  mark(id) {
    if (mem.done[id]) return;
    mem.done[id] = Date.now();
    persist();
  },
  visit(id) {
    if (mem.visited[id]) return;
    mem.visited[id] = Date.now();
    persist();
  },
  isVisited: (id) => !!mem.visited[id],
  get: (key, fallback) => (key in mem.data ? mem.data[key] : fallback),
  set(key, value) {
    mem.data[key] = value;
    persist();
  },
  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  reset() {
    mem = { done: {}, data: {}, visited: {} };
    persist();
  },
};
