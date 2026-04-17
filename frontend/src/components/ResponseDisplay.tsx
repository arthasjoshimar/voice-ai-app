interface Props {
  question: string;
  response: string;
  isLoading: boolean;
  error: string | null;
}

export function ResponseDisplay({ question, response, isLoading, error }: Props) {
  if (!question && !response && !isLoading && !error) {
    return (
      <div className="response-placeholder">
        <div className="placeholder-icon">🎙️</div>
        <p>Start speaking or type a question to get an answer from Claude AI</p>
      </div>
    );
  }

  return (
    <div className="response-container">
      {question && (
        <div className="question-bubble">
          <div className="bubble-label">You asked</div>
          <div className="bubble-text">{question}</div>
        </div>
      )}

      {(isLoading || response || error) && (
        <div className="response-bubble">
          <div className="bubble-label">
            <span className="claude-dot" />
            Claude
          </div>
          {error ? (
            <div className="bubble-error">⚠️ {error}</div>
          ) : (
            <div className="bubble-text">
              {response}
              {isLoading && <span className="cursor-blink">▋</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
