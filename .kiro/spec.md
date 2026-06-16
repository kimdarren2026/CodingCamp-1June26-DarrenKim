# Life Dashboard — Project Specification

> **CodingCamp Assignment** · Submitted by: Darren Kim · June 2026

---

## 1. Project Overview

**Life Dashboard** is a personal productivity web application built entirely with vanilla front-end technologies. It runs fully in the browser with zero dependencies, no build tools, and no backend. All user data is persisted locally using the browser's `localStorage` API, ensuring privacy and offline availability.

The goal of the project is to provide a single, clean dashboard where a user can manage their daily tasks, track focused work sessions, save quick-access links, and see a personalized greeting — all in one place.

---

## 2. Technology Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Markup       | HTML5 (Semantic)        |
| Styling      | CSS3 (Custom Properties, Grid, Flexbox) |
| Behaviour    | Vanilla JavaScript (ES6+) |
| Persistence  | Browser `localStorage`  |
| Fonts        | Google Fonts — Inter    |
| Frameworks   | **None**                |
| Backend      | **None**                |
| Build Tools  | **None**                |

---

## 3. Project Structure

```
CodingCamp-1June26-DarrenKim/
├── index.html              # Main application markup
├── css/
│   └── style.css           # All styles, themes, and responsive rules
├── js/
│   └── script.js           # All application logic and localStorage handling
└── .kiro/
    └── spec.md             # This project specification document
```

---

## 4. Features

### 4.1 Realtime Clock
- Displays the current time, updated every second via `setInterval`.
- Shows full date formatted as: `Wednesday, June 17, 2026`.
- Uses `Date.toLocaleTimeString()` for locale-aware formatting.

### 4.2 Greeting Based on Time
The greeting message adapts automatically to the time of day:

| Time Range      | Greeting            |
|-----------------|---------------------|
| 05:00 – 11:59   | Good Morning ☀️     |
| 12:00 – 16:59   | Good Afternoon 🌤️  |
| 17:00 – 20:59   | Good Evening 🌆     |
| 21:00 – 04:59   | Good Night 🌙       |

### 4.3 Custom User Name
- User enters their name in the greeting section and clicks **Save** (or presses Enter).
- Name is stored in `localStorage` and persists across browser sessions.
- The **Edit Name** button re-focuses the input and pre-fills the current name for easy updating.
- Greeting updates immediately: `Hello, [Name] 👋`.

### 4.4 Focus Timer
- Countdown timer displayed in `MM:SS` format.
- Three preset durations selectable via buttons:
  - **15 minutes** — short focused burst
  - **25 minutes** — standard Pomodoro session
  - **50 minutes** — deep work session
- Controls:
  - **▶ Start** — begins or resumes the countdown.
  - **⏸ Stop** — pauses without resetting.
  - **↺ Reset** — resets to the selected preset duration.
- Visual state changes: timer display colour shifts to green while running, amber when complete.
- A toast notification fires when the session finishes.

### 4.5 To-Do List

#### Add Task
- User types a task name and selects a priority level (High / Medium / Low).
- Task is appended to the list and saved to `localStorage`.

#### Edit Task
- Each task has an **✏️ Edit** button that opens a modal dialog.
- The modal pre-fills the current task text and priority for editing.
- Changes are saved on **Save Changes** or discarded on **Cancel** / Escape key.

#### Delete Task
- Each task has a 🗑️ **Delete** button that removes it immediately.
- A **Clear Done** button removes all completed tasks at once.

#### Mark Task Complete
- Checkbox on each task toggles the `done` state.
- Completed tasks are visually struck through and dimmed.
- The footer shows a live count of done tasks.

#### Prevent Duplicate Tasks
- On both **Add** and **Edit**, the task text is compared against all existing tasks (case-insensitive).
- If a match is found, the action is blocked and an error toast is shown.
- On edit, the task is allowed to keep its own original text unchanged.

