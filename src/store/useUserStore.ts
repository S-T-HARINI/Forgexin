import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  favorites: string[];
  recentlyViewed: string[];
  completedLessons: string[];
  quizScores: Record<string, number>;
  completedAssemblies: string[];
  componentIdHighScore: number;

  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  recordVisit: (slug: string) => void;
  markLessonCompleted: (lessonId: string) => void;
  recordQuizScore: (quizId: string, pct: number) => void;
  markAssemblyCompleted: (slug: string) => void;
  updateComponentIdHighScore: (score: number) => void;
  clearHistory: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      favorites: ['planetary-gearbox', 'four-stroke-ic-engine'],
      recentlyViewed: [],
      completedLessons: [],
      quizScores: {},
      completedAssemblies: [],
      componentIdHighScore: 0,

      toggleFavorite: (slug) =>
        set((s) => ({
          favorites: s.favorites.includes(slug)
            ? s.favorites.filter((item) => item !== slug)
            : [...s.favorites, slug],
        })),

      isFavorite: (slug) => get().favorites.includes(slug),

      recordVisit: (slug) =>
        set((s) => {
          const filtered = s.recentlyViewed.filter((item) => item !== slug);
          return {
            recentlyViewed: [slug, ...filtered].slice(0, 12),
          };
        }),

      markLessonCompleted: (lessonId) =>
        set((s) => ({
          completedLessons: s.completedLessons.includes(lessonId)
            ? s.completedLessons
            : [...s.completedLessons, lessonId],
        })),

      recordQuizScore: (quizId, pct) =>
        set((s) => ({
          quizScores: {
            ...s.quizScores,
            [quizId]: Math.max(s.quizScores[quizId] ?? 0, pct),
          },
        })),

      markAssemblyCompleted: (slug) =>
        set((s) => ({
          completedAssemblies: s.completedAssemblies.includes(slug)
            ? s.completedAssemblies
            : [...s.completedAssemblies, slug],
        })),

      updateComponentIdHighScore: (score) =>
        set((s) => ({
          componentIdHighScore: Math.max(s.componentIdHighScore, score),
        })),

      clearHistory: () => set({ recentlyViewed: [] }),
    }),
    {
      name: 'forgexin-user-storage-v1',
    }
  )
);
