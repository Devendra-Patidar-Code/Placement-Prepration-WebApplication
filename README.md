# MediCaps HireReady

> **Tagline:** Prepare Today. Get Placed Tomorrow.

**MediCaps HireReady** is a centralized, professional campus placement preparation web application specifically architected for college engineering students (such as students of Medi-Caps University, Indore). It integrates a comprehensive curated Data Structures & Algorithms question bank, a full Computer-Based Testing (CBT) Aptitude simulator, an AI-powered Mock Interview engine using Google Gemini, company-specific hiring dossiers for top campus recruiters, an ATS-compliant interactive Resume Builder, and a transparent Placement Readiness Index.

---

## 🚀 Key Features & Modules

### 1. Student Authentication & Profile Management
- Full student registration with college fields: **Full Name, Email, Mobile Number, Enrollment Number, Branch, Academic Year, Current Semester, Class Section**, and password.
- Secure password hashing using **bcrypt** (salt factor 10).
- Session security using **JSON Web Tokens (JWT)**.
- Protected client-side and server-side routes with role-based access control (`student` and `admin`).
- Password reset and security workflows.

### 2. Personalized Student Dashboard
- **Welcome Banner:** Dynamically renders student's name, branch, semester, and section from the database.
- **Dynamic Placement Readiness Index (0-100%):** Weighted algorithmic gauge calculated across DSA (30%), Aptitude (25%), Mock Interviews (20%), Resume ATS (15%), and Company Prep (10%).
- **Interactive Analytics:** Chart.js doughnut chart for readiness breakdown and bar chart for 7-day preparation volume.
- **Daily Learning Streak & Points System:** Real-time consecutive-day streak tracking with activity timestamps.
- **Campus Placement Drives Tracker:** Up-to-date schedule of visiting campus recruiters, eligibility criteria, CTC packages, and venue details.
- **Campus Leaderboard:** Live ranking of top-performing students across coding challenges and aptitude exams.

### 3. Data Structures & Algorithms (DSA) Practice Module
- **12 Core Categories:** Arrays, Strings, Linked Lists, Stack, Queue, Binary Search, Sorting, Recursion, Trees, Graphs, Dynamic Programming, and Hashing.
- **Filters & Search:** Filter by Difficulty (*Easy, Medium, Hard*), Category, or Recruiter tag (*Amazon, Google, TCS, Infosys, etc.*) with real-time text search.
- **Comprehensive Problem Dossier:** Detailed problem statements, constraints, examples with input/output explanations, step-by-step interview hints accordion, and approach complexity analysis.
- **Code Reference Implementations:** Multi-language solution tabs (**C++, Java, Python**).
- **Personal Notes & Tracking:** Mark questions as solved, add custom revision notes, bookmark questions, and track category-wise mastery.

### 4. Aptitude Preparation Module (Full CBT Engine)
- **3 Major Domains:** Quantitative Aptitude (*Time & Work, Percentages, Speed-Distance, Profit-Loss*), Logical Reasoning (*Blood Relations, Syllogisms, Coding-Decoding, Series*), and Verbal Ability (*Sentence Correction, Reading Comprehension, Synonyms*).
- **Computer-Based Test (CBT) Interface:** Simulates real national qualifier assessments (TCS NQT, Infosys, Accenture):
  - Configurable question counts (10, 15, 20) and timer durations (10, 15, 20 minutes).
  - Synchronized countdown timer with automatic submission on expiration.
  - Interactive Question Palette with real-time state indicators (*Answered, Unanswered, Marked for Review*).
- **Instant Result Evaluation & Explanations:** Comprehensive breakdown of score percentage, time taken, correct/incorrect review, and detailed step-by-step mathematical/logical explanations for every question.
- **Historical Performance Chart:** Chart.js line graph tracking score progression over time.

### 5. AI Mock Interview Module (Google Gemini 1.5 Powered)
- **10 Subject Topics:** Java, C++, Python, DSA, DBMS & SQL, Operating Systems, Computer Networks, Object-Oriented Programming (OOP), HR & Behavioral, and Mixed Technical.
- **AI-Powered Evaluation Loop:**
  1. Generates one question at a time according to chosen difficulty (*Easy, Medium, Hard*).
  2. Accepts candidate's written technical explanation.
  3. Evaluates response via Google Gemini AI SDK.
  4. Generates an objective score from 0 to 10.
  5. Pinpoints specific technical strengths and knowledge gaps.
  6. Provides actionable suggestions to structure answers using industry standards.
  7. Formulates a benchmark model sample answer.
