import React, {
  createContext, useContext, useRef, useState,
  useCallback, useEffect,
} from 'react';
import { useExam } from './ExamContext';

const ProctoringContext = createContext(null);

export function ProctoringProvider({ children }) {
  const { addFlag } = useExam();

  const [isActive, setIsActive]           = useState(false);
  const [cameraReady, setCameraReady]     = useState(false);
  const [micReady, setMicReady]           = useState(false);
  const [flags, setFlags]                 = useState([]);
  const [alertMessage, setAlertMessage]   = useState('');
  const [alertVisible, setAlertVisible]   = useState(false);

  const streamRef      = useRef(null);
  const audioCtxRef    = useRef(null);
  const analyserRef    = useRef(null);
  const micSourceRef   = useRef(null);
  const soundCheckRef  = useRef(null);
  const tabHiddenRef   = useRef(false);

  /* ── Raise a flag ──────────────────────────────── */
  const raiseFlag = useCallback((type, message) => {
    const flag = {
      type,
      message,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      timestamp: Date.now(),
    };
    setFlags(prev => [flag, ...prev]);
    addFlag(flag);
    setAlertMessage(message);
    setAlertVisible(true);
    setTimeout(() => setAlertVisible(false), 5000);
  }, [addFlag]);

  /* ── Camera ────────────────────────────────────── */
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraReady(true);
      return stream;
    } catch (err) {
      console.warn('Camera access denied:', err);
      setCameraReady(false);
      return null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  /* ── Microphone sound detection ─────────────────── */
  const startMicMonitor = useCallback(async (thresholdDb = 55) => {
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      audioCtxRef.current  = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current  = audioCtxRef.current.createAnalyser();
      micSourceRef.current = audioCtxRef.current.createMediaStreamSource(micStream);
      micSourceRef.current.connect(analyserRef.current);
      analyserRef.current.fftSize = 256;
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

      let lastFlagTime = 0;
      soundCheckRef.current = setInterval(() => {
        analyserRef.current.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        // avg > ~60 roughly corresponds to audible speech
        if (avg > 60 && Date.now() - lastFlagTime > 8000) {
          lastFlagTime = Date.now();
          raiseFlag('sound', '🔊 Unusual sound detected — possible background voice');
        }
      }, 500);

      setMicReady(true);
    } catch (err) {
      console.warn('Mic access denied:', err);
      setMicReady(false);
    }
  }, [raiseFlag]);

  const stopMicMonitor = useCallback(() => {
    if (soundCheckRef.current) clearInterval(soundCheckRef.current);
    if (micSourceRef.current)  micSourceRef.current.disconnect();
    if (audioCtxRef.current)   audioCtxRef.current.close();
    setMicReady(false);
  }, []);

  /* ── Tab / window visibility detection ──────────── */
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden && !tabHiddenRef.current) {
        tabHiddenRef.current = true;
        raiseFlag('tab', '🔀 Tab switch detected — left the exam window');
      } else if (!document.hidden) {
        tabHiddenRef.current = false;
      }
    };

    const handleBlur = () => {
      if (isActive && !tabHiddenRef.current) {
        raiseFlag('window', '🖥️ Window lost focus — possible screen switch');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isActive, raiseFlag]);

  /* ── Right-click / copy-paste prevention ─────────── */
  useEffect(() => {
    if (!isActive) return;
    const prevent = (e) => e.preventDefault();
    document.addEventListener('contextmenu', prevent);
    document.addEventListener('copy', prevent);
    document.addEventListener('paste', prevent);
    document.addEventListener('cut', prevent);
    return () => {
      document.removeEventListener('contextmenu', prevent);
      document.removeEventListener('copy', prevent);
      document.removeEventListener('paste', prevent);
      document.removeEventListener('cut', prevent);
    };
  }, [isActive]);

  /* ── Keyboard shortcut detection ─────────────────── */
  useEffect(() => {
    if (!isActive) return;
    const handleKey = (e) => {
      // Detect common cheat shortcuts
      const suspicious = (
        (e.ctrlKey && ['c','v','a','f','p'].includes(e.key.toLowerCase())) ||
        e.key === 'PrintScreen' ||
        (e.altKey && e.key === 'Tab') ||
        (e.metaKey && e.key === 'Tab')
      );
      if (suspicious) {
        raiseFlag('keyboard', `⌨️ Suspicious key combination detected: ${e.ctrlKey ? 'Ctrl+' : ''}${e.altKey ? 'Alt+' : ''}${e.key}`);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isActive, raiseFlag]);

  /* ── Start / Stop all proctoring ─────────────────── */
  const startProctoring = useCallback(async (options = {}) => {
    setIsActive(true);
    setFlags([]);
    const { camera = true, microphone = true } = options;
    if (camera)     await startCamera();
    if (microphone) await startMicMonitor();
  }, [startCamera, startMicMonitor]);

  const stopProctoring = useCallback(() => {
    setIsActive(false);
    stopCamera();
    stopMicMonitor();
  }, [stopCamera, stopMicMonitor]);

  return (
    <ProctoringContext.Provider value={{
      isActive,
      cameraReady,
      micReady,
      flags,
      alertMessage,
      alertVisible,
      cameraStream: streamRef.current,
      startProctoring,
      stopProctoring,
      raiseFlag,
    }}>
      {children}
    </ProctoringContext.Provider>
  );
}

export function useProctoring() {
  const ctx = useContext(ProctoringContext);
  if (!ctx) throw new Error('useProctoring must be used inside ProctoringProvider');
  return ctx;
}
