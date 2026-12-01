import { useCallback, useState } from 'react';
import {
  isValidAccountName,
  isValidAccountNumber,
  normalizeAccountName,
  normalizeAccountNumber,
  sanitizeMemo,
} from '../lib/vietqr';

export interface Settings {
  accountNumber: string;
  accountName: string;
  defaultMemo: string;
}

const STORAGE_KEY = 'qr-nhan-tien.settings.v1';

export function loadSettings(): Settings | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const accountNumber = normalizeAccountNumber(String(parsed.accountNumber ?? ''));
    const accountName = normalizeAccountName(String(parsed.accountName ?? ''));
    if (!isValidAccountNumber(accountNumber) || !isValidAccountName(accountName)) {
      return null;
    }
    return {
      accountNumber,
      accountName,
      defaultMemo: sanitizeMemo(String(parsed.defaultMemo ?? '')),
    };
  } catch {
    return null;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Private mode or storage full: the app still works for this session.
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(() => loadSettings());

  const save = useCallback((next: Settings) => {
    saveSettings(next);
    setSettings(next);
  }, []);

  return { settings, save };
}
