import { useEffect, useRef } from 'react';

export interface HistoryItem {
  id: string;
  question: string;
  response: string;
}

interface Props {
  items: HistoryItem[];
}

export function HistoryPanel({ items }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [items.length]);

  return (
    <div className="history-panel">
      <div className="history-header">
        <span>📋</span> Historial
        <span className="history-count">{items.length}</span>
      </div>

      <div className="history-list">
        {items.length === 0 ? (
          <div className="history-empty">Las respuestas aparecerán aquí</div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="history-item">
              <div className="history-q">
                <span className="history-role">Tú</span>
                {item.question}
              </div>
              <div className="history-a">
                <span className="history-role claude">Claude</span>
                {item.response}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
