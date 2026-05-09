// src/api/client.js
// All backend communication goes through this file.
// Backend: https://prepvault-backend.onrender.com

const API = process.env.REACT_APP_API_URL || 'https://prepvault-backend.onrender.com';
const WS  = process.env.REACT_APP_WS_URL  || 'wss://prepvault-backend.onrender.com';

// ── Token helpers ─────────────────────────────────────
export function saveTokens(access, refresh) {
  localStorage.setItem('pv_access',  access);
  localStorage.setItem('pv_refresh', refresh);
}

export function getAccessToken() {
  return localStorage.getItem('pv_access');
}

export function clearTokens() {
  localStorage.removeItem('pv_access');
  localStorage.removeItem('pv_refresh');
}

// Auto-refresh access token if expired
async function refreshAccessToken() {
  const refresh = localStorage.getItem('pv_refresh');
  if (!refresh) return null;
  try {
    const res  = await fetch(`${API}/api/auth/refresh/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ refresh }),
    });
    const data = await res.json();
    if (data.access) {
      localStorage.setItem('pv_access', data.access);
      return data.access;
    }
  } catch (e) {
    console.error('Token refresh failed:', e);
  }
  return null;
}

// Authenticated fetch — retries once with refreshed token on 401
async function authFetch(url, options = {}) {
  let token = getAccessToken();
  const makeRequest = (t) => fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${t}`,
    },
  });

  let res = await makeRequest(token);

  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await makeRequest(newToken);
    }
  }

  return res;
}

// ── AUTH ──────────────────────────────────────────────
export async function login(username, password) {
  const res = await fetch(`${API}/api/auth/login/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (data.access) saveTokens(data.access, data.refresh);
  return data;
}

export async function logout() {
  clearTokens();
}

// ── EXAMS (admin) ─────────────────────────────────────
export async function fetchExams() {
  const res = await authFetch(`${API}/api/exams/`);
  return res.json();
}

export async function fetchExamDetail(examId) {
  const res = await authFetch(`${API}/api/exams/${examId}/`);
  return res.json();
}

export async function createExam(data) {
  const res = await authFetch(`${API}/api/exams/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  return res.json();
}

export async function updateExam(examId, data) {
  const res = await authFetch(`${API}/api/exams/${examId}/`, {
    method:  'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  return res.json();
}

export async function deleteExam(examId) {
  await authFetch(`${API}/api/exams/${examId}/`, { method: 'DELETE' });
}

export async function uploadDocx(examId, questionsFile, answersFile, sectionId = null) {
  const form = new FormData();
  form.append('questions_file', questionsFile);
  form.append('answers_file',   answersFile);
  if (sectionId) form.append('section_id', sectionId);

  const res = await authFetch(`${API}/api/exams/${examId}/upload/`, {
    method: 'POST',
    body:   form,
    // Do NOT set Content-Type here — browser sets it with boundary automatically
  });
  return res.json();
}

export async function addSection(examId, data) {
  const res = await authFetch(`${API}/api/exams/${examId}/sections/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  });
  return res.json();
}

export async function deleteSection(sectionId) {
  await authFetch(`${API}/api/exams/sections/${sectionId}/`, { method: 'DELETE' });
}

// ── EXAMS (public — no auth needed) ──────────────────
export async function fetchPublicExam(examId) {
  const res = await fetch(`${API}/api/exams/public/${examId}/`);
  return res.json();
}

// ── PROCTORING ────────────────────────────────────────
export async function startProctoringSession(examId) {
  const res = await fetch(`${API}/api/proctoring/sessions/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ exam_id: examId }),
  });
  return res.json();
  // Returns: { session_key: "abc123...", session_id: "uuid" }
}

