import React from 'react';
import styles from './FlagLog.module.css';

const FLAG_ICONS = {
  tab:      '🔀',
  window:   '🖥️',
  sound:    '🔊',
  keyboard: '⌨️',
  camera:   '📷',
};

export default function FlagLog({ flags = [] }) {
  if (flags.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>✓</span>
        <p>No flags raised</p>
      </div>
    );
  }

  return (
    <div className={styles.log}>
      {flags.map((flag, i) => (
        <div key={i} className={styles.item}>
          <span className={styles.time}>{flag.time}</span>
          <span className={styles.msg}>
            {FLAG_ICONS[flag.type] || '⚠️'} {flag.message.replace(/^[^\s]+ /, '')}
          </span>
        </div>
      ))}
    </div>
  );
}
