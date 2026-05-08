// AdminExams.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useExam } from '../../context/ExamContext';
import Button from '../../components/shared/Button';
import styles from './AdminExams.module.css';
import toast from 'react-hot-toast';

export default function AdminExams() {
  const { exams, deleteExam } = useExam();
  const navigate = useNavigate();

  const handleDelete = (id, title) => {
    if (window.confirm(`Delete "${title}"?`)) {
      deleteExam(id);
      toast.success('Exam deleted.');
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>All exams</h2>
          <p className={styles.sub}>{exams.length} exams in your library</p>
        </div>
        <Link to="/admin/create">
          <Button variant="primary" size="sm">+ New Exam</Button>
        </Link>
      </div>

      {exams.length === 0 ? (
        <div className={styles.empty}>
          <p>No exams yet.</p>
          <Link to="/admin/create"><Button variant="primary">Create your first exam →</Button></Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {exams.map(exam => (
            <div key={exam.id} className={styles.examCard}>
              <div className={styles.cardTop}>
                <div>
                  <h4 className={styles.examTitle}>{exam.title}</h4>
                  <p className={styles.examMeta}>{exam.subject} · {exam.questions?.length || 0} questions · {exam.duration} min</p>
                </div>
                <span className={`${styles.badge} ${styles[exam.status]}`}>{exam.status}</span>
              </div>
              <div className={styles.cardStats}>
                <div className={styles.stat}><span>{exam.sections?.length || 1}</span><label>sections</label></div>
                <div className={styles.stat}><span>{exam.passMark}%</span><label>pass mark</label></div>
                <div className={styles.stat}><span>{exam.cameraEnabled ? 'On' : 'Off'}</span><label>camera</label></div>
              </div>
              <div className={styles.cardActions}>
                <Button variant="primary" size="sm" onClick={() => navigate(`/exam/${exam.id}/lobby`)}>Start Exam</Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(exam.id, exam.title)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
