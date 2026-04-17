import { AudioDevice } from '../hooks/useDevices';

interface Props {
  inputDevices: AudioDevice[];
  outputDevices: AudioDevice[];
  selectedInputId: string;
  selectedOutputId: string;
  onInputChange: (id: string) => void;
  onOutputChange: (id: string) => void;
  loading: boolean;
  error: string | null;
  onReload: () => void;
}

export function DeviceSelector({
  inputDevices,
  outputDevices,
  selectedInputId,
  selectedOutputId,
  onInputChange,
  onOutputChange,
  loading,
  error,
  onReload,
}: Props) {
  return (
    <div className="device-selector">
      <div className="device-selector-header">
        <span className="device-icon">🎛️</span>
        <h3>Audio Devices</h3>
        <button className="reload-btn" onClick={onReload} title="Refresh devices">
          {loading ? '⏳' : '🔄'}
        </button>
      </div>

      {error && (
        <div className="device-error">
          ⚠️ {error}
        </div>
      )}

      <div className="device-row">
        <label>🎤 Microphone</label>
        <select
          value={selectedInputId}
          onChange={(e) => onInputChange(e.target.value)}
          disabled={loading || inputDevices.length === 0}
        >
          {inputDevices.length === 0 && (
            <option value="default">No microphones found</option>
          )}
          {inputDevices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="device-row">
        <label>🔊 Speaker</label>
        <select
          value={selectedOutputId}
          onChange={(e) => onOutputChange(e.target.value)}
          disabled={loading || outputDevices.length === 0}
        >
          {outputDevices.length === 0 && (
            <option value="default">No speakers found</option>
          )}
          {outputDevices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="device-count">
        {inputDevices.length} microphone{inputDevices.length !== 1 ? 's' : ''} ·{' '}
        {outputDevices.length} speaker{outputDevices.length !== 1 ? 's' : ''} detected
      </div>
    </div>
  );
}
