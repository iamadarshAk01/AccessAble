# AccessAble
# AccessAble – Website Accessibility Checking and Improvement System

AccessAble is a web application that scans a website URL for common accessibility
problems, explains them in simple language, suggests corrections, lets the user
rescan and compare results, keeps scan history and generates a PDF report.

It uses the established axe-core testing engine through Playwright. It gives
guidance only and does not guarantee full WCAG compliance. Some matters need
manual review (meaningful alt text, keyboard use, screen reader experience).

## Features

- Scan a public URL and list issues with severity and affected element
- Plain-language explanation, why it matters and a before/after fix example
- Correction workspace: original code next to an editable suggested fix
- Rescan and compare: fixed, remaining and new issues
- Scan history stored in MySQL
- Downloadable PDF report for every scan

## Tech stack

React (Vite), Node.js, Express.js, MySQL, axe-core, Playwright, PDFKit

## Setup

Requirements: Node.js 18 or above and MySQL 8.

1. Create a MySQL database named `accessable` and the tables `scans`, `issues`
   and `rule_guides` (see `backend/schema.sql` if provided).
2. Backend:

   ```
   cd backend
   npm install
   npx playwright install chromium
   ```

   Copy `.env.example` to `.env` and fill in your MySQL details, then run:

   ```
   npm start
   ```

   The API runs on http://localhost:5000
3. Frontend (in a second terminal):

   ```
   cd frontend
   npm install
   npm run dev
   ```

   Open http://localhost:5173

## Testing

Two sample pages are served by the backend:

- http://localhost:5000/test-pages/bad.html (contains known accessibility problems)
- http://localhost:5000/test-pages/good.html (the corrected version)

## Author

K Adarsh Anish, BCA Semester VI, St. Berchmans College (Autonomous)
Project guide: Anu Bindu Binoy