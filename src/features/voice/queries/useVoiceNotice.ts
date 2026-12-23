'use client';

import { useState } from 'react';
import { hasSeenVoiceNotice, markVoiceNoticeSeen } from '@/features/voice/api/voiceNoticeStorage';

/** "목소리가 외부 서버로 갈 수 있어요" 안내를 봤는지. 처음 한 번만 보여준다. */
export function useVoiceNotice() {
  const [seen, setSeen] = useState(hasSeenVoiceNotice);
  return {
    seen,
    markSeen: () => {
      markVoiceNoticeSeen();
      setSeen(true);
    },
  };
}