#### Filter Tasks
- Dropdown filter with three options: **All**, **Active**, **Done**.
- Filters update the visible list without modifying stored data.

### 4.6 Quick Links
- User saves named hyperlinks (name + URL) for fast one-click access.
- Auto-prepends `https://` if the protocol is missing.
- Basic URL validation via the `URL` constructor before saving.
- Each link opens in a new tab (`target="_blank"` with `rel="noopener noreferrer"`).
- Links can be deleted individually with the 🗑️ button.
- Total link count displayed in a badge on the section header.

### 4.7 Dark / Light Mode
- Default theme is **dark**.
- Toggled via the 🌙 / ☀️ button in the top bar.
- Implemented using a `data-theme` attribute on `<html>` and CSS custom properties (`--bg-card`, `--text-primary`, etc.).
- Selected theme is saved in `localStorage` and restored on next load.
- All transitions between themes are animated with `0.25s ease`.

### 4.8 Responsive Design
- Layout uses CSS Grid with two columns on desktop, collapsing to a single column on screens ≤ 768px.
- Font sizes use `clamp()` for fluid scaling.
- Form inputs stack vertically on mobile.
- Touch-friendly tap targets throughout.
- Tested breakpoints: 480px, 768px, 1120px.

---

## 5. Data Storage

All data is stored exclusively in the browser's `localStorage`. No data is transmitted to any server.

| Key          | Type    | Contents                          |
|--------------|---------|-----------------------------------|
| `ld_tasks`   | Array   | Task objects `{ id, text, priority, done }` |
| `ld_links`   | Array   | Link objects `{ id, name, url }` |
| `ld_name`    | String  | User's display name               |
| `ld_theme`   | String  | `"dark"` or `"light"`            |

Data is serialised with `JSON.stringify` on write and parsed with `JSON.parse` on read, with a fallback to defaults if the key is absent or malformed.

---

## 6. Security Considerations

- All user-supplied text rendered into the DOM is sanitised through an `escapeHtml()` helper function, preventing XSS injection.
- External links use `rel="noopener noreferrer"` to prevent tab-napping.
- URL inputs are validated with the native `URL` constructor before being stored or rendered as `href` attributes.

---

## 7. Accessibility

- Semantic HTML5 elements (`<header>`, `<main>`, `<section>`, `<form>`).
- All interactive controls have `aria-label` attributes.
- The timer display uses `role="timer"` and `aria-live="polite"`.
- The edit modal uses `role="dialog"` and `aria-modal="true"`.
- Toast notifications use `role="alert"` and `aria-live="assertive"`.
- Keyboard navigation: Enter to submit forms, Escape to close the modal.
- Focus is moved into the modal and name input where appropriate.

---

## 8. Known Limitations

- Data is browser and device specific — clearing browser data will erase all saved tasks and links.
- No cloud sync or cross-device support by design (scope constraint).
- Timer state is not persisted — refreshing the page resets the timer.

---

## 9. Future Enhancements *(out of scope for this submission)*

- Timer state persistence across page refreshes.
- Browser Notifications API for timer completion alerts.
- Drag-and-drop task reordering.
- Task due dates and reminders.
- Export tasks to CSV or JSON.
- PWA manifest for offline / installable app support.

---

## 10. Deployment

| Property          | Details                          |
|-------------------|----------------------------------|
| Platform          | GitHub Pages                     |
| Repository Name   | CodingCamp-1June26-DarrenKim     |
| Deployment Type   | Static Website                   |
| Hosting           | GitHub Pages                     |

**Notes:**
- The project requires no build step — all files are served as-is.
- `index.html` must be at the repository root for GitHub Pages to resolve it automatically.
- `css/style.css` and `js/script.js` paths in `index.html` are relative, ensuring correct resolution on GitHub Pages.
- No server-side configuration (`.htaccess`, redirects) is required.

---

*Generated for CodingCamp · June 2026*
