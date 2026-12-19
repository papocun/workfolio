'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  isTransitioning: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'theme';
const LEGACY_STORAGE_KEY = 'workfolio-theme';

// Theme neutral surface colors
const DARK_SURFACE = '#000000';
const LIGHT_SURFACE = '#FAF9F6';

// Helper to synchronize all DOM theme surfaces synchronously
const applyThemeToDOM = (targetTheme: Theme) => {
  if (typeof document === 'undefined') return;
  const isDark = targetTheme === 'dark';
  const root = document.documentElement;

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.setAttribute('data-theme', targetTheme);
  root.style.backgroundColor = isDark ? DARK_SURFACE : LIGHT_SURFACE;
  root.style.colorScheme = isDark ? 'dark' : 'light';

  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', isDark ? DARK_SURFACE : LIGHT_SURFACE);
  }
};

// Length of the circular reveal that spreads the new theme out from the toggle.
const REVEAL_MS = 550;

// Where the reveal starts: the last pointer press if it was just now (a click on
// any toggle), else the focused control (keyboard), else the viewport centre.
let lastPointer: { x: number; y: number; at: number } | null = null;
function revealOrigin(): { x: number; y: number } {
  if (lastPointer && performance.now() - lastPointer.at < 1_000) return lastPointer;
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) {
    const r = active.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Start with the SSR default so hydration matches; the effect below syncs to the real DOM theme.
  const [theme, setThemeState] = useState<Theme>('light');
  useEffect(() => {
    setThemeState(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const isTransitioningRef = useRef<boolean>(false);

  // The blocking head script has already selected and applied the initial theme.
  // Keep separate tabs in sync when a user changes their saved preference.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== LEGACY_STORAGE_KEY) return;

      const nextTheme: Theme = event.newValue === 'dark' ? 'dark' : 'light';
      setThemeState(nextTheme);
      applyThemeToDOM(nextTheme);
    };

    window.addEventListener('storage', handleStorage);

    const handlePointerDown = (e: PointerEvent) => {
      lastPointer = { x: e.clientX, y: e.clientY, at: performance.now() };
    };
    document.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });

    // Safely remove initial load transition blocker after first paint
    const frameId = requestAnimationFrame(() => {
      document.documentElement.classList.remove('no-theme-transition');
    });

    return () => {
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      cancelAnimationFrame(frameId);
    };
  }, []);

  const executeImmediateThemeChange = useCallback((nextTheme: Theme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('no-theme-transition');
    }

    setThemeState(nextTheme);
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
      localStorage.setItem(LEGACY_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors
    }

    applyThemeToDOM(nextTheme);

    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove('no-theme-transition');
      });
    }
  }, []);

  const setTheme = useCallback(
    (targetTheme: Theme) => {
      if (targetTheme === theme) return;
      if (isTransitioningRef.current) return; // Prevent overlapping transitions

      // Check prefers-reduced-motion
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Check if browser supports View Transition API
      const supportsViewTransition =
        typeof document !== 'undefined' &&
        'startViewTransition' in document &&
        typeof document.startViewTransition === 'function';

      // Fallback immediately if reduced motion is preferred or View Transition is unsupported
      if (prefersReducedMotion || !supportsViewTransition) {
        executeImmediateThemeChange(targetTheme);
        return;
      }

      // Skip View Transition entirely on mobile — the snapshot capture cycle
      // briefly replaces the real DOM with pseudo-elements, which causes the
      // sticky navbar to blink/move even when animation: none is set in CSS.
      // On mobile we always do an instant class-swap with no snapshot at all.
      const isMobile =
        typeof window !== 'undefined' && window.innerWidth < 640;
      if (isMobile) {
        executeImmediateThemeChange(targetTheme);
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      try {
        // Temporarily disable component-level transitions so the new DOM snapshot renders cleanly
        document.documentElement.classList.add('theme-transitioning');

        // Circle grows from the toggle until it covers the farthest corner.
        const { x, y } = revealOrigin();
        const radius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = document.startViewTransition(() => {
          applyThemeToDOM(targetTheme);

          // Force synchronous React state commit so new tree renders immediately into snapshot
          flushSync(() => {
            setThemeState(targetTheme);
          });

          try {
            localStorage.setItem(STORAGE_KEY, targetTheme);
            localStorage.setItem(LEGACY_STORAGE_KEY, targetTheme);
          } catch {
            // Ignore storage errors
          }
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${radius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: REVEAL_MS,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Transition skipped: the theme is already applied.
          });

        const cleanup = () => {
          document.documentElement.classList.remove('theme-transitioning');
          isTransitioningRef.current = false;
          setIsTransitioning(false);
        };

        // Browsers can leave `finished` unresolved when a tab is backgrounded.
        // Never leave the control disabled in that case.
        const timeoutId = window.setTimeout(cleanup, REVEAL_MS + 1_000);
        transition.finished.then(
          () => {
            window.clearTimeout(timeoutId);
            cleanup();
          },
          () => {
            window.clearTimeout(timeoutId);
            cleanup();
          }
        );
      } catch {
        // Safe fallback if startViewTransition throws unexpectedly
        executeImmediateThemeChange(targetTheme);
        document.documentElement.classList.remove('theme-transitioning');
        isTransitioningRef.current = false;
        setIsTransitioning(false);
      }
    },
    [theme, executeImmediateThemeChange]
  );

  const toggleTheme = useCallback(() => {
    const isCurrentlyDark =
      typeof document !== 'undefined'
        ? document.documentElement.classList.contains('dark')
        : theme === 'dark';
    const next: Theme = isCurrentlyDark ? 'light' : 'dark';
    setTheme(next);
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        isTransitioning,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
