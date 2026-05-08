import React, { createContext, useContext, useReducer, useCallback } from 'react';

const ExamContext = createContext(null);

const initialState = {
  exams: [
    {
      id: 'exam-001',
      title: 'Civil Engineering Fundamentals',
      subject: 'Engineering',
      duration: 60,
      passMark: 50,
      instructions: 'Answer all questions. Each question carries equal marks.',
      sections: [
        { id: 's1', name: 'Section A — Objectives', type: 'mcq', questionCount: 40, timeLimit: 60 },
      ],
      questions: [
        {
          id: 'q1', sectionId: 's1', number: 1,
          text: 'What is the primary function of a retaining wall in civil engineering structures?',
          image: null,
          options: [
            'To support overhead loads from beams and slabs',
            'To hold back soil or other materials and prevent slope erosion',
            'To distribute foundation loads to the subsoil evenly',
            'To provide waterproofing to basement structures',
          ],
          correctIndex: 1,
        },
        {
          id: 'q2', sectionId: 's1', number: 2,
          text: 'In highway engineering, what does "CBR" stand for and what does it measure?',
          image: null,
          options: [
            'Concrete Bending Ratio — tensile strength of concrete members',
            'California Bearing Ratio — bearing strength of subgrade soil',
            'Compressive Bearing Resistance — axial pile capacity',
            'Critical Bridge Rating — load-carrying capacity of bridges',
          ],
          correctIndex: 1,
        },
        {
          id: 'q3', sectionId: 's1', number: 3,
          text: 'Which type of foundation is most suitable for construction on very soft or loose soil where bearing capacity is low?',
          image: null,
          options: [
            'Strip foundation',
            'Pad foundation',
            'Raft (mat) foundation',
            'Stepped foundation',
          ],
          correctIndex: 2,
        },
        {
          id: 'q4', sectionId: 's1', number: 4,
          text: 'What is the water-cement ratio and how does it affect the strength of concrete?',
          image: null,
          options: [
            'Ratio of water to aggregate — higher ratio means higher workability only',
            'Ratio of water to cement by weight — lower ratio gives higher strength',
            'Ratio of water to cement by volume — higher ratio gives higher strength',
            'Ratio of water to sand — does not affect concrete strength',
          ],
          correctIndex: 1,
        },
        {
          id: 'q5', sectionId: 's1', number: 5,
          text: 'In structural engineering, what does the term "dead load" refer to?',
          image: null,
          options: [
            'Loads caused by wind and seismic activity',
            'Temporary loads from construction equipment',
            'The permanent static weight of the structure itself',
            'Loads from occupants and moveable equipment',
          ],
          correctIndex: 2,
        },
      ],
      createdAt: '2026-05-01',
      status: 'active',
    },
    {
      id: 'exam-002',
      title: 'JAMB Physics Mock 2026',
      subject: 'Sciences',
      duration: 90,
      passMark: 50,
      instructions: 'This is a mock exam. You have 90 minutes for 50 questions.',
      sections: [
        { id: 's1', name: 'Physics Objectives', type: 'mcq', questionCount: 50, timeLimit: 90 },
      ],
      questions: [],
      createdAt: '2026-05-03',
      status: 'active',
    },
  ],

  // Active session answers: { [questionId]: selectedIndex }
  answers: {},

  // Time spent per question in seconds: { [questionId]: seconds }
  timePerQuestion: {},

  // Current session metadata
  session: null,

  // Results of last completed exam
  lastResult: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ANSWER':
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.index },
      };

    case 'SET_TIME_PER_QUESTION':
      return {
        ...state,
        timePerQuestion: {
          ...state.timePerQuestion,
          [action.questionId]: action.seconds,
        },
      };

    case 'START_SESSION':
      return {
        ...state,
        answers: {},
        timePerQuestion: {},
        session: {
          examId: action.examId,
          startedAt: Date.now(),
          flags: [],
        },
      };

    case 'ADD_FLAG':
      return {
        ...state,
        session: state.session
          ? { ...state.session, flags: [...state.session.flags, action.flag] }
          : state.session,
      };

    case 'SET_RESULT':
      return { ...state, lastResult: action.result };

    case 'ADD_EXAM':
      return { ...state, exams: [action.exam, ...state.exams] };

    case 'UPDATE_EXAM':
      return {
        ...state,
        exams: state.exams.map(e => e.id === action.exam.id ? action.exam : e),
      };

    case 'DELETE_EXAM':
      return { ...state, exams: state.exams.filter(e => e.id !== action.examId) };

    default:
      return state;
  }
}

export function ExamProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setAnswer = useCallback((questionId, index) =>
    dispatch({ type: 'SET_ANSWER', questionId, index }), []);

  const setTimePerQuestion = useCallback((questionId, seconds) =>
    dispatch({ type: 'SET_TIME_PER_QUESTION', questionId, seconds }), []);

  const startSession = useCallback((examId) =>
    dispatch({ type: 'START_SESSION', examId }), []);

  const addFlag = useCallback((flag) =>
    dispatch({ type: 'ADD_FLAG', flag }), []);

  const setResult = useCallback((result) =>
    dispatch({ type: 'SET_RESULT', result }), []);

  const addExam = useCallback((exam) =>
    dispatch({ type: 'ADD_EXAM', exam }), []);

  const updateExam = useCallback((exam) =>
    dispatch({ type: 'UPDATE_EXAM', exam }), []);

  const deleteExam = useCallback((examId) =>
    dispatch({ type: 'DELETE_EXAM', examId }), []);

  const getExamById = useCallback((id) =>
    state.exams.find(e => e.id === id), [state.exams]);

  const computeResult = useCallback((examId) => {
    const exam = state.exams.find(e => e.id === examId);
    if (!exam) return null;

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const questionResults = exam.questions.map(q => {
      const chosen = state.answers[q.id];
      const isCorrect = chosen === q.correctIndex;
      const isSkipped = chosen === undefined || chosen === null;
      if (isSkipped) skipped++;
      else if (isCorrect) correct++;
      else wrong++;
      return {
        ...q,
        chosenIndex: chosen,
        isCorrect,
        isSkipped,
        timeSpent: state.timePerQuestion[q.id] || 0,
      };
    });

    const total = exam.questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = score >= exam.passMark;
    const timeUsed = state.session
      ? Math.round((Date.now() - state.session.startedAt) / 1000)
      : 0;

    return {
      examId,
      examTitle: exam.title,
      score,
      correct,
      wrong,
      skipped,
      total,
      passed,
      timeUsed,
      flags: state.session?.flags || [],
      questionResults,
      completedAt: new Date().toISOString(),
    };
  }, [state]);

  return (
    <ExamContext.Provider value={{
      ...state,
      setAnswer,
      setTimePerQuestion,
      startSession,
      addFlag,
      setResult,
      addExam,
      updateExam,
      deleteExam,
      getExamById,
      computeResult,
    }}>
      {children}
    </ExamContext.Provider>
  );
}

export function useExam() {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error('useExam must be used inside ExamProvider');
  return ctx;
}
