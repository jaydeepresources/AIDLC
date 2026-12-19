import { describe, expect, it } from 'vitest';
import {
  formatDaysUntilExpiry,
  getDaysUntilExpiry,
  parseIsoDateUtc,
} from '../../src/utils/dates';

describe('date helpers', () => {
  it('parses valid ISO dates and rejects invalid calendar dates', () => {
    const valid = parseIsoDateUtc('2026-12-19');
    expect(valid).not.toBeNull();
    expect(valid?.getUTCFullYear()).toBe(2026);

    expect(parseIsoDateUtc('2025-02-29')).toBeNull();
    expect(parseIsoDateUtc('2026-13-01')).toBeNull();
    expect(parseIsoDateUtc('not-a-date')).toBeNull();
  });

  it('computes exact calendar days until expiry', () => {
    expect(getDaysUntilExpiry('2026-12-19', '2026-12-19')).toBe(0);
    expect(getDaysUntilExpiry('2027-01-18', '2026-12-19')).toBe(30);
    expect(getDaysUntilExpiry('2026-12-18', '2026-12-19')).toBe(-1);
    expect(getDaysUntilExpiry(null, '2026-12-19')).toBeNull();
  });

  it('formats days until expiry across all lifecycle states', () => {
    expect(
      formatDaysUntilExpiry('2027-01-18', 'Expiring Soon', '2026-12-19'),
    ).toBe('30 days left');
    expect(
      formatDaysUntilExpiry('2026-12-20', 'Expiring Soon', '2026-12-19'),
    ).toBe('1 day left');
    expect(
      formatDaysUntilExpiry('2026-12-19', 'Expiring Soon', '2026-12-19'),
    ).toBe('Expires today');
    expect(
      formatDaysUntilExpiry('2026-12-18', 'Expired', '2026-12-19'),
    ).toBe('1 day overdue');
    expect(
      formatDaysUntilExpiry('2027-06-01', 'Expired', '2026-12-19'),
    ).toBe('Manually expired');
    expect(formatDaysUntilExpiry(null, 'In Progress', '2026-12-19')).toBe(
      'No expiration',
    );
    expect(formatDaysUntilExpiry(null, 'Expired', '2026-12-19')).toBe(
      'Manually expired',
    );
  });
});
