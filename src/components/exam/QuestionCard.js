import React from 'react';
import styles from './QuestionCard.module.css';
import clsx from 'clsx';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function getSpeedLabel(timeSpent, totalDuration, totalQuestions) {
  if (!timeSpent) return null;
  const avgAllowed = (totalDuration * 60) / totalQuestions;
  const ratio = timeSpent / avgAllowed;
  if (ratio < 0.5)  return { label: 'fast',   fill: 80,  cls: 'fast' };
  if (ratio < 1.2)  return { label: 'good',   fill: 55,  cls: 'good' };
  if (ratio < 2.0)  return { label: 'slow',   fill: 30,  cls: 'slow' };
  return              { label: 'very slow', fill: 12, cls: 'verySlow' };
}

export default function QuestionCard({
  question,
  number,
  total,
  selectedIndex,
  onSelect,
  isCurrent,
  timeSpent,      // seconds spent on this question
  examDuration,   // minutes
  readOnly = false,
}) {
  const speed = getSpeedLabel(timeSpent, examDuration, total);

  return (
    <div className={clsx(styles.card, isCurrent && styles.active)} id={`q-${question.id}`}>
      {/* Header */}
      <div className={styles.header}>
        <span className={styles.qNum}>
          QUESTION {String(number).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        {speed && (
          <div className={styles.speedWrap}>
            <div className={styles.speedBar}>
              <div
                className={clsx(styles.speedFill, styles[speed.cls])}
                style={{ width: `${speed.fill}%` }}
              />
            </div>
            <span className={clsx(styles.speedLabel, styles[speed.cls])}>
              {timeSpent}s · {speed.label}
            </span>
          </div>
        )}
      </div>

      {/* Question text */}
      <p className={styles.qText}>{question.text}</p>

      {/* Question image (if any) */}
      {question.image && (
        <div className={styles.imgWrap}>
          <img src={question.image} alt={`Question ${number} diagram`} className={styles.qImg} />
        </div>
      )}

      {/* Options */}
      <div className={styles.options}>
        {question.options.map((opt, idx) => (
          <div
            key={idx}
            className={clsx(
              styles.option,
              selectedIndex === idx && styles.selected,
              readOnly && styles.readOnly,
            )}
            onClick={() => !readOnly && onSelect && onSelect(idx)}
            role={readOnly ? undefined : 'button'}
            tabIndex={readOnly ? undefined : 0}
            onKeyDown={e => !readOnly && e.key === 'Enter' && onSelect?.(idx)}
            aria-pressed={selectedIndex === idx}
          >
            <span className={styles.optKey}>{OPTION_LETTERS[idx]}</span>
            <span className={styles.optText}>{opt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