- **High-Reliability Fallback Engine:** Features a comprehensive local question bank and heuristic scoring engine. If the Gemini API key is missing or encounters HTTP 429/500/503 errors, the application gracefully falls back to local evaluation without leaving the student with an infinite loading screen. Clear badges indicate whether feedback is AI-verified or local-fallback.

### 6. Company-Wise Preparation Hub
- **10 Major Recruiters:** TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini, Deloitte, Amazon, Microsoft, and Google.
- **Verified Placement Dossiers:**
  - Company overview, industry tier, and package CTC ranges.
  - Verified college recruitment eligibility criteria (CGPA cutoffs, backlogs, education gaps).
  - Round-by-round selection process pipeline (Cognitive test, Technical rounds, Bar Raiser, HR).
  - Domain-specific aptitude syllabus and technical focus topics.
  - Curated interview question archives categorised into Coding, Technical, and HR.

### 7. ATS Resume Builder & Screener
- **Multi-Section Builder:** Personal contact info, education records, technical skill tags, detailed project descriptions, internship experience, certifications, and achievements.
- **Live A4 Print Preview:** Instant side-by-side rendering formatted to standard single-page engineering ATS resume conventions.
- **ATS Placement Screener:** Algorithmic compatibility checklist score (0-100%) and optional Google Gemini AI review analyzing impact metrics and action verbs.
- **PDF Export:** One-click clean PDF download and print styling.

### 8. Admin Control Panel (Role-Based Access)
- **Platform Analytics:** Real-time metrics on registered candidates, question banks, active drives, and mock interviews.
- **Candidate Account Management:** Search, review academic standing, and manage student accounts.
- **Content Management:** Create and delete DSA practice problems, Aptitude CBT questions, Recruiter profiles, and Campus Placement drives.
- **Audit Logs:** System activity trail recording student submissions and achievements.

---

## 🛠️ Technology Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | Zero-framework, responsive desktop/tablet/mobile design, Dark/Light mode toggle |
| **Icons & Fonts** | Font Awesome 6.5, Google Fonts | Plus Jakarta Sans, JetBrains Mono, FontAwesome icons |
| **Data Visuals** | Chart.js 4.4 | Doughnut charts, bar charts, and trend line charts |
| **Backend** | Node.js &amp; Express.js | Modular RESTful architecture, Helmet security, Rate Limiting, CORS |
| **Database** | MySQL (with mysql2/promise) | Fully normalized relational schema, indexes, prepared statements, and seed data |
| **AI Integration** | Google Gemini API | Official `@google/generative-ai` SDK with resilient offline fallback |
| **Security** | bcryptjs, jsonwebtoken | Salting &amp; hashing, JWT Bearer tokens |

---

## 📁 Project Directory Structure

