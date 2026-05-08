import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useExam } from '../../context/ExamContext';
import { useDocxParser } from '../../hooks/useDocxParser';
import FileUploadZone from '../../components/admin/FileUploadZone';
import Button from '../../components/shared/Button';
import styles from './AdminCreate.module.css';

const DEFAULT_SECTION = { id: '', name: '', type: 'mcq', timeLimit: 30 };

export default function AdminCreate() {
  const navigate = useNavigate();
  const { addExam } = useExam();
  const { parseQuestionsDoc, parseAnswersDoc, parsing } = useDocxParser();

  const [form, setForm] = useState({
    title: '',
    subject: 'Engineering',
    duration: 60,
    passMark: 50,
    instructions: '',
    cameraEnabled: true,
    soundEnabled: true,
    tabAction: 'flag',
    maxFlags: 3,
  });

  const [sections, setSections] = useState([
    { id: 's1', name: 'Section A — Objectives', type: 'mcq', timeLimit: 60 },
  ]);

  const [qFile,    setQFile]    = useState(null);
  const [aFile,    setAFile]    = useState(null);
  const [parsedQs, setParsedQs] = useState([]);
  const [ansMap,   setAnsMap]   = useState({});
  const [saving,   setSaving]   = useState(false);

  /* ── Field helpers ── */
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const updateSection = (idx, key, val) => {
    setSections(prev => prev.map((s, i) => i === idx ? { ...s, [key]: val } : s));
  };

  const addSection = () => {
    setSections(prev => [...prev, {
      ...DEFAULT_SECTION,
      id: `s${Date.now()}`,
      name: `Section ${String.fromCharCode(65 + prev.length)}`,
      timeLimit: form.duration,
    }]);
  };

  const removeSection = (idx) => {
    setSections(prev => prev.filter((_, i) => i !== idx));
  };

  /* ── File handlers ── */
  const handleQFile = useCallback(async (file) => {
    setQFile(file);
    const qs = await parseQuestionsDoc(file);
    if (qs.length === 0) {
      toast.error('Could not parse questions — check the document format.');
      return;
    }
    setParsedQs(qs);
    toast.success(`✓ Parsed ${qs.length} questions`);
  }, [parseQuestionsDoc]);

  const handleAFile = useCallback(async (file) => {
    setAFile(file);
    const map = await parseAnswersDoc(file);
    if (Object.keys(map).length === 0) {
      toast.error('Could not parse answers — check the document format.');
      return;
    }
    setAnsMap(map);
    toast.success(`✓ Parsed ${Object.keys(map).length} answers`);
  }, [parseAnswersDoc]);

  /* ── Merge questions + answers ── */
  const buildQuestions = useCallback(() => {
    return parsedQs.map(q => ({
      ...q,
      sectionId: sections[0]?.id || 's1',
      correctIndex: ansMap[q.number] !== undefined ? ansMap[q.number] : 0,
    }));
  }, [parsedQs, ansMap, sections]);

  /* ── Save / Publish ── */
  const handlePublish = async () => {
    if (!form.title.trim()) { toast.error('Please enter an exam title.'); return; }

    setSaving(true);
    const questions = buildQuestions();

    const exam = {
      id: `exam-${Date.now()}`,
      ...form,
      duration: Number(form.duration),
      passMark: Number(form.passMark),
      maxFlags: Number(form.maxFlags),
      sections,
      questions,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
    };

    await new Promise(r => setTimeout(r, 600)); // simulate API
    addExam(exam);
    setSaving(false);
    toast.success('Exam published!');
    navigate(`/exam/${exam.id}/lobby`);
  };

  const handleDraft = async () => {
    if (!form.title.trim()) { toast.error('Please enter an exam title.'); return; }
    setSaving(true);
    const exam = {
      id: `exam-${Date.now()}`,
      ...form,
      duration: Number(form.duration),
      passMark: Number(form.passMark),
      maxFlags: Number(form.maxFlags),
      sections,
      questions: buildQuestions(),
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
    };
    await new Promise(r => setTimeout(r, 400));
    addExam(exam);
    setSaving(false);
    toast.success('Saved as draft.');
    navigate('/admin/exams');
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Create exam</h2>
        <p className={styles.sub}>Upload your documents and configure settings</p>
      </div>

      {/* Basic info */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Basic info</h3>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>EXAM TITLE</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Civil Engineering Finals" />
          </div>
          <div className={styles.field}>
            <label>SUBJECT</label>
            <select value={form.subject} onChange={e => set('subject', e.target.value)}>
              {['Engineering','Sciences','Mathematics','Law','Medicine','General'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>DURATION (minutes)</label>
            <input type="number" min={5} max={300} value={form.duration} onChange={e => set('duration', e.target.value)} />
          </div>
          <div className={styles.field}>
            <label>PASS MARK (%)</label>
            <input type="number" min={1} max={100} value={form.passMark} onChange={e => set('passMark', e.target.value)} />
          </div>
        </div>
        <div className={styles.field}>
          <label>INSTRUCTIONS (optional)</label>
          <textarea value={form.instructions} onChange={e => set('instructions', e.target.value)} placeholder="Any specific instructions for this exam..." />
        </div>
      </div>

      {/* Sections */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Sections <span className={styles.optional}>optional — leave as one section if not needed</span></h3>
        <div className={styles.sectionList}>
          {sections.map((sec, idx) => (
            <div key={sec.id} className={styles.sectionRow}>
              <div className={styles.secFields}>
                <input
                  className={styles.secName}
                  value={sec.name}
                  onChange={e => updateSection(idx, 'name', e.target.value)}
                  placeholder="Section name"
                />
                <select value={sec.type} onChange={e => updateSection(idx, 'type', e.target.value)} className={styles.secType}>
                  <option value="mcq">Multiple choice</option>
                  <option value="short">Short answer</option>
                  <option value="essay">Essay</option>
                </select>
                <div className={styles.secTime}>
                  <input type="number" min={1} value={sec.timeLimit} onChange={e => updateSection(idx, 'timeLimit', Number(e.target.value))} />
                  <span>min</span>
                </div>
              </div>
              {sections.length > 1 && (
                <button className={styles.removeBtn} onClick={() => removeSection(idx)}>✕</button>
              )}
            </div>
          ))}
        </div>
        <button className={styles.addSectionBtn} onClick={addSection}>+ Add Section</button>
      </div>

      {/* Questions upload */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Questions document</h3>
        <p className={styles.formatHint}>
          Format each question as: <code>Q1. Question text?</code> then <code>A. Option</code> <code>B. Option</code> etc. Images can be embedded inline in the .docx.
        </p>
        <FileUploadZone
          label="Upload questions.docx"
          description="Each question on its own paragraph, options on separate lines labelled A–D"
          icon="📄"
          onFile={handleQFile}
          file={qFile}
          loading={parsing && qFile && !parsedQs.length}
        />
        {parsedQs.length > 0 && (
          <div className={styles.parsedCount}>
            ✓ {parsedQs.length} questions parsed · {parsedQs.filter(q => q.image).length} with images
          </div>
        )}
      </div>

      {/* Answers upload */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Answers document</h3>
        <p className={styles.formatHint}>
          Format: <code>1. B</code> or <code>Q1: C</code> — one answer per line, matched by question number.
        </p>
        <FileUploadZone
          label="Upload answers.docx"
          description="Answer key — one line per question, e.g. '1. B' or 'Q1: C'"
          icon="📋"
          onFile={handleAFile}
          file={aFile}
          loading={parsing && aFile && !Object.keys(ansMap).length}
        />
        {Object.keys(ansMap).length > 0 && (
          <div className={styles.parsedCount}>
            ✓ {Object.keys(ansMap).length} answers mapped
          </div>
        )}
      </div>

      {/* Proctoring settings */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Proctoring settings</h3>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>CAMERA MONITORING</label>
            <select value={form.cameraEnabled ? 'on' : 'off'} onChange={e => set('cameraEnabled', e.target.value === 'on')}>
              <option value="on">Enabled — flag suspicious movement</option>
              <option value="off">Disabled</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>SOUND DETECTION</label>
            <select value={form.soundEnabled ? 'on' : 'off'} onChange={e => set('soundEnabled', e.target.value === 'on')}>
              <option value="on">Enabled — flag background voices</option>
              <option value="off">Disabled</option>
            </select>
          </div>
        </div>
        <div className={styles.row2}>
          <div className={styles.field}>
            <label>TAB SWITCHING</label>
            <select value={form.tabAction} onChange={e => set('tabAction', e.target.value)}>
              <option value="flag">Flag and warn only</option>
              <option value="submit">Flag and auto-submit</option>
              <option value="off">Disabled</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>MAX FLAGS BEFORE AUTO-SUBMIT</label>
            <input type="number" min={1} max={20} value={form.maxFlags} onChange={e => set('maxFlags', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={handleDraft} loading={saving}>Save as draft</Button>
        <Button variant="primary" onClick={handlePublish} loading={saving}>Publish & Open Lobby →</Button>
      </div>
    </div>
  );
}
