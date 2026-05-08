import React from 'react';
import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css';
import Button from '../components/shared/Button';

const FEATURES = [
  { icon: '📄', title: 'Word doc upload', desc: 'Upload questions and answers as .docx files — images supported inline.' },
  { icon: '🎥', title: 'Live camera feed', desc: 'Small live preview at the bottom of the exam with AI face detection.' },
  { icon: '⚡', title: 'Speed per question', desc: 'Visual bar shows how fast you answered relative to available time.' },
  { icon: '🔒', title: 'Tab & sound detection', desc: 'Flags tab switches, background sounds, and suspicious keyboard use.' },
  { icon: '📊', title: 'Instant results', desc: 'Score, correct answers, flag report, and full question review shown immediately.' },
  { icon: '📁', title: 'Multi-section exams', desc: 'Split your exam into sections, each with its own question set and timer.' },
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      {/* Topbar */}
      <nav className={styles.nav}>
        <span className={styles.logo}>PREP<span>VAULT</span></span>
        <div className={styles.navLinks}>
          <Link to="/admin" className={styles.navLink}>Admin</Link>
          <Link to="/exam/exam-001/lobby">
            <Button variant="primary" size="sm">Take Exam →</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.badge}>AI-PROCTORED EXAM PREP SYSTEM</div>
        <h1 className={styles.h1}>
          Practice under<br /><em>real pressure.</em>
        </h1>
        <p className={styles.heroSub}>
          Upload your questions, set your timer, and take exams with full AI proctoring —
          camera monitoring, tab detection, and instant results.
        </p>
        <div className={styles.actions}>
          <Link to="/admin/create">
            <Button variant="primary" size="lg">Set Up Exam →</Button>
          </Link>
          <Link to="/exam/exam-001/lobby">
            <Button variant="secondary" size="lg">Take Demo Exam</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className={styles.featLabel}>FEATURES</div>
        <div className={styles.featGrid}>
          {FEATURES.map((f, i) => (
            <div key={i} className={styles.featCard}>
              <span className={styles.featIcon}>{f.icon}</span>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Routes explanation */}
      <section className={styles.routes}>
        <div className={styles.routeCard}>
          <div className={styles.routePath}>/admin</div>
          <div className={styles.routeDesc}>Create exams, upload questions, configure proctoring rules, view results log.</div>
        </div>
        <div className={styles.routeCard}>
          <div className={styles.routePath}>/exam/:id/lobby</div>
          <div className={styles.routeDesc}>Exam lobby — camera check, permissions setup, then start the timed test.</div>
        </div>
        <div className={styles.routeCard}>
          <div className={styles.routePath}>/exam/:id/results</div>
          <div className={styles.routeDesc}>Instant results with per-question review, speed analysis, and proctor flags.</div>
        </div>
      </section>

      <footer className={styles.footer}>
        <span className={styles.footerLogo}>PREPVAULT</span>
        <span className={styles.footerSub}>Built for self-practice. No data leaves your browser.</span>
      </footer>
    </div>
  );
}