```
MediCaps_HireReady_Completed/
│
├── backend/
│   ├── config/
│   │   ├── db.js                 # MySQL pool connection + resilient in-memory store
│   │   ├── jwt.js                # JWT token signing & verification utilities
│   │   └── gemini.js             # Google Generative AI SDK client initialization
│   ├── controllers/
│   │   ├── authController.js     # Student & Admin authentication, signup, forgot password
│   │   ├── userController.js     # Profile updates, password changes, badges, activities
│   │   ├── dsaController.js      # DSA questions list, filters, solution view, mark solved
│   │   ├── aptitudeController.js  # CBT test generator, submission evaluator, test history
│   │   ├── interviewController.js# AI mock interview generation, evaluation, sessions
│   │   ├── companyController.js  # Recruiter dossiers, selection pipelines, interview archives
│   │   ├── resumeController.js   # Resume data persistence, ATS scoring, AI resume review
│   │   ├── readinessController.js# Algorithmic placement readiness index calculator
│   │   ├── challengeController.js# Daily challenges, streaks, points, campus leaderboard
│   │   ├── driveController.js    # Upcoming placement drives & registration deadlines
│   │   └── adminController.js    # Admin statistics, question/company CRUD, audit logs
│   ├── database/
│   │   ├── database.sql          # Complete normalized MySQL schema
│   │   ├── seed.sql              # Realistic seed data for Medi-Caps placement drives
│   │   └── initDb.js             # Database migration and seed script
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT authorization & user context injection
│   │   ├── adminMiddleware.js    # Role-based protection for administrator routes
│   │   ├── errorHandler.js       # Centralized JSON error response handler
│   │   └── validateMiddleware.js # Input validation for registration & login
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── dsaRoutes.js
│   │   ├── aptitudeRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── resumeRoutes.js
│   │   ├── readinessRoutes.js
│   │   ├── challengeRoutes.js
│   │   ├── driveRoutes.js
│   │   └── adminRoutes.js
│   ├── services/
│   │   ├── geminiService.js      # Gemini AI integration with 429/500/503 fallback
│   │   └── readinessService.js   # Transparent weighted readiness score formula
│   └── utils/
│       ├── fallbackQuestions.js  # Offline interview question bank & heuristic evaluator
│       └── testVerification.js   # Automated end-to-end API test suite
│
├── frontend/
│   ├── css/
│   │   ├── style.css             # Base design system, CSS variables, typography, modals
│   │   ├── dashboard.css         # Dashboard layout, metrics grid, readiness gauges
│   │   ├── dsa.css               # DSA filters, problem table, solution code tabs
│   │   ├── aptitude.css          # Full CBT interface, countdown timer, question palette
│   │   ├── interview.css         # AI mock interview simulation room & evaluation cards
│   │   ├── companies.css         # Recruiter cards, selection pipelines, question archives
│   │   ├── resume.css            # Resume builder dual-pane layout & print styles
│   │   └── admin.css             # Admin dashboard tables, forms, and audit trail
│   ├── js/
│   │   ├── api.js                # Central API fetch wrapper, token storage, toast alerts
│   │   ├── theme.js              # Dark / Light mode toggle with local storage persistence
│   │   ├── auth.js               # Route guarding, login, registration, user UI bindings
│   │   ├── dashboard.js          # Chart.js visual rendering, readiness metrics, leaderboard
│   │   ├── dsa.js                # DSA filter engine, problem modal, mark solved
│   │   ├── aptitude.js           # Interactive CBT test loop, countdown timer, auto-submit
│   │   ├── interview.js          # Gemini interview session lifecycle & feedback display
│   │   ├── companies.js          # Recruiter dossier viewer & bookmarking
│   │   ├── resume.js             # Resume form sync, live A4 preview, ATS screener
│   │   ├── profile.js            # Profile updates, password changes, milestone badges
│   │   └── admin.js              # Admin CRUD actions for questions, companies, and drives
│   ├── index.html                # Platform landing page with hero, statistics & features
│   ├── login.html                # Student & Admin authentication portal
│   ├── signup.html               # College candidate registration form
│   ├── dashboard.html            # Main student dashboard
│   ├── dsa.html                  # DSA Practice Module
│   ├── aptitude.html             # Aptitude CBT Testing Portal
│   ├── mock-interview.html       # AI Mock Interview Simulator
│   ├── companies.html            # Company Preparation Hub
│   ├── resume.html               # ATS Resume Builder
│   ├── profile.html              # Student Profile & Achievements
│   └── admin.html                # University Placement Admin Panel
│
├── .env.example                  # Environment configuration template
├── package.json                  # Dependencies and execution scripts
├── README.md                     # Comprehensive project documentation
└── server.js                     # Root Express application server
```

---

## ⚙️ Software Requirements

- **Node.js:** v18.0.0 or higher (Tested on Node v24.15.0)
- **npm:** v9.0.0 or higher
- **MySQL Server:** v8.0 or MySQL via XAMPP / WAMP / Laragon (Port 3306)
- **Modern Web Browser:** Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari

---

## 📥 Installation & Setup Instructions

### Step 1: Install Dependencies
Open a terminal in the project directory and run:
```bash
npm install
```

