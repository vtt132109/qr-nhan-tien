import { describe, expect, it } from 'vitest';
import { formatVnd, groupDigits, maskAccountNumber } from './format';

describe('groupDigits', () => {
  it('groups thousands with Vietnamese separators', () => {
    expect(groupDigits('50000')).toBe('50.000');
    expect(groupDigits('1000000000000')).toBe('1.000.000.000.000');
  });

  it('handles an empty value', () => {
    expect(groupDigits('')).toBe('');
  });
});

describe('formatVnd', () => {
  it('appends the currency suffix', () => {
    expect(formatVnd(50000)).toBe('50.000 đ');
  });
});

describe('maskAccountNumber', () => {
  it('keeps only the last four characters', () => {
    expect(maskAccountNumber('0011001234567')).toBe('•••• 4567');
  });

  it('does not mask very short accounts', () => {
    expect(maskAccountNumber('123')).toBe('123');
  });
});
