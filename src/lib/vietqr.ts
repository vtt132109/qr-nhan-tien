export const VCB_BIN = '970436';
export const MEMO_MAX_LENGTH = 25;
export const AMOUNT_MAX_DIGITS = 13;
export const ACCOUNT_NUMBER_MAX_LENGTH = 25;
export const ACCOUNT_NAME_MAX_LENGTH = 50;

const CRC_TABLE = (() => {
  const table = new Uint16Array(256);
  for (let n = 0; n < 256; n += 1) {
    let crc = 0;
    let c = n << 8;
    for (let i = 0; i < 8; i += 1) {
      crc = ((crc ^ c) & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) : crc << 1;
      c <<= 1;
    }
    table[n] = crc & 0xffff;
  }
  return table;
})();

/** CRC-16/CCITT-FALSE, the checksum NAPAS 247 uses for the last field of the QR. */
export function crc16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc = ((crc << 8) ^ CRC_TABLE[((crc >> 8) ^ input.charCodeAt(i)) & 0xff]) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(id: string, value: string): string {
  if (value.length > 99) {
    throw new Error(`Trường ${id} vượt quá 99 ký tự.`);
  }
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

/** Bỏ dấu tiếng Việt nhưng giữ nguyên chữ cái. */
export function stripDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/** Nội dung chuyển khoản: chỉ chữ, số và khoảng trắng; tối đa 25 ký tự. */
export function sanitizeMemo(input: string, maxLength = MEMO_MAX_LENGTH): string {
  return stripDiacritics(input)
    .replace(/[^a-zA-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trimEnd();
}

/** Tên chủ tài khoản: chữ in hoa, không dấu, không số/ký tự đặc biệt. */
export function normalizeAccountName(input: string): string {
  return stripDiacritics(input)
    .toUpperCase()
    .replace(/[^A-Z ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, ACCOUNT_NAME_MAX_LENGTH)
    .trimEnd();
}

/** Số tài khoản: bỏ khoảng trắng, dấu chấm, gạch nối; giữ nguyên số 0 đầu. */
export function normalizeAccountNumber(input: string): string {
  return input.replace(/[\s.-]/g, '').toUpperCase();
}

export function isValidAccountNumber(value: string): boolean {
  return /^[A-Za-z0-9]{3,25}$/.test(value);
}

export function isValidAccountName(value: string): boolean {
  return /^[A-Z ]{5,50}$/.test(value);
}

export interface BuildVietQrOptions {
  accountNumber: string;
  /** `null` tạo QR tĩnh, người chuyển tự nhập số tiền. */
  amount?: number | null;
  memo?: string;
  bankBin?: string;
}

/**
 * Dựng chuỗi EMVCo / NAPAS 247 (VietQR).
 *
 * 00 = phiên bản, 01 = động/tĩnh, 38 = tài khoản thụ hưởng,
 * 53 = VND, 54 = số tiền, 58 = VN, 62/08 = nội dung, 63 = CRC.
 */
export function buildVietQrPayload({
  accountNumber,
  amount = null,
  memo = '',
  bankBin = VCB_BIN,
}: BuildVietQrOptions): string {
  const account = normalizeAccountNumber(accountNumber);
  if (!isValidAccountNumber(account)) {
    throw new Error('Số tài khoản không hợp lệ.');
  }
  if (!/^\d{6}$/.test(bankBin)) {
    throw new Error('Mã ngân hàng không hợp lệ.');
  }

  let amountValue: number | null = null;
  if (amount !== null && amount !== undefined) {
    if (!Number.isInteger(amount) || amount <= 0 || amount > 9_999_999_999_999) {
      throw new Error('Số tiền không hợp lệ.');
    }
    amountValue = amount;
  }

  const purpose = sanitizeMemo(memo);

  let payload = '';
  payload += tlv('00', '01');
  payload += tlv('01', amountValue === null ? '11' : '12');
  payload += tlv(
    '38',
    tlv('00', 'A000000727') +
      tlv('01', tlv('00', bankBin) + tlv('01', account)) +
      tlv('02', 'QRIBFTTA'),
  );
  payload += tlv('53', '704');
  if (amountValue !== null) {
    payload += tlv('54', String(amountValue));
  }
  payload += tlv('58', 'VN');
  if (purpose) {
    payload += tlv('62', tlv('08', purpose));
  }
  payload += '6304';

  return payload + crc16(payload);
}
