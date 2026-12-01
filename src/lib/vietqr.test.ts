import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  buildVietQrPayload,
  crc16,
  normalizeAccountName,
  normalizeAccountNumber,
  sanitizeMemo,
} from './vietqr';

const ACCOUNT = '0011001234567';

function decodeQr(payload: string): string {
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const scale = 6;
  const margin = 4;
  const size = qr.modules.size + margin * 2;
  const width = size * scale;
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);

  for (let row = 0; row < qr.modules.size; row += 1) {
    for (let col = 0; col < qr.modules.size; col += 1) {
      if (!qr.modules.get(row, col)) continue;
      for (let dy = 0; dy < scale; dy += 1) {
        for (let dx = 0; dx < scale; dx += 1) {
          const x = (margin + col) * scale + dx;
          const y = (margin + row) * scale + dy;
          const offset = (y * width + x) * 4;
          pixels[offset] = 0;
          pixels[offset + 1] = 0;
          pixels[offset + 2] = 0;
        }
      }
    }
  }

  const decoded = jsQR(pixels, width, width);
  if (!decoded) throw new Error('jsQR could not decode the generated image');
  return decoded.data;
}

describe('crc16', () => {
  it('matches the CRC-16/CCITT-FALSE check value', () => {
    expect(crc16('123456789')).toBe('29B1');
  });
});

describe('buildVietQrPayload', () => {
  it('builds the expected dynamic VietQR for a 50.000 VND transfer', () => {
    expect(
      buildVietQrPayload({
        accountNumber: ACCOUNT,
        amount: 50000,
        memo: 'an com',
      }),
    ).toBe(
      '00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA53037045405500005802VN62100806an com63049DDC',
    );
  });

  it('builds the expected static QR without an amount', () => {
    expect(
      buildVietQrPayload({
        accountNumber: ACCOUNT,
        memo: 'an com',
      }),
    ).toBe(
      '00020101021138570010A00000072701270006970436011300110012345670208QRIBFTTA53037045802VN62100806an com6304D15D',
    );
  });

  it('marks the payload as dynamic only when an amount is present', () => {
    const dynamic = buildVietQrPayload({ accountNumber: ACCOUNT, amount: 50000 });
    const staticQr = buildVietQrPayload({ accountNumber: ACCOUNT });

    expect(dynamic.slice(0, 10)).toBe('0002010102');
    expect(dynamic).toContain('010212');
    expect(dynamic).toContain('540550000');

    expect(staticQr).toContain('010211');
    expect(staticQr).not.toContain('5405');
  });

  it('keeps leading zeroes in the account number', () => {
    const payload = buildVietQrPayload({ accountNumber: '000123', amount: 10000 });
    expect(normalizeAccountNumber('000123')).toBe('000123');
    expect(payload).toContain('0106000123');
  });

  it('omits the purpose field when the memo is empty after sanitizing', () => {
    const payload = buildVietQrPayload({ accountNumber: ACCOUNT, amount: 20000, memo: '🎉' });
    expect(payload).not.toMatch(/62\d{2}08/);
    expect(payload.slice(-8, -4)).toBe('6304');
    expect(crc16(payload.slice(0, -4))).toBe(payload.slice(-4));
  });

  it('rejects invalid accounts, amounts and bank codes', () => {
    expect(() => buildVietQrPayload({ accountNumber: '12' })).toThrow();
    expect(() => buildVietQrPayload({ accountNumber: '0011@0012' })).toThrow();
    expect(() => buildVietQrPayload({ accountNumber: ACCOUNT, amount: 0 })).toThrow();
    expect(() => buildVietQrPayload({ accountNumber: ACCOUNT, amount: 10.5 })).toThrow();
    expect(() => buildVietQrPayload({ accountNumber: ACCOUNT, bankBin: '123' })).toThrow();
  });

  it('produces a QR image that decodes back to the same payload', () => {
    const payload = buildVietQrPayload({
      accountNumber: ACCOUNT,
      amount: 125000,
      memo: 'tra sua',
    });
    expect(decodeQr(payload)).toBe(payload);
  });

  it('produces a decodable static QR too', () => {
    const payload = buildVietQrPayload({ accountNumber: ACCOUNT, memo: 'ung ho' });
    expect(decodeQr(payload)).toBe(payload);
  });
});

describe('sanitizeMemo', () => {
  it('removes Vietnamese tones and emoji', () => {
    expect(sanitizeMemo('Ăn cơm 🍚')).toBe('An com');
  });

  it('collapses whitespace and trims', () => {
    expect(sanitizeMemo('  nhiều   dấu  ')).toBe('nhieu dau');
  });

  it('drops punctuation and keeps letters, digits and spaces', () => {
    expect(sanitizeMemo('DH-123, giao lúc 8h!')).toBe('DH 123 giao luc 8h');
  });

  it('caps the memo at 25 characters', () => {
    expect(sanitizeMemo('a'.repeat(40))).toHaveLength(25);
  });
});

describe('normalizers', () => {
  it('uppercases and strips tones from account names', () => {
    expect(normalizeAccountName('Nguyễn Văn A')).toBe('NGUYEN VAN A');
    expect(normalizeAccountName('Đỗ Thị Bình')).toBe('DO THI BINH');
  });

  it('removes separators but preserves leading zeroes in the account number', () => {
    expect(normalizeAccountNumber(' 0011 0012.345-67 ')).toBe('0011001234567');
  });
});
