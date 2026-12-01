import { BackspaceIcon } from './icons';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  disabled?: boolean;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'];

export function Keypad({ onDigit, onBackspace, disabled = false }: KeypadProps) {
  return (
    <div className="grid grid-cols-3 gap-1.5" aria-label="Bàn phím nhập số tiền">
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => onDigit(key)}
          className="h-[52px] rounded-2xl text-[21px] font-medium tabular-nums text-ink transition-colors active:bg-vcb-50 disabled:opacity-40"
        >
          {key}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        onClick={onBackspace}
        aria-label="Xoá một chữ số"
        className="grid h-[52px] place-items-center rounded-2xl text-ink transition-colors active:bg-vcb-50 disabled:opacity-40"
      >
        <BackspaceIcon />
      </button>
    </div>
  );
}