### Step 2: Configure Environment Variables
Copy the `.env.example` file to create your local `.env` file:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Configure your settings in `.env`:
```ini
PORT=5000
NODE_ENV=development

# MySQL Database Settings
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=medicaps_hireready

# JWT Secret
JWT_SECRET=medicaps_hireready_secure_jwt_secret_key_2026_super_secure
JWT_EXPIRES_IN=7d

# Google Gemini API Key (Optional for AI generation; fallback works offline)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

### Step 3: Initialize MySQL Database
Make sure your MySQL service is started, then execute the automated initializer:
```bash
npm run init-db
```
This command automatically:
1. Connects to MySQL.
2. Creates the `medicaps_hireready` database.
3. Creates all normalized tables (`users`, `dsa_questions`, `aptitude_questions`, `companies`, `placement_drives`, `resumes`, etc.).
4. Seeds 12+ DSA problems, 30+ Aptitude questions, 10 Companies, Placement drives, and Achievements.
5. Hashes and configures default student and admin credentials with bcrypt.

---

## 🔑 Default Credentials for Demo & College Viva

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Student** | `student@medicaps.ac.in` | `Student@123` | Student Dashboard, DSA, Aptitude, AI Interview, Resume |
| **Admin** | `admin@medicaps.ac.in` | `Admin@123` | Complete University Admin Panel + Question/Company CRUD |

---

## 🚀 Running the Web Application

Start the production server:
```bash
npm start
```

Or start in watch mode for development:
```bash
npm run dev
```

Open your browser and navigate to:
```
http://localhost:5000
```

---

## 🧪 Automated Testing & Verification

A complete automated test suite is included in `backend/utils/testVerification.js`. To run all API verification checks:

1. Ensure the server is running on port 5000 (`npm start`).
2. In a second terminal, run:
```bash
node backend/utils/testVerification.js
```

This script verifies:
- Health check status (`/api/health`)
- Student registration with college academic fields
- Student sign-in and JWT token issuance
- Admin sign-in and authorization
- Profile fetching (`/api/auth/me`)
- Placement readiness index calculation (`/api/readiness`)
- DSA question bank loading with category & difficulty filters
- Aptitude test paper generation
- AI Mock interview session start, question delivery, and answer evaluation
- ATS Resume score generation
- Admin control panel metrics and student list

---

## 🛡️ External API & Credential Requirements

- **Google Gemini API Key:**
  - Get a free API key at [Google AI Studio](https://aistudio.google.com/).
  - Set `GEMINI_API_KEY=your_key` in `.env`.
  - **Fallback Protection:** If no API key is provided, or if the API key exceeds rate limits (HTTP 429), or if the internet is disconnected during your college viva demonstration, **the platform automatically engages its built-in local question bank and heuristic evaluator**. The system will never hang or leave students with a broken screen.

---

## 🎓 College Project Presentation Checklist

When demonstrating this project in your college viva / presentation:
1. **Show Landing Page:** Highlight the university branding, responsive design, and Dark/Light theme toggle.
2. **Student Login:** Log in with `student@medicaps.ac.in` / `Student@123`.
3. **Student Dashboard:** Point out the personalized welcome banner, the Placement Readiness Index (45%), and the Chart.js visual graphs.
4. **DSA Module:** Demonstrate the 12 categories, difficulty filters, search bar, and open a problem (e.g. *Two Sum*) to showcase the examples, hints accordion, C++/Java/Python tabs, and mark as solved.
5. **Aptitude CBT Module:** Launch a practice test. Showcase the synchronized countdown timer, question palette navigation, and mark for review. Submit the test to demonstrate instant scoring and detailed step-by-step explanations.
6. **AI Mock Interview Module:** Select a topic (e.g. *Java* or *Mixed Technical*), type an answer, and click Evaluate. Demonstrate the 0-10 score, strengths, weaknesses, and model answer.
7. **Company Prep Hub:** Open TCS or Amazon to display the verified campus eligibility criteria, round-by-round selection process pipeline, and past interview questions.
8. **Resume Builder:** Show the live A4 preview updating as details are typed, run the ATS screener, and demonstrate the clean print/PDF view.
9. **Admin Panel:** Sign in as `admin@medicaps.ac.in` / `Admin@123` to show administrative control over students, question banks, and scheduled campus placement drives.
