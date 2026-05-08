import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useExam } from '../../context/ExamContext';
import { useProctoring } from '../../context/ProctoringContext';
import Button from '../../components/shared/Button';
import styles from './ExamLobby.module.css';

export default function ExamLobby() {
  const { examId }  = useParams();
  const navigate    = useNavigate();
  const { getExamById, startSession } = useExam();
  const { startProctoring, cameraReady, micReady, cameraStream } = useProctoring();

  const exam = getExamById(examId);
  const videoRef = useRef(null);

  const [step, setStep]       = useState('info');   // 'info' | 'permissions' | 'ready'
  const [reqCam,   setReqCam] = useState(false);
  const [reqMic,   setReqMic] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraStream]);

  if (!exam) {
    return (
      <div className={styles.notFound}>
        <h2>Exam not found</h2>
        <Button variant="secondary" onClick={() => navigate('/admin/exams')}>Back to Exams</Button>
      </div>
    );
  }

  const handleRequestPermissions = async () => {
    setReqCam(true);
    setReqMic(true);
    await startProctoring({ camera: true, microphone: true });
    setStep('ready');
  };

  const handleStart = async () => {
    setStarting(true);
    startSession(examId);
    await new Promise(r => setTimeout(r, 400));
    navigate(`/exam/${examId}/take`);
  };

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <span className={styles.logo}>PREP<span>VAULT</span></span>
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>← Back to Admin</Button>
      </nav>

      <div className={styles.body}>
        {/* Left — exam info */}
        <div className={styles.info}>
          <div className={styles.examBadge}>{exam.subject}</div>
          <h1 className={styles.examTitle}>{exam.title}</h1>
          <p className={styles.examInstructions}>{exam.instructions || 'Answer all questions. Each question carries equal marks.'}</p>

          <div className={styles.metaGrid}>
            {[
              { label: 'Questions',  value: exam.questions?.length || 0 },
              { label: 'Duration',   value: `${exam.duration} min` },
              { label: 'Pass mark',  value: `${exam.passMark}%` },
              { label: 'Sections',   value: exam.sections?.length || 1 },
            ].map((m, i) => (
              <div key={i} className={styles.metaItem}>
                <span className={styles.metaVal}>{m.value}</span>
                <span className={styles.metaLabel}>{m.label}</span>
              </div>
            ))}
          </div>

          {exam.sections?.length > 1 && (
            <div className={styles.sectionList}>
              <div className={styles.secHeader}>Sections</div>
              {exam.sections.map(sec => (
                <div key={sec.id} className={styles.secRow}>
                  <span>{sec.name}</span>
                  <span className={styles.secTime}>{sec.timeLimit} min</span>
                </div>
              ))}
            </div>
          )}

          <div className={styles.proctoringNote}>
            <span className={styles.procIcon}>🔒</span>
            <div>
              <strong>Proctoring is enabled</strong>
              <p>Your camera and microphone will be monitored. Tab switches, suspicious sounds, and screen changes will be flagged.</p>
            </div>
          </div>
        </div>

        {/* Right — camera check */}
        <div className={styles.camPanel}>
          <div className={styles.camHeader}>
            <h3>Camera check</h3>
            <p>Make sure you're clearly visible before starting</p>
          </div>

          <div className={styles.videoBox}>
            {cameraStream ? (
              <video ref={videoRef} className={styles.video} muted playsInline autoPlay />
            ) : (
              <div className={styles.noVideo}>
                <span>📷</span>
                <p>Camera not yet connected</p>
              </div>
            )}
            {cameraStream && (
              <div className={styles.liveTag}>
                <span className={styles.liveDot} /> LIVE
              </div>
            )}
          </div>

          <div className={styles.permChecks}>
            <div className={`${styles.check} ${cameraReady ? styles.ok : styles.pending}`}>
              <span>{cameraReady ? '✓' : '○'}</span> Camera access
            </div>
            <div className={`${styles.check} ${micReady ? styles.ok : styles.pending}`}>
              <span>{micReady ? '✓' : '○'}</span> Microphone access
            </div>
          </div>

          {step === 'info' && (
            <Button variant="primary" fullWidth onClick={handleRequestPermissions}>
              Allow Camera & Microphone
            </Button>
          )}
          {step === 'ready' && (
            <Button variant="primary" fullWidth loading={starting} onClick={handleStart}>
              {starting ? 'Starting…' : 'Start Exam →'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
