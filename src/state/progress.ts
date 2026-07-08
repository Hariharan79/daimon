"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProgressState {
  sectionsSeen: Record<string, string[]>;
  completed: Record<string, boolean>;
  lastVisited?: string;
  markSectionSeen: (lessonId: string, sectionId: string) => void;
  markComplete: (lessonId: string) => void;
  setLastVisited: (href: string) => void;
  resetProgress: () => void;
}

export const EMPTY_SECTIONS_SEEN: readonly string[] = Object.freeze([]);

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      sectionsSeen: {},
      completed: {},
      lastVisited: undefined,
      markSectionSeen: (lessonId, sectionId) =>
        set((state) => {
          const current = state.sectionsSeen[lessonId] ?? EMPTY_SECTIONS_SEEN;
          if (current.includes(sectionId)) {
            return state;
          }
          const seen = new Set(current);
          seen.add(sectionId);
          return { sectionsSeen: { ...state.sectionsSeen, [lessonId]: [...seen] } };
        }),
      markComplete: (lessonId) =>
        set((state) => ({ completed: { ...state.completed, [lessonId]: true } })),
      setLastVisited: (lastVisited) => set({ lastVisited }),
      resetProgress: () => set({ sectionsSeen: {}, completed: {}, lastVisited: undefined }),
    }),
    { name: "why-axis-progress" },
  ),
);
