# Technologies Used

Only technologies genuinely used in building **GIFT Autonomous Digital Campus** are listed below:

| Technology | Version / Role | Purpose in Project |
| :--- | :--- | :--- |
| **HTML5** | Document & Semantic Markup | Application shell (`index.html`) and semantic accessible elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<table>`). |
| **Tailwind CSS** | `^4.0.0` (`@tailwindcss/vite`) | Utility-first responsive styling, dark/light theme support, and print stylesheet rules. |
| **TypeScript** | `~5.7.2` | Strict static typing across campus entities, role permissions, and React components. |
| **JavaScript (ES2020+)** | Runtime / Build Output | Client-side application logic compiled by Vite. |
| **React** | `^19.0.0` (`react`, `react-dom`) | Component-based UI architecture and context-driven state management. |
| **Vite** | `^6.2.0` | Development server and production bundler (`npm run build`). |
| **Lucide React** | `^0.475.0` | Clean, consistent institutional iconography. |
| **Supabase JS** | `^2.x` (`@supabase/supabase-js`) | Optional live authentication, password reset, session persistence, and PostgreSQL RLS integration. |
| **Browser `localStorage`** | Web Storage API | Client-side persistence for demonstration profiles, attendance, events, and logs. |
| **Vercel** | Hosting & SPA Routing | Production hosting with `vercel.json` SPA rewrites and HTTP security headers. |
