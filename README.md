# UNIMAK Online Examination Portal — Starter Project

A responsive online exam portal for University of Makeni, Department of Public Health, Cell Biology module.

## Included
- Student and administrator login
- 30-question Cell Biology starter MCQ bank
- Timed exam and automatic submission
- Automatic scoring and percentage
- SQLite database storing accounts, questions and attempts
- Admin results view
- Add-question API for admin use

## Demo login
- Admin: `admin` / `Admin123!`
- Student: `student1` / `Student123!`

**Change demo passwords and SESSION_SECRET before public deployment.**

## Run locally
1. Install Node.js (version 18 or newer).
2. Extract this ZIP and open a terminal in the project folder.
3. Run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000`

## Deploy online
Deploy the Node.js project to a host that supports persistent storage and environment variables (for example, a Node hosting service). Set `SESSION_SECRET` to a long random secret and use HTTPS. SQLite needs persistent disk storage; if your hosting provider has ephemeral storage, configure a persistent volume or switch to a hosted database.

## Important before a real university exam
This is a functional starter project, not a security-audited high-stakes exam system. Before using it for official exams, add stronger student account provisioning, password reset, exam scheduling, question randomization, audit logs, backup procedures, accessibility checks, and secure deployment. The included questions are a sample question bank, not an official UNIMAK exam paper.

## Add more questions
Use the admin-only endpoint `POST /api/admin/questions` with JSON fields:
`exam_id, question, a, b, c, d, answer, explanation`.
