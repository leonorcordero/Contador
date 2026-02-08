
export interface HistoryEntry {
  id: string;
  value: number;
  timestamp: number;
  type: 'increment' | 'decrement' | 'reset';
  durationSinceLast?: number;
}

export interface CounterState {
  count: number;
  history: HistoryEntry[];
}
