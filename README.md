# GIFT Autonomous Digital Campus

**One College. One Platform. Everything Connected.**

A centralized, responsive digital campus portal built for **Gandhi Institute for Technology (GIFT) Autonomous, Bhubaneswar** to unify student, faculty, and administrative academic workflows alongside verified official college resources.

> **Important Demonstration Notice:** This application is a **frontend-only demonstration** using synthetic/fictional user accounts and browser `localStorage` persistence. It is **not** connected to GIFT Autonomous's official CMS/ERP (`college.gift.edu.in`) or biometric attendance system.

---

## Key Features

### 1. Student Portal
- **Student Profile (Read-Only):** Displays academic identity (Name, Demo Registration Number, Programme, Department, Academic Year, Semester, Section) with read-only locks preventing students from altering official records.
- **Academic Timetable:** Programme, Semester, and Section filters with **Today**, **Tomorrow**, and **Full Week (Mon–Sat)** views, search/filter by subject/room/type, print-friendly layout, and direct links to official GIFT timetable portals. Displays an honest unavailable-data notice with an official link when a local sample schedule is not present.
- **Attendance Analytics:** Overall and subject-wise attendance percentages, present/absent counts, monthly filter, `<75%` attendance warning alerts, attendance history table, and CSV report download.
- **Events, Holidays & Academic Calendar:** Category and keyword filtering, verification status badges (`Verified Institutional Event` vs `DEMO SAMPLE`), and verified GIFT semester structure guidelines.
- **College Resource Directory:** Searchable directory of all official GIFT portals opening safely in new tabs (`rel="noopener noreferrer"`).

### 2. Faculty Portal
- **Faculty Profile & Assigned Classes:** Read-only faculty profile and class-wise demonstration student rosters.
- **Student Attendance Management:** Select assigned class/subject and date, mark individual students Present/Absent or **Mark All Present**, review summary, confirm before saving, and prevent duplicate entries for the same class/subject/date unless an authorized correction reason is provided (recorded in the correction log).

### 3. Admin Dashboard
- **Management Modules:** Add/delete demonstration students, faculty, departments, events/holidays, and resource links with confirmation dialogs for destructive actions.
- **Data Portability & Reset:** Export full campus demo dataset to JSON, import schema-validated JSON backups, view local activity audit logs, and reset all demo data to initial defaults.

### 4. Additional Features
- Global search bar across timetables, faculty, events, and resources
- Notification panel (low-attendance warnings + upcoming events)
- Dark / Light mode toggle
- Responsive layout tested for mobile (360px/390px), tablet (768px), laptop (1024px), and desktop (1440px)
- Dedicated **About This Project** page

---

## Official GIFT Resources Integrated

| Resource | Official URL | Status |
| :--- | :--- | :--- |
| Main Institutional Website | https://www.gift.edu.in/ | Verified Link |
| Official Student Timetable | https://timetable.gift.edu.in/ | Verified Link |
| Official Faculty-Wise Timetable | https://www.mytimetable.gift.edu.in/ | Verified Link |
| Official Room & Lab Timetable | https://rooms.gift.edu.in/ | Verified Link |
| Official College Management System (CMS) | https://www.college.gift.edu.in/index.php?r=site/login | Verified Link |
| Official Academic Calendar | https://top-autonomous-college-in-odisha.gift.edu.in/academic-calendar/ | Verified Link |
| Academic Regulations (PDF) | https://top-autonomous-college-in-odisha.gift.edu.in/wp-content/uploads/2024/ACADEMIC-REGULATIONS.pdf | Verified Link |

---

## Verified vs. Demonstration Data

- **Verified Institutional Data (sourced from `gift.edu.in`):**
  - Institution name, campus address (Gramadiha, Gangapada, Bhubaneswar – 752054), and city office address (Nayapalli, Bhubaneswar – 751012).
  - Programmes offered (B.Tech, M.Tech, MBA, MCA, BBA, BCA, Diploma, Ph.D.) and B.Tech departments (CSE, CSE AI, Computer Engineering, ECE, EEE, Mechanical, Civil, Agriculture).
  - 1st-semester B.Tech section names (`Anand`, `Behera`, `Bhaba`, `Bose`, `Kalam`, `Khosla`, `Raman`, `Sarabhai`, `Visvesvaraya`) and upper-semester CSE groups (`CSE - Smart`, `CSE - Genius`, `CSE (AI)`).
  - CSE faculty directory names, designations, and specializations.
  - Semester structure (Autumn: Jul–Dec, Spring: Jan–Jun, minimum 12 teaching weeks) and flagship event names (`FESTRONIX`, `Octathlon`, `Bizzfestrix`, `Lellihan`).
- **Demonstration / Sample Data (Fictional & Clearly Labelled `DEMO DATA`):**
  - All student accounts, registration numbers (`DEMO-2026-...`), attendance records, sample weekly timetables, and tentative calendar dates.

---

## Demo Account Credentials (Fictional Only)

| Role | Display Name | Demo Identifier | Fictional Demo Code |
| :--- | :--- | :--- | :--- |
| Student | Aarav Pattnaik (Sem 1, Kalam) | `DEMO-2026-CSE-014` | `DEMO-STU-01` |
| Student | Sneha Mohanty (Sem 1, Raman) | `DEMO-2026-CSE-042` | `DEMO-STU-02` |
| Student | Rohan Sahoo (Sem 3, CSE - Smart) | `DEMO-2025-CSE-108` | `DEMO-STU-03` |
| Student | Ananya Tripathy (Sem 5, CSE AI) | `DEMO-2024-AI-021` | `DEMO-STU-04` |
| Faculty | Dr. Neelam Rout | `DEMO-FAC-CSE-09` | `DEMO-FAC-01` |
| Faculty | Anshuman Mishra | `DEMO-FAC-CSE-20` | `DEMO-FAC-02` |
| Admin | Campus Demo Administrator | `DEMO-ADMIN-01` | `DEMO-ADM-01` |

---

## Running Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

---

## Remaining Production Limitations

1. **No Backend Server:** All persistence uses browser `localStorage`. Data is local to the user's browser and not shared across devices.
2. **Client-Side Authorization Only:** Role checks and read-only profile locks prevent accidental misuse in the UI, but a determined user can inspect or modify `localStorage` via browser DevTools. See `SECURITY_AUDIT.md` for the required production backend architecture.
3. **No Live Timetable Scraping:** Live timetable feeds at `timetable.gift.edu.in` are not fetched automatically due to CORS/network boundaries; direct official links are provided instead.

---

## Designed and Developed By

- **Ayush Mishra** — Registration Number: `T202616865`
- **Omjad Prakash Pradhan** — Registration Number: `T202616805`
- **Department:** Computer Science and Engineering (CSE)
- **Programme:** B.Tech (First Year)
- **Institution:** GIFT Autonomous, Bhubaneswar
