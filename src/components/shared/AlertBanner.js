import React from 'react';
import styles from './AlertBanner.module.css';
import clsx from 'clsx';

export default function AlertBanner({ message, visible }) {
  return (
    <div className={clsx(styles.banner, visible && styles.visible)} role="alert" aria-live="assertive">
      <span className={styles.icon}>⚠️</span>
      <span className={styles.msg}>{message}</span>
    </div>
  );
}
