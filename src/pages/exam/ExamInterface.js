import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useExam } from '../../context/ExamContext';
import { useProctoring } from '../../context/ProctoringContext';
import { useTimer, useQuestionTimer } from '../../hooks/useTimer';

import QuestionCard from '../../components/exam/QuestionCard';
import QuestionNavigator from '../../components/exam/QuestionNavigator';
import CameraFeed from '../../components/exam/CameraFeed';
import FlagLog from '../../components/exam/FlagLog';
import AlertBanner from '../../components/shared/AlertBanner';
import Button from '../../components/shared/Button';

import styles from './ExamInterface.module.css';
import clsx from 'clsx';

export default function ExamInterface() {
  const { examId } = useParams();
  const navigate   = useNavigate();

  const { getExamById, answers, setAnswer, setTimePerQuestion, computeResult, setResult, session } = useExam();
  const { flags, alertMessage, alertVisible, cameraStream, startProctoring, stopProctoring } = useProctoring();
  const { startTracking, stopTracking } = useQuestionTimer();

  const exam = getExamById(examId);
  const questions = exam?.questions || [];

  const [currentIdx,   setCurrentIdx]   = useState(0);
  const [flagged,      setFlagged]       = useState([]);
  const [activeSection, setActiveSection] = useState(0);
  const [submitted,    setSubmitted]     = useState(false);
  const [confirmSub,   setConfirmSub]    = useState(false);

  const currentQ = questions[currentIdx];

  /* ── Proctoring ── */
  useEffect(() => {
    if (!cameraStream) {
      startProctoring({ camera: true, microphone: true });
    }
    return () => { /* keep stream alive during exam */ };
  }, []); // eslint-disable-line

  /* ── Timer ── */
  const handleExpire = useCallback(() => {
    toast.error('⏱ Time is up! Submitting your exam…');
    handleSubmit(true);
  }, []); // eslint-disable-line

  const { formatted, isWarning, isDanger, start, secondsLeft } = useTimer(
    (exam?.duration || 60) * 60,
    handleExpire,
    true
  );

  /* ── Question timer tracking ── */
  useEffect(() => {
    startTracking();
    return () => {
      const elapsed = stopTracking();
      if (currentQ && elapsed > 0) {
        setTimePerQuestion(currentQ.id, elapsed);
      }
    };
  }, [currentIdx]); // eslint-disable-line

  /* ── Navigate ── */
  const goTo = useCallback((idx) => {
    const elapsed = stopTracking();
    if (currentQ && elapsed > 0) setTimePerQuestion(currentQ.id, elapsed);
    setCurrentIdx(idx);
    startTracking();
    // Scroll to question card
    setTimeout(() => {
      document.getElementById(`q-${questions[idx]?.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  }, [currentQ, questions, startTracking, stopTracking, setTimePerQuestion]);

  const goPrev = () => currentIdx > 0 && goTo(currentIdx - 1);
  const goNext = () => currentIdx < questions.length - 1 && goTo(currentIdx + 1);

  /* ── Answer ── */
  const handleSelect = (idx) => {
    setAnswer(currentQ.id, idx);
  };

  /* ── Flag question ── */
  const toggleFlag = () => {
    setFlagged(prev =>
      prev.includes(currentQ.id)
        ? prev.filter(id => id !== currentQ.id)
        : [...prev, currentQ.id]
    );
  };

  /* ── Submit ── */
  const handleSubmit = useCallback((forced = false) => {
    if (!forced && !confirmSub) {
      setConfirmSub(true);
      return;
    }
    const elapsed = stopTracking();
    if (currentQ && elapsed > 0) setTimePerQuestion(currentQ.id, elapsed);
    setSubmitted(true);
    stopProctoring();
    const result = computeResult(examId);
    setResult(result);
    navigate(`/exam/${examId}/results`);
  }, [confirmSub, currentQ, stopTracking, setTimePerQuestion, stopProctoring, computeResult, examId, setResult, navigate]);

  /* ── Answered count ── */
  const answeredCount = questions.filter(q => answers[q.id] !== undefined).length;

  if (!exam) {
    return (
      <div className={styles.notFound}>
        <h2>Exam not found</h2>
        <Button onClick={() => navigate('/admin')}>Back to Admin</Button>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      {/* Proctor alert */}
      <AlertBanner message={alertMessage} visible={alertVisible} />

      {/* Confirm submit overlay */}
      {confirmSub && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <h3>Submit exam?</h3>
            <p>
              You have answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
              {answeredCount < questions.length && ` ${questions.length - answeredCount} are unanswered.`}
            </p>
            <div className={styles.confirmActions}>
              <Button variant="secondary" onClick={() => setConfirmSub(false)}>Continue exam</Button>
              <Button variant="primary" onClick={() => handleSubmit(true)}>Yes, submit →</Button>
            </div>
          </div>
        </div>
      )}

      {/* Top bar */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <span className={styles.logo}>PREP<span>VAULT</span></span>
          <div className={styles.examInfo}>
            <span className={styles.examTitle}>{exam.title}</span>
            {exam.sections?.[activeSection] && (
              <span className={styles.sectionTag}>{exam.sections[activeSection].name}</span>
            )}
          </div>
        </div>

        <div className={clsx(styles.timerBox, isWarning && styles.timerWarn, isDanger && styles.timerDanger)}>
          <span className={styles.timerDot} />
          <span className={styles.timerTime}>{formatted}</span>
        </div>

        <div className={styles.topRight}>
          <span className={styles.progress}>{answeredCount} / {questions.length} answered</span>
          <Button variant="danger" size="sm" onClick={() => handleSubmit(false)}>Submit Exam</Button>
        </div>
      </header>

      {/* Body */}
      <div className={styles.body}>
        {/* Questions area */}
        <div className={styles.questionsArea}>
          {/* Section tabs */}
          {exam.sections?.length > 1 && (
            <div className={styles.sectionTabs}>
              {exam.sections.map((sec, i) => (
                <button
                  key={sec.id}
                  className={clsx(styles.tabBtn, activeSection === i && styles.tabActive)}
                  onClick={() => setActiveSection(i)}
                >
                  {sec.name}
                </button>
              ))}
            </div>
          )}

          {/* Question cards — show only current in single-page mode or all scrollable */}
          {questions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              number={idx + 1}
              total={questions.length}
              selectedIndex={answers[q.id]}
              onSelect={(optIdx) => { setAnswer(q.id, optIdx); }}
              isCurrent={idx === currentIdx}
              examDuration={exam.duration}
            />
          ))}

          {/* Nav buttons */}
          <div className={styles.navRow}>
            <Button variant="secondary" size="sm" onClick={goPrev} disabled={currentIdx === 0}>← Previous</Button>
            <Button
              variant="secondary" size="sm"
              onClick={toggleFlag}
              className={flagged.includes(currentQ?.id) ? styles.flaggedBtn : ''}
            >
              {flagged.includes(currentQ?.id) ? '🚩 Flagged' : '🏳 Flag question'}
            </Button>
            <Button variant="secondary" size="sm" onClick={goNext} disabled={currentIdx === questions.length - 1}>Next →</Button>
          </div>
        </div>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          {/* Camera */}
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>LIVE CAMERA</div>
            <CameraFeed stream={cameraStream} compact />
          </div>

          {/* Q navigator */}
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>QUESTIONS</div>
            <QuestionNavigator
              questions={questions}
              answers={answers}
              currentIndex={currentIdx}
              flagged={flagged}
              onJump={goTo}
            />
          </div>

          {/* Flag log */}
          <div className={styles.sideSection}>
            <div className={styles.sideLabel}>
              PROCTOR FLAGS
              {flags.length > 0 && <span className={styles.flagCount}>{flags.length}</span>}
            </div>
            <FlagLog flags={flags} />
          </div>
        </aside>
      </div>
    </div>
  );
}
