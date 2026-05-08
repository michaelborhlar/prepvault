import React, { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/shared/Button';
import styles from './AdminProctoring.module.css';

export default function AdminProctoring() {
  const [cfg, setCfg] = useState({
    faceSensitivity: 'high',
    soundDb: 55,
    multiPeople: true,
    eyeTracking: false,
    phoneDetection: true,
    maxFlags: 3,
    autoSubmit: false,
  });
  const set = (k, v) => setCfg(c => ({ ...c, [k]: v }));

  const handleSave = () => toast.success('Proctoring rules saved.');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Proctoring rules</h2>
        <p className={styles.sub}>Global defaults — applied to all new exams</p>
      </div>

      <div className={styles.panel}>
        <h3>Camera AI settings</h3>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>FACE DETECTION SENSITIVITY</label>
            <select value={cfg.faceSensitivity} onChange={e => set('faceSensitivity', e.target.value)}>
              <option value="high">High — flag any absence from frame</option>
              <option value="medium">Medium — allow brief absences</option>
              <option value="low">Low — flag only prolonged absence</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>MULTIPLE PEOPLE DETECTION</label>
            <select value={cfg.multiPeople ? 'on' : 'off'} onChange={e => set('multiPeople', e.target.value === 'on')}>
              <option value="on">Enabled — flag if multiple faces detected</option>
              <option value="off">Disabled</option>
            </select>
          </div>
        </div>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>EYE / GAZE TRACKING (experimental)</label>
            <select value={cfg.eyeTracking ? 'on' : 'off'} onChange={e => set('eyeTracking', e.target.value === 'on')}>
              <option value="on">Enabled — flag prolonged look-away</option>
              <option value="off">Disabled</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>PHONE / OBJECT DETECTION</label>
            <select value={cfg.phoneDetection ? 'on' : 'off'} onChange={e => set('phoneDetection', e.target.value === 'on')}>
              <option value="on">Enabled — flag phones / books in view</option>
              <option value="off">Disabled</option>
            </select>
          </div>
        </div>
      </div>

      <div className={styles.panel}>
        <h3>Sound monitoring</h3>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>SOUND THRESHOLD (higher = less sensitive)</label>
            <input type="number" min={20} max={100} value={cfg.soundDb} onChange={e => set('soundDb', Number(e.target.value))} />
            <span className={styles.fieldNote}>Current: {cfg.soundDb} — typical speech triggers at ~50–60</span>
          </div>
        </div>
      </div>

      <div className={styles.panel}>
        <h3>Flag & enforcement</h3>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>MAX FLAGS BEFORE ACTION</label>
            <input type="number" min={1} max={20} value={cfg.maxFlags} onChange={e => set('maxFlags', Number(e.target.value))} />
          </div>
          <div className={styles.field}>
            <label>AUTO-SUBMIT ON MAX FLAGS</label>
            <select value={cfg.autoSubmit ? 'on' : 'off'} onChange={e => set('autoSubmit', e.target.value === 'on')}>
              <option value="on">Yes — submit exam automatically</option>
              <option value="off">No — warn only</option>
            </select>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="primary" onClick={handleSave}>Save rules</Button>
      </div>
    </div>
  );
}
