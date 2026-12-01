import { useEffect } from 'react';

/** Giữ màn hình sáng khi đang hiển thị mã QR (nếu trình duyệt hỗ trợ). */
export function useWakeLock(active = true): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const request = async () => {
      if (disposed || document.visibilityState !== 'visible') return;
      try {
        sentinel = await navigator.wakeLock.request('screen');
      } catch {
        sentinel = null;
      }
    };

    void request();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void request();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (sentinel) void sentinel.release().catch(() => undefined);
    };
  }, [active]);
}
