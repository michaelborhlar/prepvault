import React from 'react';
import { Link } from 'react-router-dom';
import { useExam } from '../../context/ExamContext';
import styles from './AdminDashboard.module.css';
import Button from '../../components/shared/Button';

export default function AdminDashboard() {
  const { exams } = useExam();

  const active = exams.filter(e => e.status === 'active').length;
  const totalQ = exams.reduce((s, e) => s + (e.questions?.length || 0), 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Dashboard</h2>
          <p className={styles.sub}>Your exam environment at a glance</p>
        </div>
        <Link to="/admin/create">
          <Button variant="primary" size="sm">+ New Exam</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className={styles.statsRow}>
        {[
          { label: 'TOTAL EXAMS',   value: exams.length,          sub: `${active} active` },
          { label: 'QUESTIONS',      value: totalQ,                sub: 'across all exams' },
          { label: 'AVG PASS MARK', value: '50%',                 sub: 'default threshold', color: 'var(--success)' },
          { label: 'FLAGS LOGGED',   value: 0,                    sub: 'this session',       color: 'var(--warn)' },
        ].map((s, i) => (
          <div key={i} className={styles.statCard}>
            <div className={styles.statLabel}>{s.label}</div>
            <div className={styles.statValue} style={s.color ? { color: s.color } : {}}>{s.value}</div>
            <div className={styles.statSub}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Exam table */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <h3>Exams</h3>
          <Link to="/admin/exams" className={styles.viewAll}>View all →</Link>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>NAME</th><th>QUESTIONS</th><th>DURATION</th><th>STATUS</th><th></th>
              </tr>
            </thead>
            <tbody>
              {exams.map(exam => (
                <tr key={exam.id}>
                  <td className={styles.examName}>{exam.title}</td>
                  <td>{exam.questions?.length || 0}</td>
                  <td>{exam.duration} min</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[exam.status]}`}>
                      {exam.status}
                    </span>
                  </td>
                  <td>
                    <Link to={`/exam/${exam.id}/lobby`}>
                      <Button variant="ghost" size="sm">Start →</Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
