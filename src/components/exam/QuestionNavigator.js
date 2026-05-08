import React from 'react';
import styles from './QuestionNavigator.module.css';
import clsx from 'clsx';

export default function QuestionNavigator({
  questions = [],
  answers = {},
  currentIndex,
  flagged = [],
  onJump,
}) {
  return (
    <div className={styles.wrap}>
      <div className={styles.grid}>
        {questions.map((q, idx) => {
          const answered = answers[q.id] !== undefined && answers[q.id] !== null;
          const isCurrent = idx === currentIndex;
          const isFlagged = flagged.includes(q.id);

          return (
            <button
              key={q.id}
              className={clsx(
                styles.qBtn,
                isCurrent && styles.current,
                answered && !isCurrent && styles.answered,
                isFlagged && !isCurrent && styles.flagged,
              )}
              onClick={() => onJump?.(idx)}
              title={`Question ${idx + 1}${answered ? ' (answered)' : ''}${isFlagged ? ' (flagged)' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={clsx(styles.dot, styles.answered)} />
          Answered
        </span>
        <span className={styles.legendItem}>
          <span className={clsx(styles.dot, styles.flagged)} />
          Flagged
        </span>
        <span className={styles.legendItem}>
          <span className={clsx(styles.dot, styles.unanswered)} />
          Skipped
        </span>
      </div>
    </div>
  );
}
