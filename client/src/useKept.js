import { useState, useSyncExternalStore } from "react";

// Lives as long as the app is open: not saved, so a refresh empties it
let current = new Map();
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Like useState, but the value is still there when the component leaves the page and comes back.
// It can also be set in between, e.g. when a request started by the component finishes.
export function useKept(key, initial) {
  // A component sticks to one store, so a search still running after clearKept() can't fill the new one
  const [store] = useState(() => {
    if (!current.has(key)) current.set(key, initial);
    return current;
  });
  const value = useSyncExternalStore(subscribe, () => store.get(key));

  function set(next) {
    store.set(key, typeof next === "function" ? next(store.get(key)) : next);
    listeners.forEach((listener) => listener());
  }
  return [value, set];
}

// Forget everything; components pick it up when they next mount
export function clearKept() {
  current = new Map();
}
