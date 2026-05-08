// AdminResults.js
import React from 'react';
import { useExam } from '../../context/ExamContext';
import styles from './AdminResults.module.css';
import { Link } from 'react-router-dom';

export default function AdminResults() {
  const { lastResult } = useExam();

  if (!lastResult) {
    return (
      <div className={styles.page}>
        <h2 className={styles.title}>Results log</h2>
        <p className={styles.sub}>No completed sessions yet in this browser session.</p>
        <div className={styles.empty}>
          <p>Complete an exam to see results here.</p>
          <Link to="/admin/exams" className={styles.link}>Go to Exams →</Link>
        </div>
      </div>
    );
  }

  const r = lastResult;
  const avgTime = r.questionResults.length
    ? Math.round(r.questionResults.reduce((s, q) => s + q.timeSpent, 0) / r.questionResults.length)
    : 0;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Results log</h2>
          <p className={styles.sub}>Most recent session — {r.examTitle}</p>
        </div>
        <span className={`${styles.badge} ${r.passed ? styles.pass : styles.fail}`}>
          {r.passed ? 'PASS' : 'FAIL'}
        </span>
      </div>

      <div className={styles.statsRow}>
        {[
          { label: 'SCORE',       value: `${r.score}%`, color: r.score >= 70 ? 'var(--success)' : r.score >= 50 ? 'var(--warn)' : 'var(--danger)' },
          { label: 'CORRECT',     value: `${r.correct}/${r.total}`, color: 'var(--success)' },
          { label: 'WRONG',       value: r.wrong,  color: 'var(--danger)' },
          { label: 'FLAGS',       value: r.flags.length, color: r.flags.length > 0 ? 'var(--warn)' : 'var(--muted)' },
          { label: 'TIME USED',   value: fmtTime(r.timeUsed) },
          { label: 'AVG / Q',     value: `${avgTime}s` },
        ].map((s, i) => (
          <div key={i} className={styles.stat}>
            <div className={styles.statVal} style={s.color ? { color: s.color } : {}}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {r.flags.length > 0 && (
        <div className={styles.panel}>
          <h3>Proctor flags ({r.flags.length})</h3>
          {r.flags.map((f, i) => (
            <div key={i} className={styles.flagItem}>
              <span className={styles.flagTime}>{f.time}</span>
              <span className={styles.flagMsg}>{f.message}</span>
            </div>
          ))}
        </div>
      )}

      <div className={styles.panel}>
        <h3>Question breakdown</h3>
        <table className={styles.table}>
          <thead>
            <tr><th>#</th><th>RESULT</th><th>TIME SPENT</th><th>SPEED</th></tr>
          </thead>
          <tbody>
            {r.questionResults.map((q, i) => {
              const speed = getSpeed(q.timeSpent, r.timeUsed, r.total);
              return (
                <tr key={q.id}>
                  <td className={styles.qNum}>Q{i + 1}</td>
                  <td>
                    <span className={`${styles.res} ${q.isSkipped ? styles.skip : q.isCorrect ? styles.correct : styles.wrong}`}>
                      {q.isSkipped ? 'Skipped' : q.isCorrect ? '✓ Correct' : '✗ Wrong'}
                    </span>
                  </td>
                  <td className={styles.mono}>{q.timeSpent}s</td>
                  <td>
                    <span className={`${styles.speed} ${styles[speed.cls]}`}>{speed.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}m ${sec}s`;
}

function getSpeed(timeSpent, totalTime, total) {
  if (!timeSpent) return { label: 'skipped', cls: 'skip' };
  const avg = totalTime / total;
  const r = timeSpent / avg;
  if (r < 0.5)  return { label: 'fast',      cls: 'fast' };
  if (r < 1.2)  return { label: 'on track',  cls: 'good' };
  if (r < 2.0)  return { label: 'slow',      cls: 'slow' };
  return              { label: 'very slow',  cls: 'verySlow' };
}
