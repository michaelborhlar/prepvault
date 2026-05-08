import React, { useRef, useEffect, useState } from 'react';
import styles from './CameraFeed.module.css';

export default function CameraFeed({ stream, compact = false }) {
  const videoRef  = useRef(null);
  const [status, setStatus] = useState('Connecting...');
  const [faceOk, setFaceOk] = useState(false);

  useEffect(() => {
    if (!videoRef.current || !stream) return;
    videoRef.current.srcObject = stream;
    videoRef.current.play().catch(() => {});
    // Simulate face detection status
    const t = setTimeout(() => {
      setFaceOk(true);
      setStatus('Face detected');
    }, 1800);
    return () => clearTimeout(t);
  }, [stream]);

  // Simulate face-check interval (in production use face-api.js or MediaPipe)
  useEffect(() => {
    if (!stream) return;
    const interval = setInterval(() => {
      // Random simulation — replace with actual face detection
      const detected = Math.random() > 0.05;
      setFaceOk(detected);
      setStatus(detected ? 'Face detected' : 'Face not visible');
    }, 4000);
    return () => clearInterval(interval);
  }, [stream]);

  if (!stream) {
    return (
      <div className={`${styles.box} ${compact ? styles.compact : ''}`}>
        <div className={styles.noCamera}>
          <span className={styles.camIcon}>📷</span>
          <p>Camera not active</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.box} ${compact ? styles.compact : ''}`}>
      <div className={styles.videoWrap}>
        <video
          ref={videoRef}
          className={styles.video}
          muted
          playsInline
          autoPlay
        />
        <div className={styles.overlay}>
          <div className={`${styles.liveChip} ${faceOk ? styles.good : styles.bad}`}>
            <span className={styles.liveDot} />
            {faceOk ? 'LIVE · AI WATCH' : 'FACE NOT DETECTED'}
          </div>
        </div>
      </div>
      <div className={`${styles.statusBar} ${faceOk ? styles.good : styles.bad}`}>
        <span className={styles.statusDot} />
        <span className={styles.statusText}>{status}</span>
        <span className={styles.aiLabel}>AI proctoring active</span>
      </div>
    </div>
  );
}
