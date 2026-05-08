# 🎓 SmartGrade — Student Result Management System

Full-stack web app for managing student results, attendance, and analytics — built with **React 18**, **Supabase**, and **Clerk**.

---

## ✅ Features

| Feature | Details |
|---|---|
| 🔐 Authentication | Clerk (email, Google, social login) |
| 👥 Role-Based Access | Admin · Teacher · Student |
| 📊 Dashboard | Live stats + grade distribution chart |
| 🎓 Student Management | Add, edit, delete, search, filter, paginate |
| 🔍 Student Detail Panel | Click any row → side panel with Info + Results tabs |
| ➕ Inline Result Entry | Add/edit results directly inside the student panel |
| 📚 Course Management | Create and manage subjects/courses |
| 📝 Results Management | Enter marks → auto GPA/grade/percentage calculation |
| 📋 Attendance Tracking | Mark present/absent/late per course per date |
| 📈 Analytics | Grade distribution, course performance, attendance pie, top students |
| 📥 Bulk CSV Import | Import students and results from CSV file |
| 📤 CSV Export | Export students, results, attendance |
| 📄 PDF Transcript | Generate official student academic transcript |
| 📄 PDF Report | Export full results report |
| 🔒 Row Level Security | All tables protected with Supabase RLS |

---

## 🚀 Quick Start (3 steps)

### Step 1 — Add your Clerk key

Open `.env` and replace:

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_REPLACE_WITH_YOUR_CLERK_KEY
```

Get your key from → **https://dashboard.clerk.com** → Your App → API Keys

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Run the app

```bash
npm run dev
```

Open **http://localhost:5173**

Sign up → you'll automatically get **admin** role → explore everything!

---

## 🔑 Pre-configured Supabase (ready to use)

```
Project:  student-result-management
URL:      https://nmtwmdmtivnjweohlpms.supabase.co
Region:   ap-south-1 (Mumbai — closest to Pakistan)
```

The `.env` file already has the Supabase URL and anon key.
Demo data is pre-loaded: **8 students**, **8 courses**, **15 results**.

---

## 🗂️ How the Students page works

The Students page has a **split-panel layout**:

1. **Left side** — searchable, filterable table of all students
2. **Right side** — detail panel that opens when you click a row

The detail panel has two tabs:

- **Student Info tab** — full personal details, address, guardian info
- **Results & Grades tab** — view all results with progress bars + inline form to add new results for that specific student

### Adding a result for a student:
1. Click any student row in the table
2. Click the **"Results & Grades"** tab
3. Click **"Add Result for [Name]"**
4. Select course, enter marks → see live grade preview
5. Click **"Save Result"** — done!

---

## 📁 Project Structure

```
src/
├── lib/
│   └── supabase.ts          # Supabase client
├── types/
│   └── index.ts             # TypeScript interfaces
├── utils/
│   └── grades.ts            # GPA, grade, color helpers
├── hooks/
│   ├── useAuth.tsx          # Auth context + Clerk integration
│   └── useData.ts           # All data hooks (React Query + Supabase)
├── components/
│   └── Layout/
│       └── MainLayout.tsx   # Sidebar navigation
└── pages/
    ├── Dashboard.tsx        # Stats + grade distribution chart
    ├── Students.tsx         # CRUD + split panel + inline result entry ★
    ├── StudentDetail.tsx    # Full profile + PDF transcript export
    ├── Courses.tsx          # Course cards + add/delete
    ├── Results.tsx          # Results table + PDF/CSV export + bulk import
    ├── Attendance.tsx       # Mark attendance per course/date
    ├── Analytics.tsx        # Charts: grades, attendance, performance
    └── Settings.tsx         # Profile, notifications, system info
```

---

## 🗄️ Database Schema

| Table | Rows | Description |
|---|---|---|
| `profiles` | — | User profiles synced from Clerk |
| `students` | 8 (demo) | Student records |
| `courses` | 8 (demo) | Subjects / courses |
| `results` | 15 (demo) | Marks, grades, GPA (auto-calculated by trigger) |
| `enrollments` | 0 | Student ↔ Course relationships |
| `attendance` | 0 | Daily attendance per course |
| `notifications` | 0 | In-app notifications |
| `grade_scales` | 10 | GPA mapping (A=4.0 … F=0.0) |
| `audit_logs` | 0 | System activity logs |

---

## 🎓 Grade Scale

| Grade | Min % | GPA |
|---|---|---|
| A | 90+ | 4.0 |
| A- | 85–89 | 3.7 |
| B+ | 80–84 | 3.3 |
| B | 75–79 | 3.0 |
| B- | 70–74 | 2.7 |
| C+ | 65–69 | 2.3 |
| C | 60–64 | 2.0 |
| C- | 55–59 | 1.7 |
| D | 50–54 | 1.0 |
| F | 0–49 | 0.0 |

> Grades are **auto-calculated** by a database trigger the moment you save a result.

---

## 👤 User Roles

| Role | Permissions |
|---|---|
| **Admin** | Full access — add/edit/delete students, courses, results |
| **Teacher** | View students, enter results, mark attendance |
| **Student** | View own published results and attendance only |

To change a user's role, run in Supabase SQL editor:
```sql
UPDATE profiles SET role = 'teacher' WHERE email = 'teacher@school.com';
```

---

## 📦 Tech Stack

- **React 18** + TypeScript + Vite
- **Tailwind CSS** — utility-first styling
- **Clerk** — authentication & user management
- **Supabase** — PostgreSQL database + Row Level Security
- **React Query** — data fetching, caching, mutations
- **Recharts** — analytics charts
- **jsPDF + jspdf-autotable** — PDF transcript & report generation
- **PapaParse** — CSV import/export
- **Lucide React** — icons

---

## 🔧 Troubleshooting

| Problem | Fix |
|---|---|
| "Clerk key missing" screen | Add `VITE_CLERK_PUBLISHABLE_KEY` to `.env` |
| "Missing Supabase env variables" | Check `.env` has both Supabase values |
| Permission errors | First user to sign up gets admin automatically |
| Data not loading | Check browser console; verify `.env` values |
| Build errors | Run `npm install` then `npm run build` |

---

## 📄 License

MIT — free for academic and commercial use.
