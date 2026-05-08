import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useTimer
 * @param {number} durationSeconds - total exam duration in seconds
 * @param {function} onExpire - called when timer hits zero
 * @param {boolean} autoStart - start immediately
 */
export function useTimer(durationSeconds, onExpire, autoStart = false) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [running, setRunning]         = useState(autoStart);
  const intervalRef = useRef(null);
  const expireFnRef = useRef(onExpire);

  useEffect(() => { expireFnRef.current = onExpire; }, [onExpire]);

  useEffect(() => {
    setSecondsLeft(durationSeconds);
  }, [durationSeconds]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            expireFnRef.current?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const start  = useCallback(() => setRunning(true), []);
  const pause  = useCallback(() => setRunning(false), []);
  const reset  = useCallback(() => { setRunning(false); setSecondsLeft(durationSeconds); }, [durationSeconds]);

  const formatted = formatTime(secondsLeft);
  const percentLeft = durationSeconds > 0 ? (secondsLeft / durationSeconds) * 100 : 0;
  const isWarning   = percentLeft < 20 && percentLeft > 5;
  const isDanger    = percentLeft <= 5;

  return { secondsLeft, running, start, pause, reset, formatted, percentLeft, isWarning, isDanger };
}

/**
 * useQuestionTimer — tracks how long user spends on each question
 */
export function useQuestionTimer() {
  const startTimeRef = useRef(null);

  const startTracking = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const stopTracking = useCallback(() => {
    if (!startTimeRef.current) return 0;
    const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
    startTimeRef.current = null;
    return elapsed;
  }, []);

  return { startTracking, stopTracking };
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