export async function sendFrame(sessionKey, videoElement) {
  try {
    // Capture frame from video element into a canvas
    const canvas = document.createElement('canvas');
    canvas.width  = videoElement.videoWidth  || 320;
    canvas.height = videoElement.videoHeight || 240;
    canvas.getContext('2d').drawImage(videoElement, 0, 0);

    // Convert to base64 JPEG (0.7 quality = smaller payload)
    const b64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];

    await fetch(`${API}/api/proctoring/sessions/${sessionKey}/frame/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ frame_b64: b64 }),
    });
  } catch (e) {
    console.warn('Frame send failed:', e);
  }
}

export async function sendAudioChunk(sessionKey, audioBlob) {
  try {
    const buffer = await audioBlob.arrayBuffer();
    const bytes  = new Uint8Array(buffer);
    let binary   = '';
    bytes.forEach(b => { binary += String.fromCharCode(b); });
    const b64 = btoa(binary);

    await fetch(`${API}/api/proctoring/sessions/${sessionKey}/audio/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ audio_b64: b64, sample_rate: 48000 }),
    });
  } catch (e) {
    console.warn('Audio send failed:', e);
  }
}

export async function sendManualFlag(sessionKey, flagType, message) {
  try {
    const res = await fetch(`${API}/api/proctoring/sessions/${sessionKey}/flag/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ flag_type: flagType, message }),
    });
    return res.json();
    // Returns: { flag_count, max_flags, auto_submit: true/false }
  } catch (e) {
    console.warn('Manual flag send failed:', e);
    return null;
  }
}

export async function sendAnswerSpeed(sessionKey, questionId, timeSpentSecs) {
  try {
    await fetch(`${API}/api/proctoring/sessions/${sessionKey}/answer-speed/`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ question_id: questionId, time_spent: timeSpentSecs }),
    });
  } catch (e) {
    console.warn('Answer speed log failed:', e);
  }
}

export async function endProctoringSession(sessionKey) {
  try {
    const res = await fetch(`${API}/api/proctoring/sessions/${sessionKey}/end/`, {
      method: 'POST',
    });
    return res.json();
  } catch (e) {
    console.warn('End session failed:', e);
  }
}

// ── WEBSOCKET (live flag push from AI) ────────────────
export function connectProctoringSocket(sessionKey, onFlag, onAutoSubmit) {
  const url = `${WS}/ws/proctor/${sessionKey}/`;
  let ws;

  try {
    ws = new WebSocket(url);
  } catch (e) {
    console.warn('WebSocket connection failed:', e);
    return null;
  }

  ws.onopen = () => {
    console.log('[WS] Proctoring socket connected');
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'flag')        onFlag?.(data);
      if (data.type === 'auto_submit') onAutoSubmit?.(data);
    } catch (e) {
      console.warn('[WS] Bad message:', e);
    }
  };

  ws.onerror = (e) => {
    console.warn('[WS] Proctoring socket error:', e);
  };

  ws.onclose = () => {
    console.log('[WS] Proctoring socket closed');
  };

  // Keep-alive ping every 25 seconds
  const pingInterval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'ping' }));
    }
  }, 25000);

  // Attach cleanup to ws object so caller can call ws.cleanup()
  ws.cleanup = () => {
    clearInterval(pingInterval);
    if (ws.readyState === WebSocket.OPEN) ws.close();
  };

  return ws;
}

// ── RESULTS ───────────────────────────────────────────
export async function submitExam(examId, sessionKey, timeUsedSecs, answers) {
  /**
   * answers = array of:
   * { question_id: "uuid", option_id: "uuid" | null, time_spent: 42 }
   */
  const res = await fetch(`${API}/api/results/submit/`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      exam_id:     examId,
      session_key: sessionKey,
      time_used:   timeUsedSecs,
      answers,
    }),
  });
  return res.json();
}

export async function fetchResults() {
  const res = await authFetch(`${API}/api/results/`);
  return res.json();
}

export async function fetchResultDetail(resultId) {
  const res = await authFetch(`${API}/api/results/${resultId}/`);
  return res.json();
}
