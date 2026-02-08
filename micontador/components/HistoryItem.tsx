
import React from 'react';
import { HistoryEntry } from '../types';

interface HistoryItemProps {
  entry: HistoryEntry;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ entry }) => {
  const date = new Date(entry.timestamp);
  const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const formatDuration = (ms?: number) => {
    if (ms === undefined) return null;
    if (ms < 1000) return `${ms}ms`;
    const seconds = (ms / 1000).toFixed(1);
    if (ms < 60000) return `${seconds}s`;
    const minutes = Math.floor(ms / 60000);
    const remainingSeconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${remainingSeconds}s`;
  };

  const getIcon = () => {
    switch (entry.type) {
      case 'increment': return <i className="fas fa-plus-circle text-emerald-500"></i>;
      case 'decrement': return <i className="fas fa-minus-circle text-rose-500"></i>;
      case 'reset': return <i className="fas fa-undo text-amber-500"></i>;
    }
  };

  const getLabel = () => {
    switch (entry.type) {
      case 'increment': return 'Incremento';
      case 'decrement': return 'Decremento';
      case 'reset': return 'Reinicio';
    }
  };

  const duration = formatDuration(entry.durationSinceLast);

  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 last:border-0 animate-in slide-in-from-left duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-50 dark:bg-zinc-800 shrink-0">
          {getIcon()}
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold">{getLabel()}</p>
            {duration && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-800/50">
                <i className="far fa-clock mr-1 text-[10px]"></i>
                {duration}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">{timeString}</p>
        </div>
      </div>
      <div className="text-right ml-2">
        <span className={`text-xl font-black ${entry.type === 'decrement' ? 'text-rose-500' : entry.type === 'increment' ? 'text-emerald-500' : 'text-amber-500'}`}>
          {entry.value}
        </span>
      </div>
    </div>
  );
};

export default HistoryItem;
