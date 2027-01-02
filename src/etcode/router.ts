import { useSyncExternalStore } from 'react';

/** Etcode used expo-router. Inside Pregled it is one tab, so this small stack does the same with the same calls. */
export type Path = '/' | '/project' | '/model' | '/changes' | '/settings' | '/personal';
let stack: Path[] = [];
const listeners = new Set<() => void>();
const set = (next: Path[]) => {
  stack = next;
  listeners.forEach((listener) => listener());
};

export const router = {
  push: (path: Path) => set([...stack, path]),
  replace: (path: Path) => set([...stack.slice(0, -1), path]),
  dismissTo: (path: Path) => set(path === '/' ? [] : [path]),
  /** Returns false when there is nothing to go back to. */
  back: (): boolean => {
    if (!stack.length) return false;
    set(stack.slice(0, -1));
    return true;
  },
};

const current = (): Path => stack[stack.length - 1] ?? '/';
export const usePath = (): Path =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }, current, current);
