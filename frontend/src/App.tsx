import { useState, useCallback, useRef, useEffect } from 'react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useDevices } from './hooks/useDevices';
import { DeviceSelector } from './components/DeviceSelector';
import { ModeToggle } from './components/ModeToggle';
import { ResponseDisplay } from './components/ResponseDisplay';
import { HistoryPanel, type HistoryItem } from './components/HistoryPanel';
import './App.css';

export default function App() {
  const [autoMode, setAutoMode] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [showDevices, setShowDevices] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const devices = useDevices();

  const askClaude = useCallback(
    async (question: string) => {
      if (!question.trim() || isLoadingResponse) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setCurrentQuestion(question.trim());
      setResponse('');
      setResponseError(null);
      setIsLoadingResponse(true);

      let fullResponse = '';

      try {
        const res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: question.trim() }),
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`Server error: ${res.status}`);

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        if (!reader) throw new Error('No response body');

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = decoder.decode(value).split('\n');
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.error) { setResponseError(parsed.error); return; }
              if (parsed.text) { fullResponse += parsed.text; setResponse(fullResponse); }
            } catch { /* skip */ }
          }
        }

        // Save completed Q&A to history
        if (fullResponse) {
          setHistory((prev) => [
            ...prev,
            { id: crypto.randomUUID(), question: question.trim(), response: fullResponse },
          ]);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResponseError('Could not reach the server. Is the backend running?');
        }
      } finally {
        setIsLoadingResponse(false);
      }
    },
    [isLoadingResponse]
  );

  const { status, transcript, interimTranscript, error: speechError, isSupported, start, stop, clearTranscript } =
    useSpeechRecognition({
      autoMode,
      onQuestion: (q) => {
        clearTranscript();
        askClaude(q).then(() => { if (autoMode) start(); });
      },
    });

  const handleMicToggle = useCallback(() => {
    if (!isSupported || isLoadingResponse) return;
    if (status === 'listening') {
      stop();
    } else {
      start();
    }
  }, [isSupported, isLoadingResponse, status, stop, start]);

  const handleManualSubmit = useCallback(() => {
    if (!autoMode && transcript.trim()) {
      const q = transcript.trim();
      clearTranscript();
      stop();
      askClaude(q);
    }
  }, [autoMode, transcript, clearTranscript, stop, askClaude]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;

      // Space — toggle mic; if starting to listen, clear current response
      if (e.code === 'Space') {
        e.preventDefault();
        if (status === 'listening') {
          stop();
        } else {
          // Clear current response so the UI is ready for a new question
          setCurrentQuestion('');
          setResponse('');
          setResponseError(null);
          clearTranscript();
          start();
        }
      }

      // Shift — clear transcript + start listening (fix misrecognition mid-phrase)
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        e.preventDefault();
        clearTranscript();
        if (status !== 'listening') start();
      }

      // Enter — manual submit
      if (e.code === 'Enter' && !autoMode && transcript.trim()) {
        e.preventDefault();
        handleManualSubmit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [status, autoMode, transcript, start, stop, clearTranscript, handleManualSubmit]);

  const displayTranscript = transcript + interimTranscript;

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-title">
          <span className="logo">🧠</span>
          <h1>Voice AI Assistant</h1>
          <span className="powered-by">powered by Claude</span>
        </div>
        <div className="header-actions">
          <ModeToggle autoMode={autoMode} onChange={setAutoMode} />
          <button className="devices-toggle" onClick={() => setShowDevices((v) => !v)}>
            🎛️ Devices
          </button>
        </div>
      </header>

      {/* Device Panel */}
      {showDevices && (
        <div className="device-panel">
          <DeviceSelector
            inputDevices={devices.inputDevices}
            outputDevices={devices.outputDevices}
            selectedInputId={devices.selectedInputId}
            selectedOutputId={devices.selectedOutputId}
            onInputChange={devices.setSelectedInputId}
            onOutputChange={devices.setSelectedOutputId}
            loading={devices.loading}
            error={devices.error}
            onReload={devices.reload}
          />
        </div>
      )}

      {/* Body: history | main | mic */}
      <div className="body-layout">

        {/* LEFT — History panel */}
        <HistoryPanel items={history} />

        {/* CENTER — Current response + transcript */}
        <div className="center-col">
          <div className="response-section">
            <ResponseDisplay
              question={currentQuestion}
              response={response}
              isLoading={isLoadingResponse}
              error={responseError}
            />
          </div>

          {(displayTranscript || status === 'listening') && (
            <div className="transcript-area">
              <div className="transcript-label">
                {status === 'listening'
                  ? <><span className="pulse-dot" /> Escuchando...</>
                  : 'Transcripción'}
              </div>
              <div className="transcript-text">
                {displayTranscript
                  ? <><span className="final-text">{transcript}</span><span className="interim-text">{interimTranscript}</span></>
                  : <span className="transcript-placeholder">Habla ahora...</span>}
              </div>
              {!autoMode && transcript.trim() && (
                <div className="transcript-hint">
                  <kbd>Enter</kbd> o{' '}
                  <button className="inline-send" onClick={handleManualSubmit}>Enviar</button>
                  {' '}· <kbd>Shift</kbd> para reiniciar
                </div>
              )}
              {autoMode && (
                <div className="transcript-hint">
                  Termina con <strong>?</strong> para enviar · <kbd>Shift</kbd> para reiniciar
                </div>
              )}
            </div>
          )}

          {speechError && <div className="speech-error">⚠️ {speechError}</div>}
          {!isSupported && (
            <div className="speech-error">⚠️ Reconocimiento de voz no soportado. Usa Chrome o Edge.</div>
          )}

          {/* Keyboard legend */}
          <div className="key-legend">
            <span><kbd>Space</kbd> Micrófono</span>
            <span><kbd>Shift</kbd> Reiniciar</span>
            {!autoMode && <span><kbd>Enter</kbd> Enviar</span>}
          </div>
        </div>

        {/* RIGHT — Mic button */}
        <div className="mic-col">
          <button
            className={`mic-button ${status === 'listening' ? 'listening' : ''} ${!isSupported ? 'disabled' : ''}`}
            onClick={handleMicToggle}
            disabled={!isSupported || isLoadingResponse}
            title="Micrófono (Space)"
            aria-label={status === 'listening' ? 'Detener' : 'Escuchar'}
          >
            <span className="mic-icon">{status === 'listening' ? '⏹' : '🎤'}</span>
            <span className="mic-label">{status === 'listening' ? 'Detener' : 'Escuchar'}</span>
            <span className="mic-shortcut">Space</span>
            {status === 'listening' && (
              <span className="listening-rings">
                <span className="ring ring1" />
                <span className="ring ring2" />
                <span className="ring ring3" />
              </span>
            )}
          </button>

          {isLoadingResponse && (
            <div className="loading-indicator">
              <span className="dot-pulse" />
              <span className="dot-pulse" />
              <span className="dot-pulse" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
