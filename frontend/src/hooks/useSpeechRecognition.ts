import { useState, useEffect, useRef, useCallback } from 'react';

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export type RecognitionStatus = 'idle' | 'listening' | 'error';

interface Options {
  onQuestion?: (question: string) => void;
  autoMode?: boolean;
  deviceId?: string;
}

const MIN_CONFIDENCE = 0.65;   // discard results below this confidence
const MIN_WORDS_AUTO = 3;       // auto mode requires at least N words before triggering

export function useSpeechRecognition({ onQuestion, autoMode = false }: Options = {}) {
  const [status, setStatus] = useState<RecognitionStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognition | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Pick the best alternative above confidence threshold
  const bestAlternative = (result: SpeechRecognitionResult): string | null => {
    for (let i = 0; i < result.length; i++) {
      const alt = result[i];
      if (alt.confidence >= MIN_CONFIDENCE) return alt.transcript;
    }
    // If all below threshold return the first anyway (no confidence data on some browsers)
    if (result[0]?.confidence === 0) return result[0].transcript; // chrome returns 0 for interim
    return null;
  };

  const stop = useCallback(() => {
    recRef.current?.stop();
    setStatus('idle');
    setInterimTranscript('');
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  const start = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported. Use Chrome or Edge.');
      setStatus('error');
      return;
    }

    // Stop any previous session
    recRef.current?.stop();
    setError(null);
    setTranscript('');
    setInterimTranscript('');

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    rec.lang = navigator.language || 'es-ES';
    recRef.current = rec;

    rec.onstart = () => setStatus('listening');
    rec.onerror = (e) => {
      if (e.error === 'no-speech') return; // ignore silence, keep listening
      if (e.error === 'aborted') return;
      setError(`Error: ${e.error}`);
      setStatus('error');
    };
    rec.onend = () => {
      // Auto-restart if we stopped unintentionally while listening
      setStatus((prev) => {
        if (prev === 'listening') {
          // restart silently
          try { rec.start(); } catch { /* already started */ }
          return 'listening';
        }
        return 'idle';
      });
    };

    rec.onresult = (event) => {
      let addedFinal = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          const text = bestAlternative(result);
          if (text) addedFinal += text;
        } else {
          interim += result[0].transcript;
        }
      }

      setInterimTranscript(interim);

      if (addedFinal) {
        setTranscript((prev) => {
          const updated = (prev + ' ' + addedFinal).trim();

          if (autoMode) {
            const wordCount = updated.split(/\s+/).length;
            const isQuestion =
              updated.endsWith('?') ||
              (wordCount >= MIN_WORDS_AUTO &&
                /^(qué|que|quién|quien|dónde|donde|cuándo|cuando|por qué|cómo|como|es|son|era|fueron|hace|puede|podría|debería|will|what|who|where|when|why|how|is|are|was|were|do|does|did|can|could|would|should)\b/i.test(
                  updated
                ));

            if (isQuestion) {
              onQuestion?.(updated);
              return '';
            }
          }
          return updated;
        });
        setInterimTranscript('');
      }
    };

    try {
      rec.start();
    } catch {
      setError('Failed to start microphone.');
      setStatus('error');
    }
  }, [isSupported, autoMode, onQuestion]);

  useEffect(() => () => recRef.current?.stop(), []);

  return { status, transcript, interimTranscript, error, isSupported, start, stop, clearTranscript };
}
