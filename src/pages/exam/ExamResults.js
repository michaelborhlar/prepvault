import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useExam } from '../../context/ExamContext';
import Button from '../../components/shared/Button';
import styles from './ExamResults.module.css';
import clsx from 'clsx';

const OPT_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function fmtTime(s) {
  if (!s) return '—';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

function getSpeedInfo(timeSpent, avgTime) {
  if (!timeSpent) return { label: 'skipped', cls: 'skip' };
  const r = timeSpent / (avgTime || 1);
  if (r < 0.5)  return { label: '⚡ fast',      cls: 'fast' };
  if (r < 1.2)  return { label: '✓ on track',   cls: 'good' };
  if (r < 2.0)  return { label: '🐢 slow',       cls: 'slow' };
  return              { label: '🐌 very slow',   cls: 'verySlow' };
}

function ScoreRing({ score, passed }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className={styles.ringWrap}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#1e1e28" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }}
        />
      </svg>
      <div className={styles.ringInner}>
        <span className={styles.ringScore} style={{ color }}>{score}%</span>
        <span className={styles.ringLabel}>{passed ? 'PASS' : 'FAIL'}</span>
      </div>
    </div>
  );
}

export default function ExamResults() {
  const { examId }   = useParams();
  const navigate     = useNavigate();
  const { lastResult, getExamById } = useExam();
  const exam = getExamById(examId);

  const [filter, setFilter] = useState('all'); // all | wrong | correct | skipped

  // Use stored result or recompute
  const r = lastResult?.examId === examId ? lastResult : null;

  if (!r) {
    return (
      <div className={styles.notFound}>
        <h2>No results found</h2>
        <p>Complete the exam first.</p>
        <Button onClick={() => navigate(`/exam/${examId}/lobby`)}>Retake exam →</Button>
      </div>
    );
  }

  const avgTime = r.questionResults.length
    ? r.timeUsed / r.questionResults.length
    : 60;

  const filtered = r.questionResults.filter(q => {
    if (filter === 'wrong')   return !q.isCorrect && !q.isSkipped;
    if (filter === 'correct') return q.isCorrect;
    if (filter === 'skipped') return q.isSkipped;
    return true;
  });

  return (
    <div className={styles.page}>
      {/* Nav */}
      <nav className={styles.nav}>
        <span className={styles.logo}>PREP<span>VAULT</span></span>
        <div className={styles.navRight}>
          <Link to="/admin/results"><Button variant="ghost" size="sm">Results Log</Button></Link>
          <Link to="/admin"><Button variant="ghost" size="sm">Admin →</Button></Link>
        </div>
      </nav>

      <div className={styles.content}>
        {/* Hero */}
        <div className={styles.hero}>
          <ScoreRing score={r.score} passed={r.passed} />
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>
              {r.passed
                ? r.score >= 80 ? 'Excellent work! 🎉' : 'Good effort! ✓'
                : 'Keep practising. You'll get there.'}
            </h1>
            <p className={styles.heroSub}>{r.examTitle} · {new Date(r.completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          {[
            { label: 'Correct',    value: `${r.correct}/${r.total}`, color: 'var(--success)' },
            { label: 'Wrong',      value: r.wrong,                   color: 'var(--danger)' },
            { label: 'Skipped',    value: r.skipped,                 color: 'var(--muted)' },
            { label: 'Time used',  value: fmtTime(r.timeUsed) },
            { label: 'Avg / Q',    value: `${Math.round(avgTime)}s` },
            { label: 'Flags',      value: r.flags.length,            color: r.flags.length > 0 ? 'var(--warn)' : 'var(--muted)' },
          ].map((s, i) => (
            <div key={i} className={styles.stat}>
              <span className={styles.statVal} style={s.color ? { color: s.color } : {}}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Flags panel */}
        {r.flags.length > 0 && (
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>
              Proctor report
              <span className={styles.flagBadge}>{r.flags.length} flags</span>
            </h3>
            <div className={styles.flagList}>
              {r.flags.map((f, i) => (
                <div key={i} className={styles.flagItem}>
                  <span className={styles.flagTime}>{f.time}</span>
                  <span className={styles.flagMsg}>{f.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Question review */}
        <div className={styles.panel}>
          <div className={styles.reviewHeader}>
            <h3 className={styles.panelTitle}>Question review</h3>
            <div className={styles.filterRow}>
              {[
                { key: 'all',     label: 'All' },
                { key: 'wrong',   label: `Wrong (${r.wrong})` },
                { key: 'correct', label: `Correct (${r.correct})` },
                { key: 'skipped', label: `Skipped (${r.skipped})` },
              ].map(f => (
                <button
                  key={f.key}
                  className={clsx(styles.filterBtn, filter === f.key && styles.filterActive)}
                  onClick={() => setFilter(f.key)}
                >{f.label}</button>
              ))}
            </div>
          </div>

          <div className={styles.reviewList}>
            {filtered.map((q, i) => {
              const speed = getSpeedInfo(q.timeSpent, avgTime);
              return (
                <div key={q.id} className={clsx(styles.reviewItem, q.isCorrect && styles.riCorrect, !q.isCorrect && !q.isSkipped && styles.riWrong, q.isSkipped && styles.riSkip)}>
                  <div className={styles.riHeader}>
                    <div className={styles.riMeta}>
                      <span className={styles.riNum}>Q{q.number}</span>
                      <span className={clsx(styles.riResult, q.isCorrect && styles.correct, !q.isCorrect && !q.isSkipped && styles.wrong, q.isSkipped && styles.skip)}>
                        {q.isSkipped ? 'Skipped' : q.isCorrect ? '✓ Correct' : '✗ Wrong'}
                      </span>
                      <span className={clsx(styles.speedChip, styles[speed.cls])}>{speed.label} · {fmtTime(q.timeSpent)}</span>
                    </div>
                  </div>

                  <p className={styles.riText}>{q.text}</p>

                  {q.image && (
                    <div className={styles.riImgWrap}>
                      <img src={q.image} alt="question diagram" className={styles.riImg} />
                    </div>
                  )}

                  <div className={styles.riOptions}>
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className={clsx(
                          styles.riOpt,
                          idx === q.correctIndex && styles.riOptCorrect,
                          idx === q.chosenIndex && idx !== q.correctIndex && styles.riOptWrong,
                        )}
                      >
                        <span className={styles.riOptKey}>{OPT_LETTERS[idx]}</span>
                        <span className={styles.riOptText}>{opt}</span>
                        {idx === q.correctIndex && <span className={styles.riTag}>correct answer</span>}
                        {idx === q.chosenIndex && idx !== q.correctIndex && <span className={styles.riTagWrong}>your answer</span>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/admin')}>← Back to Admin</Button>
          <Button variant="primary" onClick={() => navigate(`/exam/${examId}/lobby`)}>Retake Exam</Button>
        </div>
      </div>
    </div>
  );
}
