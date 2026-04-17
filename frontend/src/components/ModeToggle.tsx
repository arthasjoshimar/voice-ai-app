interface Props {
  autoMode: boolean;
  onChange: (auto: boolean) => void;
}

export function ModeToggle({ autoMode, onChange }: Props) {
  return (
    <div className="mode-toggle">
      <button
        className={`mode-btn ${!autoMode ? 'active' : ''}`}
        onClick={() => onChange(false)}
      >
        <span className="mode-icon">⌨️</span>
        <span className="mode-label">Manual</span>
        <span className="mode-desc">Press Enter to ask</span>
      </button>
      <button
        className={`mode-btn ${autoMode ? 'active' : ''}`}
        onClick={() => onChange(true)}
      >
        <span className="mode-icon">🤖</span>
        <span className="mode-label">Auto</span>
        <span className="mode-desc">Ask with "?"</span>
      </button>
    </div>
  );
}
