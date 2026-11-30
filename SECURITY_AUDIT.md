# Security Audit Report — GIFT Autonomous Digital Campus

**Audit Scope:** Code-level review, static TypeScript checks, dependency audit, and application-flow security testing of the frontend-only demonstration application.  
**Disclaimer:** This is an internal code and application-level security review, **not** an external third-party penetration test. Because this version runs purely in the browser without a backend server, client-side state cannot be trusted as a security boundary against a user with local browser DevTools access.

---

## 1. Frontend Security & Secret Hygiene

| Check | Result | Fix / Control Applied |
| :--- | :--- | :--- |
| Hardcoded real passwords / CMS credentials | **Passed** | Only fictional demo codes (`DEMO-STU-01`, etc.) are used; no real GIFT CMS credentials exist. |
| API keys, private tokens, or secret keys | **Passed** | Zero API keys or tokens in source code or config files. |
| Production source maps | **Passed** | `build.sourcemap: false` configured in `vite.config.ts`. |
| Sensitive data in URL query parameters | **Passed** | Navigation uses React state (`activeNav`); no user IDs or tokens are passed in URLs. |
| Unsafe HTML rendering / XSS | **Passed** | Zero uses of `dangerouslySetInnerHTML`, `eval`, or `innerHTML`. All user input is rendered via React JSX auto-escaping and bounded with `sanitizeText()`. |

---

## 2. Authorization & Profile Protection Scenarios (Part 7B)

| # | Attack Scenario Tested | Result in Normal UI Flow | Severity | Fix / Control Applied | Remaining Limitation (Backend Required) |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | Student A attempts to open Student B's profile | **Blocked in UI** | High | `currentStudent` is derived strictly from `sessionAccount.id`; no profile switcher or URL parameter exposes other students. | **Production Blocker:** Editing `localStorage` session key in DevTools can switch demo profile. |
| 2 | Student A attempts to change registration number | **Blocked in UI** | High | `StudentProfileView` renders all identity fields as read-only text with no edit/save handlers. | **Production Blocker:** Client-side `localStorage` can be edited in DevTools. |
| 3 | Student A attempts to modify attendance records | **Blocked in UI** | Critical | `saveAttendanceSession` verifies `sessionAccount.role === 'faculty'`; student UI has no edit controls. | **Production Blocker:** Client-side state in `localStorage` is mutable via DevTools. |
| 4 | Student A attempts to access Faculty Dashboard | **Blocked in UI** | High | `setActiveNav` enforces `ALLOWED_NAVS_BY_ROLE[sessionAccount.role]` and router gates views by `sessionAccount.role`. | **Production Blocker:** Role stored in `localStorage` can be tampered with in DevTools. |
| 5 | Student A attempts to access Admin Dashboard | **Blocked in UI** | Critical | Admin navigation and all admin mutators check `sessionAccount.role === 'admin'`. | **Production Blocker:** Requires server-side RBAC on API endpoints. |
| 6 | Faculty A attempts to modify Faculty B's classes | **Blocked in UI** | High | `canFacultyMarkClass()` checks `currentFaculty.assignedClasses` before allowing attendance submission. | **Production Blocker:** Requires server-side ownership checks. |
| 7 | User manually corrupts/modifies `localStorage` | **Safely Recovered** | Medium | `loadCampusState()` validates JSON schema via `validateCampusState()` and strips `__proto__`/`constructor`/`prototype`; corrupted state resets cleanly to defaults. | **Production Blocker:** Valid-schema tampering in `localStorage` cannot be prevented without a backend. |
| 8 | User changes role values via DevTools | **Handled as Demo Limitation** | Critical | App validates `sessionAccount` against `DEMO_ACCOUNTS` on load, but client-side JS/storage is inherently user-controlled. | **Production Blocker:** Requires server-side HttpOnly session cookies / signed JWTs. |
| 9 | User opens restricted pages directly via URL | **Mitigated** | Medium | App does not expose privileged URL routes; all views are gated behind `sessionAccount` state. | **Production Blocker:** Server-side route/API authorization required in production. |
| 10 | Student accesses another student's attendance via ID manipulation | **Blocked in UI** | High | `StudentAttendanceView` filters strictly by `currentStudent.id`. | **Production Blocker:** Server-side row-level authorization required in production. |

---

## 3. Application Security Testing (Part 7C)

| Vulnerability | Test Performed | Result | Severity | Fix Applied |
| :--- | :--- | :--- | :--- | :--- |
| **Open Redirect / `javascript:` URI XSS** | Tested resource link creation and JSON import with `javascript:alert(1)` | **Mitigated** | High | `isSafeExternalUrl()` enforces `https:` or `http:` protocol on both `addResource()` and `validateCampusState()` during JSON import, and all `<a>` links use `rel="noopener noreferrer"`. |
| **JSON Prototype Pollution** | Tested JSON import payload containing `__proto__` and `constructor` keys | **Mitigated** | High | `stripDangerousKeys()` recursively strips `__proto__`, `constructor`, and `prototype` from parsed JSON before state hydration. |
| **CSV Formula Injection** | Tested student/subject names starting with `=`, `+`, `-`, `@` in CSV export | **Mitigated** | Medium | `escapeCsvCell()` prefixes leading formula characters with a single quote (`'`) and escapes quotes. |
| **Oversized / Malformed File Upload** | Tested JSON import with >2MB or non-JSON files | **Mitigated** | Low | `AdminLogsAndDataView` enforces a 2 MB file size limit and `validateCampusState()` rejects malformed schemas. |
| **SQL Injection** | Evaluated data layer | **N/A (No SQL DB)** | Info | No SQL database is used in this demo; parameterized queries will be mandatory when adding a backend. |

---

## 4. Required Production Backend Architecture

Before deploying this platform for real institutional use at GIFT Autonomous, the following server-side controls **must** be implemented:

1. **Server-Side Authentication:** Password hashing with Argon2id or bcrypt; HttpOnly, Secure, SameSite=Strict session cookies or short-lived JWTs.
2. **Server-Side RBAC & Ownership Checks:** Enforce student/faculty/admin permissions and faculty-class assignments on every API endpoint.
3. **Database-Level Access Controls:** Parameterized queries / ORM to prevent SQL injection; audit log table for all attendance edits and admin actions.
4. **Transport & API Security:** HTTPS/TLS everywhere, strict CORS allowlist, CSRF tokens, rate limiting on login/write endpoints, and server-side input validation (e.g., Zod).
