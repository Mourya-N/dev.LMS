# Coding Labs Standalone Frontend Module

This is the standalone frontend package for the **Coding Labs** module. It includes all components, pages, routes, API hooks, and service helpers required to operate the Student Coding Workspace and the Organization Administrator Management dashboards.

---

## 🚀 Features

* **Student Coding Workspace:** A full-featured code editor utilizing modern resize panels, custom layout controls, syntax selection, dynamic input/output tabs, and submission tracking.
* **Code Execution & Grading:** Executes code runs locally or submits for execution against Judge0 instances.
* **WebSocket Updates:** Integrates with backend Stomp WebSocket endpoints to display execution status updates dynamically without page reloads.
* **Lab Management:** Allows Organization Admins to bundle coding problems into timed labs, publish/draft labs, manage assignments, and set strict deadlines.
* **Problem Management:** Fully-fledged editor for creating coding problems, specifying sample input/expected output cases, allowed languages, and editorial code solutions.
* **Analytics & Performance Dashboard:** Aggregates and reports system-wide solved problems rates, verdict distributions, active student statistics, and recent activity trends using Recharts.
* **Student Performance Portfolio:** Drilldown dashboards displaying student-specific coding activity stats, difficulty breakdowns, and complete submission histories.

---

## 📁 Folder Structure

```
coding-labs-frontend/
│
├── src/
│   ├── components/
│   │   ├── student/          # Student Workspace, Editor, & Problem Panel
│   │   └── admin/            # Admin Dashboards, Problem/Lab Editors & Analytics
│   │
│   ├── context/
│   │   └── AuthContext.jsx   # Standalone Auth state bridge for token/user details
│   │
│   ├── services/
│   │   └── coding-labs/      # API Services & custom Axios instance (codingLabAxios.js)
│   │
│   ├── App.jsx               # Standalone router configurations
│   ├── index.css             # Tailwind setup & styling parameters
│   └── main.jsx              # Entrypoint bootstrapping script
│
├── package.json              # Dependency definitions
├── vite.config.js            # Build tool configuration
├── index.html                # Main entry HTML template
└── README.md                 # Documentation
```

---

## 🔑 Required Environment Variables

To run the application, configure your environment file (e.g., `.env`) in the project root:

```env
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
```

---

## 📡 Required Backend APIs

The module communicates with the following REST & WebSocket endpoints (grouped by feature area):

### 1. Problems
* `GET /api/coding-labs/problems` - Fetch available coding problems (Student).
* `GET /api/coding-labs/problems/{id}` - Fetch problem details (Student).
* `GET /api/coding-labs/problems/{id}/solution` - Fetch problem editorial/solution (Student).
* `GET /api/admin/coding-labs/problems` - Fetch problem lists for management (Admin).
* `POST /api/admin/coding-labs/problems` - Create a new problem (Admin).
* `PUT /api/admin/coding-labs/problems/{id}` - Update problem specification (Admin).
* `DELETE /api/admin/coding-labs/problems/{id}` - Delete a problem (Admin).
* `PATCH /api/admin/coding-labs/problems/{id}/status` - Publish/Draft status toggle (Admin).
* `POST /api/admin/coding-labs/problems/{id}/test-cases` - Add test case (Admin).
* `DELETE /api/admin/coding-labs/problems/{id}/test-cases/{testCaseId}` - Remove test case (Admin).
* `PUT /api/admin/coding-labs/problems/{id}/solutions` - Update problem editorial template (Admin).

### 2. Labs
* `GET /api/coding-labs/labs` - Fetch assigned labs list (Student).
* `GET /api/coding-labs/labs/{id}` - Get individual lab parameters (Student).
* `GET /api/coding-labs/labs/{id}/active` - Check if lab is currently open (Student).
* `GET /api/coding-labs/labs/{id}/submissions` - Fetch student lab submissions (Student).
* `GET /api/admin/coding-labs/labs` - Fetch lab list for management (Admin).
* `GET /api/admin/coding-labs/labs/{id}` - Get single lab configuration (Admin).
* `POST /api/admin/coding-labs/labs` - Create a new lab (Admin).
* `PUT /api/admin/coding-labs/labs/{id}` - Update lab parameters (Admin).
* `DELETE /api/admin/coding-labs/labs/{id}` - Delete lab (Admin).
* `POST /api/admin/coding-labs/labs/{id}/problems` - Associate problem to lab (Admin).
* `DELETE /api/admin/coding-labs/labs/{id}/problems/{problemId}` - Disassociate problem from lab (Admin).
* `PATCH /api/admin/coding-labs/labs/{id}/problems/reorder` - Reorder problems list (Admin).

### 3. Submissions & WebSocket
* `POST /api/coding-labs/submissions/run` - Dry run/compile code execution.
* `POST /api/coding-labs/submissions` - Submit code for grading.
* `GET /api/coding-labs/problems/{problemId}/submissions` - Get individual problem submission history.
* `GET /api/admin/coding-labs/submissions` - Retrieve historical code submissions (Admin).
* **WebSocket Destination:**
  * Connect URL: `${VITE_WS_URL}`
  * Subscription Topic: `/topic/submission/{userId}` - Listen to real-time compilation/grading statuses.

### 4. Analytics & Student Performance
* `GET /api/admin/coding-labs/analytics/dashboard` - Get overall stats dashboard summary (Admin).
* `GET /api/admin/coding-labs/analytics/stats` - Fetch overall totals metrics (Admin).
* `GET /api/admin/coding-labs/analytics/pass-rates` - Fetch lab pass/fail chart metrics (Admin).
* `GET /api/admin/coding-labs/analytics/verdicts` - Fetch compiled code verdicts distribution counts (Admin).
* `GET /api/admin/coding-labs/analytics/trends` - Fetch timeline activity statistics (Admin).
* `GET /api/admin/coding-labs/analytics/problems` - Fetch single-problem performance statistics (Admin).
* `GET /api/admin/coding-labs/students` - Fetch aggregated student performance list (Admin).
* `GET /api/admin/coding-labs/students/{studentId}` - Get detailed student coding history, KPI metrics & difficulty breakdown (Admin).

---

## 🛠️ Installation & Setup

### **1. Package Installation**
Install all dependencies using npm:
```bash
npm install
```

### **2. Development Mode**
Launch the local Vite development server:
```bash
npm run dev
```

### **3. Production Compilation**
Verify and build for production deployment:
```bash
npm run build
```

---

## 📦 Core Dependencies

The following external library requirements are configured inside `package.json`:
* `react` & `react-dom` (v19) - Core application UI engine.
* `react-router-dom` (v7) - Frontend route path navigation.
* `axios` (v1) - Promises-based REST API network request client.
* `@stomp/stompjs` (v7) - WebSocket message broker client wrapper.
* `lucide-react` - Minimal SVG icons pack.
* `react-resizable-panels` - Panel resizing components.
* `recharts` - Chart visualization components.
* `tailwindcss` (v4) - PostCSS utilities styling framework.
