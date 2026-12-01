import { useCallback, useEffect, useState } from 'react';
import { useSettings } from './hooks/useSettings';
import { buildVietQrPayload } from './lib/vietqr';
import { AmountScreen } from './screens/AmountScreen';
import { QrScreen } from './screens/QrScreen';
import { SetupScreen } from './screens/SetupScreen';

type Screen = 'setup' | 'amount' | 'qr';

interface QrSession {
  payload: string;
  amount: number | null;
  memo: string;
}

export default function App() {
  const { settings, save } = useSettings();
  const [screen, setScreen] = useState<Screen>(settings ? 'amount' : 'setup');
  const [qr, setQr] = useState<QrSession | null>(null);

  const closeQr = useCallback(() => {
    setQr(null);
    setScreen('amount');
  }, []);

  useEffect(() => {
    if (screen !== 'qr') return;

    const onPopState = () => closeQr();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [screen, closeQr]);

  const requestCloseQr = useCallback(() => {
    const state = window.history.state as { qrOpen?: boolean } | null;
    if (state?.qrOpen) {
      window.history.back();
    } else {
      closeQr();
    }
  }, [closeQr]);

  const handleGenerate = (amount: number | null, memo: string) => {
    if (!settings) return;

    try {
      const payload = buildVietQrPayload({
        accountNumber: settings.accountNumber,
        amount,
        memo,
      });
      setQr({ payload, amount, memo });
      setScreen('qr');
      window.history.pushState({ qrOpen: true }, '');
    } catch (error) {
      console.error(error);
    }
  };

  if (!settings || screen === 'setup') {
    return (
      <SetupScreen
        initial={settings}
        onSave={(next) => {
          save(next);
          setScreen('amount');
        }}
        onBack={settings ? () => setScreen('amount') : undefined}
      />
    );
  }

  if (screen === 'qr' && qr) {
    return (
      <QrScreen
        settings={settings}
        payload={qr.payload}
        amount={qr.amount}
        memo={qr.memo}
        onClose={requestCloseQr}
      />
    );
  }

  return (
    <AmountScreen
      settings={settings}
      onGenerate={handleGenerate}
      onEditSettings={() => setScreen('setup')}
    />
  );
}
