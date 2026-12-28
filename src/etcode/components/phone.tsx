import { useState } from 'react';

import { useColors } from '@/components/theme';
import { Button, Txt } from '@/components/ui';
import { connectPhone, describe } from '@/state/store';

/** Turns on the phone's own AI and shows how far the download is. */
export function PhoneButton() {
  const colors = useColors();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const start = async () => {
    setBusy(true);
    setError('');
    setProgress('');
    try {
      await connectPhone((done, total) => setProgress(total > 0 ? `Downloading: ${Math.min(100, Math.round((done / total) * 100))}%` : `Downloading: ${Math.round(done / 1024 ** 2)} MB`));
    } catch (e) {
      setError(describe(e));
      setBusy(false);
    }
  };
  return (
    <>
      <Button title="Use the AI on this phone" busy={busy} onPress={() => void start()} />
      {busy && <Txt quiet accessibilityLiveRegion="polite">{progress || 'Getting it ready. The first time, the phone may have to download it.'}</Txt>}
      {!!error && <Txt style={{ color: colors.danger }}>{error}</Txt>}
    </>
  );
}
