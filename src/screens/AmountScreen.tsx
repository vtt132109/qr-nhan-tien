import { useState } from 'react';
import type { Settings } from '../hooks/useSettings';
import { AMOUNT_MAX_DIGITS, MEMO_MAX_LENGTH, sanitizeMemo } from '../lib/vietqr';
import { groupDigits, maskAccountNumber } from '../lib/format';
import { VCB } from '../lib/vcb';
import { Keypad } from '../components/Keypad';
import { GearIcon } from '../components/icons';

interface AmountScreenProps {
  settings: Settings;
  onGenerate: (amount: number | null, memo: string) => void;
  onEditSettings: () => void;
}

const QUICK_AMOUNTS = [20000, 50000, 100000, 200000, 500000];

export function AmountScreen({ settings, onGenerate, onEditSettings }: AmountScreenProps) {
  const [digits, setDigits] = useState('');
  const [memo, setMemo] = useState(settings.defaultMemo);
  const [isStatic, setIsStatic] = useState(false);

  const amount = Number(digits || 0);
  const memoClean = sanitizeMemo(memo);
  const memoChanged = memo.trim() !== '' && memoClean !== memo.trim();
  const canGenerate = isStatic || amount > 0;

  const pushDigit = (digit: string) => {
    setDigits((previous) => {
      const next = (previous + digit).replace(/^0+(?=\d)/, '');
      return next.length > AMOUNT_MAX_DIGITS ? previous : next;
    });
  };

  const display = digits ? groupDigits(digits) : '0';
  const amountSize =
    digits.length > 12
      ? 'text-[30px]'
      : digits.length > 9
        ? 'text-[38px]'
        : digits.length > 6
          ? 'text-[46px]'
          : 'text-[54px]';

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+12px)]">
      <h1 className="sr-only">Tạo mã QR nhận tiền Vietcombank</h1>
      <header className="flex h-10 items-center justify-between">
        <img src={VCB.logo} alt="Vietcombank" className="h-6 w-auto" />
        <button
          type="button"
          onClick={onEditSettings}
          aria-label="Sửa tài khoản nhận tiền"
          className="grid size-10 place-items-center rounded-full text-muted transition active:bg-white"
        >
          <GearIcon />
        </button>
      </header>

      <button
        type="button"
        onClick={onEditSettings}
        className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left transition active:bg-vcb-50/60"
      >
        <span className="size-2.5 shrink-0 rounded-full bg-vcb" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{settings.accountName}</span>
          <span className="block text-xs text-muted">
            Vietcombank · {maskAccountNumber(settings.accountNumber)}
          </span>
        </span>
        <span className="shrink-0 text-xs font-medium text-vcb">Sửa</span>
      </button>

      {isStatic ? (
        <section className="mt-8 rounded-3xl border border-dashed border-vcb/30 bg-vcb-50/50 px-5 py-7 text-center">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-vcb">
            QR tĩnh
          </span>
          <p className="mt-3 text-xl font-semibold tracking-tight">Không cố định số tiền</p>
          <p className="mx-auto mt-2 max-w-[28ch] text-sm leading-6 text-muted">
            Người chuyển tự nhập số tiền sau khi quét mã. Phù hợp để dán cố định hoặc gửi cho nhiều người.
          </p>
        </section>
      ) : (
        <>
          <section className="mt-7 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Số tiền nhận
            </p>
            <div className="mt-2 flex items-baseline justify-center gap-1">
              <span
                className={`tabular-nums font-semibold leading-none tracking-tight ${amountSize}`}
              >
                {display}
              </span>
              <span className="text-lg font-medium text-muted">đ</span>
            </div>
            <p className="mt-2 h-4 text-xs text-muted">
              {amount > 0 ? 'Số tiền này được điền sẵn khi quét' : 'Nhập số tiền muốn nhận'}
            </p>
          </section>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {QUICK_AMOUNTS.map((value) => {
              const selected = amount === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDigits(String(value))}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    selected
                      ? 'border-vcb bg-vcb-50 text-vcb'
                      : 'border-line bg-white text-ink active:bg-vcb-50'
                  }`}
                >
                  {value / 1000}k
                </button>
              );
            })}
          </div>

          <div className="mt-2">
            <Keypad onDigit={pushDigit} onBackspace={() => setDigits((prev) => prev.slice(0, -1))} />
          </div>
        </>
      )}

      <label className="mt-3 block rounded-2xl border border-line bg-white px-4 py-2.5">
        <span className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
          Nội dung chuyển khoản
          <span
            className={`text-[10px] font-medium normal-case tracking-normal tabular-nums ${
              memoClean.length >= MEMO_MAX_LENGTH ? 'text-amber-600' : 'text-muted'
            }`}
          >
            {memoClean.length}/{MEMO_MAX_LENGTH}
          </span>
        </span>
        <input
          value={memo}
          onChange={(event) => setMemo(event.target.value.slice(0, MEMO_MAX_LENGTH))}
          placeholder="Ví dụ: an com"
          autoComplete="off"
          spellCheck={false}
          maxLength={MEMO_MAX_LENGTH}
          className="mt-0.5 h-7 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/50"
        />
        {memoChanged && (
          <span className="block truncate text-[11px] leading-4 text-muted">
            Gửi đi: {memoClean || '—'}
          </span>
        )}
      </label>

      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3">
        <div className="min-w-0">
          <p id="static-qr-label" className="text-sm font-medium">
            QR không cố định số tiền
          </p>
          <p className="mt-0.5 text-[11px] leading-4 text-muted">Người chuyển tự nhập số tiền</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isStatic}
          aria-labelledby="static-qr-label"
          onClick={() => setIsStatic((value) => !value)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            isStatic ? 'bg-vcb' : 'bg-line'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${
              isStatic ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="mt-auto pt-4">
        <button
          type="button"
          disabled={!canGenerate}
          onClick={() => onGenerate(isStatic ? null : amount, memoClean)}
          className="h-14 w-full rounded-2xl bg-vcb text-base font-semibold text-white shadow-[0_12px_28px_-10px_rgba(0,123,63,0.55)] transition active:scale-[0.995] active:bg-vcb-dark disabled:bg-line disabled:text-muted disabled:shadow-none"
        >
          {isStatic ? 'Tạo QR không số tiền' : 'Tạo mã QR'}
        </button>
      </div>
    </main>
  );
}
