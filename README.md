# TaskFlow - Advanced Task Management App

TaskFlow is a premium, fully responsive Kanban board built with **Next.js (App Router)**, **TypeScript**, and **Vanilla CSS (CSS Modules)**. It enables users to organize, filter, priority-rank, and order their tasks in a modern glassmorphic interface with full Local Storage state persistence.

## 🚀 Key Features

- **Full Task CRUD**: Instantly create, edit, and delete tasks.
- **Native HTML5 Drag-and-Drop**: Smoothly move tasks between columns or reorder tasks vertically within the same column.
- **Priority Levels**: Group tasks by Low, Medium, and High priorities with distinct accent indicators.
- **Due Date Tracking**: Set deadlines for tasks. Color-coded markers alert you to overdue tasks (Red) or tasks due today (Orange).
- **Advanced Searching & Filtering**: Search instantly by keywords or filter by priority tags and due date ranges (e.g., Today, Overdue, This Week, Future).
- **Sleek Responsive UI**: Designed with glassmorphism, responsive grids, micro-interactions, custom scrollbars, and full touch-friendliness.
- **Local Storage Persistence**: Real-time synchronization keeps your task lists, order indices, and modifications intact across reloads.
- **Zero Hydration Mismatches**: Safe SSR-mounting logic ensures a clean Next.js mount before pulling local storage state.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS (using CSS Modules and global CSS variables)
- **Icons**: Lucide React
- **Package Manager**: npm

---

## 💻 Getting Started

Follow these steps to run the application locally:

### 1. Clone the repository
```bash
git clone <repository-url>
cd directsell
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### 4. Build for Production
To build a production-optimized package:
```bash
npm run build
npm run start
```

---

## 📐 Architecture & Design Decisions

### 1. Native HTML5 Drag and Drop API
Instead of relying on external drag-and-drop packages (which often conflict with React 19 / Next.js 15 dependencies or have SSR issues), TaskFlow implements custom React event handlers on top of the native HTML5 Drag and Drop API.
- Re-indexing is done sequentially using integers (`0, 1, 2...`) on insertion, avoiding floating-point precision issues and maintaining database-ready indices.

### 2. CSS Modules and Custom Variable Themes
- Component-scoped styles are stored in CSS Modules (`src/components/components.module.css`) to prevent styles leaking.
- Theme tokens (colors, gradients, glass effects, radiuses, transitions) are declared in `src/app/globals.css` using custom properties.

### 3. Safe Local Storage Hydration
Next.js pre-renders HTML on the server where `window.localStorage` is unavailable. To prevent hydration mismatch warnings, the board:
- Mounts with a sleek skeleton/loader state.
- Fetches tasks and client states in `useEffect` once client mounting completes.
- Subscribes to changes to auto-persist updates to the disk.
