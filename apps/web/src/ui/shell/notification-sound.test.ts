import { describe, expect, it } from 'vitest';
import { NotificationArrivals } from './notification-sound.js';

const row = (id: string, second: number) => ({
  id,
  createdAt: new Date(second * 1000).toISOString(),
});

describe('bell arrivals', () => {
  it('baselines old rows, signals a new batch even at the same count, and ignores repeats', () => {
    const feed = new NotificationArrivals();
    expect(feed.observe([row('b', 2), row('a', 1)], false)).toBe(false);
    expect(feed.observe([row('d', 3), row('c', 3)], false)).toBe(true);
    expect(feed.observe([row('d', 3), row('c', 3)], false)).toBe(false);
    expect(feed.observe([], false)).toBe(false);
    expect(feed.observe([row('c', 3), row('b', 2)], false)).toBe(false);
    expect(feed.observe([row('e', 3), row('c', 3)], false)).toBe(true);
  });

  it('ignores unobserved older rows revealed by reading a truncated timestamp group', () => {
    const feed = new NotificationArrivals();
    expect(feed.observe([row('d', 2), row('c', 2)], true)).toBe(false);
    expect(feed.observe([row('b', 2), row('a', 2)], false)).toBe(false);
  });
});
