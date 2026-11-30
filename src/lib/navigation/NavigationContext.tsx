'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { UserRole } from '../../data/mock/seedData';

const TIMELINE_STORAGE_KEY = 'olivagai_nav_timeline_v3';
const MAX_TIMELINE_ENTRIES = 40;

export interface NavHistoryEntry {
  seq: number;
  path: string;
}

interface NavTimeline {
  sid: string;
  entries: NavHistoryEntry[];
  cursor: number;
  nextSeq: number;
}

interface OliHistoryMarker {
  sid: string;
  seq: number;
}

function createSessionId(): string {
  return `oli_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeRoutePath(path: string): string {
  if (!path) return '/';
  const [clean] = path.split(/[?#]/);
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean.slice(0, -1) : clean;
}

export function stripRolePrefix(pathname: string): string {
  const normalized = normalizeRoutePath(pathname);
  const stripped = normalized.replace(/^\/(owner|staff|customer)(?=\/|$)/, '');
  return stripped || '/dashboard';
}

export function getRoleHintFromPathname(pathname: string): UserRole | null {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/owner' || normalized.startsWith('/owner/')) return 'owner';
  if (normalized === '/staff' || normalized.startsWith('/staff/')) return 'staff';
  if (normalized === '/customer' || normalized.startsWith('/customer/')) return 'customer';
  return null;
}

export function getContextualFallback(pathname: string, _role?: UserRole | null): string {
  const p = normalizeRoutePath(pathname);

  // Role-prefixed detail routes
  if (/^\/owner\/inventory\/.+/.test(p)) return '/owner/inventory';
  if (/^\/staff\/inventory\/.+/.test(p)) return '/staff/inventory';
  if (/^\/owner\/transactions\/.+/.test(p)) return '/owner/transactions';
  if (/^\/staff\/transactions\/.+/.test(p)) return '/staff/transactions';
  if (/^\/customer\/transactions\/.+/.test(p)) return '/customer/transactions';

  // Role-prefixed sub-pages -> Role's Dashboard (/dashboard renders role-matched dashboard)
  if (
    p === '/owner/inventory' ||
    p === '/owner/customers' ||
    p === '/owner/transactions' ||
    p === '/owner/voice' ||
    p === '/owner/intelligence' ||
    p === '/owner/billing' ||
    p === '/staff/billing' ||
    p === '/staff/voice' ||
    p === '/staff/inventory' ||
    p === '/staff/customers' ||
    p === '/staff/transactions' ||
    p === '/customer/transactions' ||
    p === '/customer/customers'
  ) {
    return '/dashboard';
  }

  // Canonical workspace detail routes
  if (/^\/inventory\/.+/.test(p)) return '/inventory';
  if (/^\/transactions\/.+/.test(p)) return '/transactions';

  // Canonical workspace sub-pages
  if (
    p === '/billing' ||
    p === '/voice' ||
    p === '/inventory' ||
    p === '/customers' ||
    p === '/transactions' ||
    p === '/intelligence'
  ) {
    return '/dashboard';
  }

  // Workspace dashboards -> Role selection
  if (
    p === '/dashboard' ||
    p === '/owner' ||
    p === '/owner/dashboard' ||
    p === '/staff' ||
    p === '/staff/dashboard' ||
    p === '/customer' ||
    p === '/customer/dashboard'
  ) {
    return '/roles';
  }

  // Auth & Role selection hierarchy
  if (p === '/roles') return '/login';
  if (p === '/signup' || p === '/forgot-password') return '/login';
  if (p === '/login') return '/';

  return '/';
}

function readTimeline(): NavTimeline | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(TIMELINE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NavTimeline>;
    if (
      typeof parsed.sid === 'string' &&
      Array.isArray(parsed.entries) &&
      typeof parsed.cursor === 'number' &&
      typeof parsed.nextSeq === 'number'
    ) {
      const validEntries = parsed.entries.filter(
        (e): e is NavHistoryEntry =>
          Boolean(e) && typeof e.seq === 'number' && typeof e.path === 'string'
      );
      if (validEntries.length === 0) return null;
      const safeCursor = Math.max(0, Math.min(validEntries.length - 1, parsed.cursor));
      return {
        sid: parsed.sid,
        entries: validEntries,
        cursor: safeCursor,
        nextSeq: Math.max(parsed.nextSeq, validEntries[validEntries.length - 1].seq + 1),
      };
    }
  } catch {
    // Ignore sessionStorage errors
  }
  return null;
}

function writeTimeline(timeline: NavTimeline): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(timeline));
  } catch {
    // Ignore sessionStorage quota or privacy errors
  }
}

function readHistoryMarker(): OliHistoryMarker | null {
  if (typeof window === 'undefined') return null;
  try {
    const state = window.history.state as { __oliNav?: unknown } | null;
    const marker = state?.__oliNav as Partial<OliHistoryMarker> | undefined;
    if (marker && typeof marker.sid === 'string' && typeof marker.seq === 'number') {
      return { sid: marker.sid, seq: marker.seq };
    }
  } catch {
    // Ignore history.state access issues
  }
  return null;
}

function stampHistoryMarker(marker: OliHistoryMarker): void {
  if (typeof window === 'undefined') return;
  try {
    const currentState =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, unknown>)
        : {};
    window.history.replaceState(
      {
        ...currentState,
        __oliNav: marker,
      },
      '',
      window.location.href
    );
  } catch {
    // Ignore replaceState errors in restricted environments
  }
}

export interface NavigationContextValue {
  pathname: string;
  canGoBack: boolean;
  previousRoute: string | null;
  entries: NavHistoryEntry[];
  cursor: number;
  navigate: (href: string) => void;
  replace: (href: string) => void;
  goBack: (explicitFallback?: string, role?: UserRole | null) => void;
  getFallbackRoute: (explicitFallback?: string, role?: UserRole | null) => string;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const rawPathname = usePathname();
  const pathname = normalizeRoutePath(rawPathname || '/');

  const [snapshot, setSnapshot] = useState<{
    entries: NavHistoryEntry[];
    cursor: number;
    canGoBack: boolean;
    previousRoute: string | null;
  }>({
    entries: [],
    cursor: 0,
    canGoBack: false,
    previousRoute: null,
  });

  const syncWithCurrentEntry = useCallback((currentPath: string) => {
    if (typeof window === 'undefined') return;

    const existingTimeline = readTimeline();
    const marker = readHistoryMarker();

    // Case 1: Current browser history entry is already stamped with our active tab session
    // (Happens on Browser Back, Browser Forward, router.back(), or full page refresh)
    if (existingTimeline && marker && marker.sid === existingTimeline.sid) {
      const foundIdx = existingTimeline.entries.findIndex((e) => e.seq === marker.seq);
      if (foundIdx >= 0) {
        const updatedEntries = existingTimeline.entries.map((entry, idx) =>
          idx === foundIdx ? { ...entry, path: currentPath } : entry
        );
        const nextTimeline: NavTimeline = {
          ...existingTimeline,
          entries: updatedEntries,
          cursor: foundIdx,
        };
        writeTimeline(nextTimeline);
        let distinctPrevIdx = foundIdx - 1;
        while (distinctPrevIdx >= 0 && nextTimeline.entries[distinctPrevIdx].path === currentPath) {
          distinctPrevIdx -= 1;
        }
        setSnapshot({
          entries: nextTimeline.entries,
          cursor: foundIdx,
          canGoBack: distinctPrevIdx >= 0,
          previousRoute: distinctPrevIdx >= 0 ? nextTimeline.entries[distinctPrevIdx].path : null,
        });
        return;
      }

      // Marker belongs to this session but fell outside trimmed window -> safely anchor here
      const anchoredTimeline: NavTimeline = {
        sid: existingTimeline.sid,
        entries: [{ seq: marker.seq, path: currentPath }],
        cursor: 0,
        nextSeq: Math.max(existingTimeline.nextSeq, marker.seq + 1),
      };
      writeTimeline(anchoredTimeline);
      setSnapshot({
        entries: anchoredTimeline.entries,
        cursor: 0,
        canGoBack: false,
        previousRoute: null,
      });
      return;
    }

    // Case 2: Unstamped history entry in an existing tab session -> new forward route push
    if (existingTimeline) {
      const branchBase = existingTimeline.entries.slice(0, existingTimeline.cursor + 1);
      const seq = existingTimeline.nextSeq;
      const combined = [...branchBase, { seq, path: currentPath }];
      const trimmed = combined.slice(-MAX_TIMELINE_ENTRIES);
      const nextCursor = trimmed.length - 1;

      const nextTimeline: NavTimeline = {
        sid: existingTimeline.sid,
        entries: trimmed,
        cursor: nextCursor,
        nextSeq: seq + 1,
      };
      stampHistoryMarker({ sid: nextTimeline.sid, seq });
      writeTimeline(nextTimeline);

      let distinctPrevIdx = nextCursor - 1;
      while (distinctPrevIdx >= 0 && nextTimeline.entries[distinctPrevIdx].path === currentPath) {
        distinctPrevIdx -= 1;
      }

      setSnapshot({
        entries: nextTimeline.entries,
        cursor: nextCursor,
        canGoBack: distinctPrevIdx >= 0,
        previousRoute: distinctPrevIdx >= 0 ? nextTimeline.entries[distinctPrevIdx].path : null,
      });
      return;
    }

    // Case 3: Fresh browser session / direct URL entry
    const sid = createSessionId();
    const initialTimeline: NavTimeline = {
      sid,
      entries: [{ seq: 1, path: currentPath }],
      cursor: 0,
      nextSeq: 2,
    };
    stampHistoryMarker({ sid, seq: 1 });
    writeTimeline(initialTimeline);
    setSnapshot({
      entries: initialTimeline.entries,
      cursor: 0,
      canGoBack: false,
      previousRoute: null,
    });
  }, []);

  useEffect(() => {
    syncWithCurrentEntry(pathname);
  }, [pathname, syncWithCurrentEntry]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      syncWithCurrentEntry(normalizeRoutePath(window.location.pathname || '/'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [syncWithCurrentEntry]);

  const navigate = useCallback(
    (href: string) => {
      const target = normalizeRoutePath(href);
      if (target === pathname) return;
      router.push(target);
    },
    [pathname, router]
  );

  const replace = useCallback(
    (href: string) => {
      const target = normalizeRoutePath(href);
      if (target === pathname) return;
      router.replace(target);
    },
    [pathname, router]
  );

  const getFallbackRoute = useCallback(
    (explicitFallback?: string, role?: UserRole | null) => {
      return explicitFallback
        ? normalizeRoutePath(explicitFallback)
        : getContextualFallback(pathname, role);
    },
    [pathname]
  );

  const goBack = useCallback(
    (explicitFallback?: string, role?: UserRole | null) => {
      const fallback = getFallbackRoute(explicitFallback, role);
      const timeline = readTimeline();
      const marker = readHistoryMarker();

      if (
        timeline &&
        marker &&
        marker.sid === timeline.sid &&
        timeline.cursor > 0 &&
        timeline.entries[timeline.cursor - 1]
      ) {
        let targetIdx = timeline.cursor - 1;
        while (targetIdx > 0 && timeline.entries[targetIdx].path === pathname) {
          targetIdx -= 1;
        }
        const delta = targetIdx - timeline.cursor;
        if (timeline.entries[targetIdx].path !== pathname) {
          if (delta === -1) {
            router.back();
          } else {
            window.history.go(delta);
          }
          return;
        }
      }

      if (pathname !== fallback) {
        router.push(fallback);
      } else if (pathname !== '/') {
        router.push('/');
      }
    },
    [getFallbackRoute, pathname, router]
  );

  const value = useMemo<NavigationContextValue>(
    () => ({
      pathname,
      canGoBack: snapshot.canGoBack,
      previousRoute: snapshot.previousRoute,
      entries: snapshot.entries,
      cursor: snapshot.cursor,
      navigate,
      replace,
      goBack,
      getFallbackRoute,
    }),
    [snapshot, pathname, navigate, replace, goBack, getFallbackRoute]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
};

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used inside NavigationProvider');
  }
  return ctx;
}
