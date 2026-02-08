
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HistoryEntry, CounterState } from './types';
import HistoryItem from './components/HistoryItem';

const STORAGE_KEY = 'contador_pro_v1_state';
const RAPID_CLICK_THRESHOLD = 150; // Ajustado para ser más responsivo

const App: React.FC = () => {
  const [count, setCount] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastActionType, setLastActionType] = useState<'increment' | 'decrement' | null>(null);

  // Cargar datos al iniciar
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: CounterState = JSON.parse(saved);
        setCount(parsed.count);
        setHistory(parsed.history || []);
      } catch (e) {
        console.error("Error cargando historial", e);
      }
    }
  }, []);

  // Guardar datos cuando cambien
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, history }));
  }, [count, history]);

  const addHistory = useCallback((newValue: number, type: HistoryEntry['type']) => {
    const now = Date.now();
    const lastEntry = history[0];
    const duration = lastEntry ? now - lastEntry.timestamp : undefined;
    
    const newEntry: HistoryEntry = {
      id: Math.random().toString(36).substr(2, 9),
      value: newValue,
      timestamp: now,
      type: type,
      durationSinceLast: duration
    };
    
    setHistory(prev => [newEntry, ...prev].slice(0, 50));
  }, [history]);

  const handleAction = (type: 'increment' | 'decrement') => {
    const next = type === 'increment' ? count + 1 : count - 1;
    
    setCount(next);
    addHistory(next, type);
    setLastActionType(type);
    setIsAnimating(true);
    
    // Feedback táctil (vibración)
    if ('vibrate' in navigator) {
      navigator.vibrate(20);
    }

    setTimeout(() => {
      setIsAnimating(false);
      setLastActionType(null);
    }, 150);
  };

  const handleReset = () => {
    if (window.confirm('¿Deseas reiniciar el contador a cero?')) {
      setCount(0);
      addHistory(0, 'reset');
      if ('vibrate' in navigator) navigator.vibrate([30, 30, 30]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto overflow-hidden bg-white dark:bg-zinc-950 shadow-2xl relative font-sans">
      {/* Header */}
      <header className="p-6 pb-2 flex justify-between items-center z-10 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
            <i className="fas fa-fingerprint text-sm"></i>
          </div>
          <h1 className="text-lg font-black tracking-tight">CONTADOR<span className="text-emerald-500 italic">PRO</span></h1>
        </div>
        <button 
          onClick={handleReset} 
          className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 active:scale-90 transition-transform text-zinc-500"
          title="Reiniciar"
        >
          <i className="fas fa-rotate-right"></i>
        </button>
      </header>

      {/* Pantalla del Contador */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
        <div className={`transition-all duration-200 transform select-none ${
          isAnimating 
            ? lastActionType === 'increment' ? 'scale-110 text-emerald-500' : 'scale-90 text-rose-500'
            : 'scale-100 text-zinc-900 dark:text-white'
        }`}>
          <span className="text-[12rem] font-black leading-none tracking-tighter tabular-nums drop-shadow-sm">
            {count}
          </span>
        </div>
        
        {/* Botones Flotantes de Acción */}
        <div className="w-full flex justify-center gap-6 mt-8 mb-4">
          <button 
            onClick={() => handleAction('decrement')} 
            className="w-20 h-20 flex items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-900 text-2xl text-rose-500 active:bg-rose-500 active:text-white transition-all shadow-md active:scale-95 border border-zinc-200 dark:border-zinc-800"
          >
            <i className="fas fa-minus"></i>
          </button>
          
          <button 
            onClick={() => handleAction('increment')} 
            className="w-32 h-20 flex items-center justify-center rounded-2xl bg-emerald-500 text-3xl text-white active:bg-emerald-600 transition-all shadow-xl active:scale-95 border-b-4 border-emerald-700"
          >
            <i className="fas fa-plus"></i>
          </button>
        </div>
      </main>

      {/* Panel de Historial (Deslizable) */}
      <section className="h-[35%] flex flex-col border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 rounded-t-[2.5rem] shadow-inner overflow-hidden">
        <div className="p-5 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <i className="fas fa-list-ul text-xs text-emerald-500"></i>
            <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Historial Reciente</h2>
          </div>
          <button 
            onClick={() => { if(confirm('¿Borrar historial?')) setHistory([]); }} 
            className="text-[10px] font-bold uppercase tracking-tighter text-zinc-400 hover:text-rose-500 bg-zinc-200/50 dark:bg-zinc-800 px-2 py-1 rounded"
          >
            Limpiar
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 pb-8 custom-scrollbar">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-400/50 py-10">
              <i className="fas fa-clock-rotate-left text-4xl mb-3"></i>
              <p className="text-sm font-medium italic">Empieza a contar...</p>
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-zinc-200/50 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              {history.map(entry => <HistoryItem key={entry.id} entry={entry} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default App;
