const vndFormatter = new Intl.NumberFormat('vi-VN');

/** "50000" -> "50.000" */
export function groupDigits(digits: string): string {
  if (!digits) return '';
  return vndFormatter.format(Number(digits));
}

/** 50000 -> "50.000 đ" */
export function formatVnd(amount: number): string {
  return `${vndFormatter.format(amount)} đ`;
}

/** "0011001234567" -> "•••• 4567" */
export function maskAccountNumber(accountNumber: string): string {
  const clean = accountNumber.trim();
  if (clean.length <= 4) return clean;
  return `•••• ${clean.slice(-4)}`;
}
