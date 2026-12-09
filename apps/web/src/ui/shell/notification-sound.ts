import { useCallback, useEffect, useRef, useState } from 'react';

type Arrival = { id: string; createdAt: string };

// The API orders newest first, then by descending ID for timestamp ties.
// Keep only the newest timestamp's IDs, even when marking read empties the page.
export class NotificationArrivals {
  private initialized = false;
  private newest = -Infinity;
  private ids = new Set<string>();
  private unseenThrough: string | undefined;

  observe(rows: readonly Arrival[], hasMore: boolean): boolean {
    const latest = rows[0];
    let arrived = false;
    if (latest) {
      const timestamp = Date.parse(latest.createdAt);
      if (timestamp >= this.newest) {
        if (timestamp > this.newest) {
          arrived = true;
          this.newest = timestamp;
          this.ids.clear();
          this.unseenThrough = undefined;
        }
        for (const row of rows) {
          if (Date.parse(row.createdAt) !== timestamp) break;
          if (!this.ids.has(row.id) && (!this.unseenThrough || row.id > this.unseenThrough)) {
            arrived = true;
          }
          this.ids.add(row.id);
        }
        const last = rows[rows.length - 1];
        // Older tied IDs beyond the page can surface after a read.
        if (hasMore && last && Date.parse(last.createdAt) === timestamp) {
          if (!this.unseenThrough || last.id > this.unseenThrough) this.unseenThrough = last.id;
        }
      }
    }
    const notify = this.initialized && arrived;
    this.initialized = true;
    return notify;
  }
}

export function playNotificationChime(context: AudioContext) {
  if (context.state !== 'running') return;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  const start = context.currentTime;
  oscillator.frequency.value = 660;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.045, start + 0.012);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.21);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.onended = () => {
    oscillator.disconnect();
    volume.disconnect();
  };
  oscillator.start(start);
  oscillator.stop(start + 0.22);
}

export function useNotificationSound(userId?: string) {
  const key = userId ? 'hireme.notification-sound.' + userId : null;
  const [enabled, setEnabled] = useState(() => {
    try {
      return !!key && localStorage.getItem(key) === 'on';
    } catch {
      return false;
    }
  });
  const audio = useRef<AudioContext | null>(null);

  const unlock = useCallback(() => {
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      if (context.state !== 'running') void context.resume().catch(() => {});
    } catch {
      // Audio support or output may be unavailable. The visual bell still works.
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    // A saved preference still needs a fresh user gesture after a page reload.
    document.addEventListener('click', unlock, true);
    return () => {
      document.removeEventListener('click', unlock, true);
      const context = audio.current;
      audio.current = null;
      if (context) void context.close().catch(() => {});
    };
  }, [enabled, unlock]);

  function toggle() {
    if (!enabled) unlock();
    setEnabled(!enabled);
    try {
      if (key) localStorage.setItem(key, enabled ? 'off' : 'on');
    } catch {
      // The setting still applies for the current session.
    }
  }

  const play = useCallback(() => {
    if (audio.current) playNotificationChime(audio.current);
  }, []);
  const playIncoming = useCallback(
    (marker: string) => {
      if (!key) return;
      const receipt = key + '.last-message';
      const claim = () => {
        if (
          !audio.current ||
          audio.current.state !== 'running' ||
          document.visibilityState === 'hidden'
        )
          return;
        try {
          if (
            localStorage.getItem(key) === 'off' ||
            (localStorage.getItem(receipt) ?? '') >= marker
          )
            return;
          localStorage.setItem(receipt, marker);
        } catch {
          /* In-memory arrival tracking still deduplicates within the tab. */
        }
        play();
      };
      if (navigator.locks) void navigator.locks.request(receipt, claim).catch(() => {});
      else claim();
    },
    [key, play],
  );

  useEffect(() => {
    if (!key) return;
    const sync = (event: StorageEvent) => {
      if (event.key === key) setEnabled(event.newValue === 'on');
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);
  return { enabled, play, toggle, playIncoming };
}
