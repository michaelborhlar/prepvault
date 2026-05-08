# PrepVault — AI-Proctored Exam Prep System

A full React frontend for self-practice exams with:
- 📄 Word doc (.docx) question + answer upload
- 🎥 Live camera feed with AI face detection
- 🔊 Sound detection & tab-switch flagging
- ⚡ Per-question speed tracking
- 📊 Instant results with full review

---

## Project Structure

```
prepvault/
├── public/
│   └── index.html
├── src/
│   ├── App.js                      ← Router (admin + exam routes)
│   ├── index.js / index.css        ← Entry point + global styles
│   ├── context/
│   │   ├── ExamContext.js          ← All exam state, answers, results
│   │   └── ProctoringContext.js    ← Camera, mic, tab detection
│   ├── hooks/
│   │   ├── useTimer.js             ← Countdown + per-question timer
│   │   └── useDocxParser.js        ← Parse .docx questions & answers
│   ├── components/
│   │   ├── shared/
│   │   │   ├── Button.js/.css      ← Reusable button
│   │   │   └── AlertBanner.js/.css ← Proctor alert popup
│   │   ├── exam/
│   │   │   ├── QuestionCard.js     ← Question + options + speed bar
│   │   │   ├── QuestionNavigator.js← Grid of question status buttons
│   │   │   ├── CameraFeed.js       ← Live webcam preview
│   │   │   └── FlagLog.js          ← Proctor flags sidebar
│   │   └── admin/
│   │       └── FileUploadZone.js   ← Drag-and-drop .docx uploader
│   └── pages/
│       ├── LandingPage.js          ← Home page
│       ├── admin/
│       │   ├── AdminLayout.js      ← Sidebar shell
│       │   ├── AdminDashboard.js   ← Stats + recent exams
│       │   ├── AdminCreate.js      ← Create exam form (full)
│       │   ├── AdminExams.js       ← All exams grid
│       │   ├── AdminResults.js     ← Results log
│       │   └── AdminProctoring.js  ← Proctoring rule settings
│       └── exam/
│           ├── ExamLobby.js        ← Camera check + exam info
│           ├── ExamInterface.js    ← Live exam with timer + sidebar
│           └── ExamResults.js      ← Instant score + full review
├── vercel.json                     ← Vercel SPA routing config
└── package.json
```

---

## Routes

| Path | Page |
|------|------|
| `/` | Landing page |
| `/admin` | Dashboard |
| `/admin/create` | Create exam |
| `/admin/exams` | All exams |
| `/admin/results` | Results log |
| `/admin/proctoring` | Proctoring rules |
| `/exam/:id/lobby` | Pre-exam camera check |
| `/exam/:id/take` | Live exam interface |
| `/exam/:id/results` | Instant results |

---

## How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start

# 3. Open http://localhost:3000
```

---

## Deployment on Vercel (Frontend)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/prepvault.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com and sign in with GitHub
2. Click **"Add New → Project"**
3. Import your `prepvault` repository
4. Vercel auto-detects Create React App — no changes needed
5. Click **Deploy**
6. Your app is live at `https://prepvault.vercel.app` (or similar)

> The `vercel.json` file is already included to handle React Router routes correctly.

### Step 3 — Custom domain (optional)
- In Vercel dashboard → your project → **Domains**
- Add your domain and follow DNS instructions

---

## .docx Question Format

**questions.docx:**
```
Q1. What is the primary function of a retaining wall?
A. To support overhead loads from beams
B. To hold back soil and prevent erosion
C. To distribute foundation loads
D. To provide waterproofing

Q2. What does CBR stand for?
A. Concrete Bending Ratio
B. California Bearing Ratio
C. Compressive Bearing Resistance
D. Critical Bridge Rating
```

**answers.docx:**
```
1. B
2. B
3. C
```

Images can be pasted directly into the questions.docx — they will be extracted and shown with their question.

---

## Adding a Django Backend (optional)

If you want persistent storage (users, sessions saved to a database):

1. Build a Django REST API on Render (see Django backend guide)
2. Set `REACT_APP_API_URL=https://your-api.onrender.com` in Vercel environment variables
3. Replace the in-memory `ExamContext` calls with `axios` calls to your API

For now the app runs fully in the browser — no backend needed for self-practice.
