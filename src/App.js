import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { ExamProvider } from './context/ExamContext';
import { ProctoringProvider } from './context/ProctoringContext';

import LandingPage    from './pages/LandingPage';
import AdminLayout    from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCreate    from './pages/admin/AdminCreate';
import AdminExams     from './pages/admin/AdminExams';
import AdminResults   from './pages/admin/AdminResults';
import AdminProctoring from './pages/admin/AdminProctoring';

import ExamLobby      from './pages/exam/ExamLobby';
import ExamInterface  from './pages/exam/ExamInterface';
import ExamResults    from './pages/exam/ExamResults';

export default function App() {
  return (
    <BrowserRouter>
      <ExamProvider>
        <ProctoringProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#18181f',
                color: '#f1f0ff',
                border: '0.5px solid rgba(255,255,255,0.13)',
                fontFamily: "'Sora', sans-serif",
                fontSize: '13px',
                borderRadius: '8px',
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#18181f' },
              },
              success: {
                iconTheme: { primary: '#22c55e', secondary: '#18181f' },
              },
            }}
          />
          <Routes>
            {/* Landing */}
            <Route path="/" element={<LandingPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="create" element={<AdminCreate />} />
              <Route path="exams" element={<AdminExams />} />
              <Route path="results" element={<AdminResults />} />
              <Route path="proctoring" element={<AdminProctoring />} />
            </Route>

            {/* Exam routes */}
            <Route path="/exam/:examId/lobby"   element={<ExamLobby />} />
            <Route path="/exam/:examId/take"    element={<ExamInterface />} />
            <Route path="/exam/:examId/results" element={<ExamResults />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ProctoringProvider>
      </ExamProvider>
    </BrowserRouter>
  );
}
