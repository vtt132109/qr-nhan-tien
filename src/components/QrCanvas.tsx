import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QrCanvasProps {
  value: string;
}

export function QrCanvas({ value }: QrCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    setFailed(false);

    QRCode.toCanvas(canvas, value, {
      errorCorrectionLevel: 'M',
      margin: 4,
      width: 1024,
      color: { dark: '#000000', light: '#ffffff' },
    })
      .then(() => {
        if (cancelled) return;
        // qrcode sets inline width/height in px; let CSS size it responsively.
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value]);

  if (failed) {
    return (
      <div className="grid aspect-square w-full place-items-center rounded-2xl bg-canvas px-6 text-center text-sm text-muted">
        Không tạo được mã QR. Hãy thử lại.
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Mã QR nhận tiền Vietcombank"
      className="block h-auto w-full"
    />
  );
}
