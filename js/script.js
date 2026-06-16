/* ============================================================
   Life Dashboard — Complete JavaScript
   Features: LocalStorage, Dark/Light mode, Custom Name,
             Duplicate Prevention, Focus Timer, Quick Links,
             Edit/Delete Tasks, Responsive
   ============================================================ */

"use strict";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

function saveLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// ─── State ────────────────────────────────────────────────────────────────────

let tasks    = loadLS("ld_tasks",    []);
let links    = loadLS("ld_links",    []);
let userName = loadLS("ld_name",     "User");
let theme    = loadLS("ld_theme",    "dark");

let timerSeconds  = 25 * 60;
let timerDefault  = 25 * 60;
let timerInterval = null;
let editingTaskId = null;

// ─── Theme ────────────────────────────────────────────────────────────────────

function applyTheme(t) {
  theme = t;
  document.documentElement.setAttribute("data-theme", t);
  $("themeIcon").textContent = t === "dark" ? "🌙" : "☀️";
  saveLS("ld_theme", t);
}

applyTheme(theme);

$("themeToggle").addEventListener("click", () => {
  applyTheme(theme === "dark" ? "light" : "dark");
  showToast("Switched to " + (theme === "dark" ? "dark" : "light") + " mode", "info");
});

// ─── Toast ────────────────────────────────────────────────────────────────────

let toastTimer = null;

function showToast(message, type = "info") {
  const el = $("toast");
  el.textContent = message;
  el.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 2400);
}

// ─── Clock & Greeting ─────────────────────────────────────────────────────────

function updateClock() {
  const now  = new Date();
  const hour = now.getHours();

  let greeting = "Good Night 🌙";
  if (hour >= 5  && hour < 12) greeting = "Good Morning ☀️";
  else if (hour >= 12 && hour < 17) greeting = "Good Afternoon 🌤️";
  else if (hour >= 17 && hour < 21) greeting = "Good Evening 🌆";

  $("greetingTime").textContent  = greeting;
  $("greetingName").textContent  = `Hello, ${userName} 👋`;
  $("greetingDate").textContent  = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  $("greetingClock").textContent = now.toLocaleTimeString("en-US");
}

setInterval(updateClock, 1000);
updateClock();

// ─── Name ─────────────────────────────────────────────────────────────────────

// Pre-fill input with current name for easy editing
$("nameInput").value = userName === "User" ? "" : userName;

$("saveName").addEventListener("click", () => {
  const name = $("nameInput").value.trim();
  if (!name) return showToast("Please enter your name", "error");
  userName = name;
  saveLS("ld_name", userName);
  updateClock();
  showToast(`Welcome, ${userName}!`, "success");
});

$("nameInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("saveName").click();
});

$("editName").addEventListener("click", () => {
  $("nameInput").value = userName === "User" ? "" : userName;
  $("nameInput").focus();
  $("nameInput").select();
});

// ─── Focus Timer ──────────────────────────────────────────────────────────────

function padTime(n) {
  return String(n).padStart(2, "0");
}

function formatTime(seconds) {
  return `${padTime(Math.floor(seconds / 60))}:${padTime(seconds % 60)}`;
}

function renderTimer() {
  $("timerDisplay").textContent = formatTime(timerSeconds);
}

function setTimerState(state) {
  // state: "ready" | "running" | "paused" | "done"
  const statusMap = { ready: "Ready", running: "Running", paused: "Paused", done: "Done! 🎉" };
  $("timerStatus").textContent = statusMap[state] || state;

  const display = $("timerDisplay");
  display.className = "timer-display";
  if (state === "running") display.classList.add("running");
  if (state === "done")    display.classList.add("done");
}

$("timerStart").addEventListener("click", () => {
  if (timerInterval) return; // already running
  if (timerSeconds <= 0) return showToast("Reset the timer first", "error");

  setTimerState("running");
  timerInterval = setInterval(() => {
    timerSeconds--;
    renderTimer();

    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      setTimerState("done");
      showToast("🎉 Focus session complete!", "success");
    }
  }, 1000);
});

$("timerStop").addEventListener("click", () => {
  if (!timerInterval) return;
  clearInterval(timerInterval);
  timerInterval = null;
  setTimerState("paused");
});

$("timerReset").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = timerDefault;
  setTimerState("ready");
  renderTimer();
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const minutes  = Number(btn.dataset.minutes);
    timerDefault   = minutes * 60;
    timerSeconds   = timerDefault;
    clearInterval(timerInterval);
    timerInterval  = null;
    setTimerState("ready");
    renderTimer();
  });
});

// ─── To-Do List ───────────────────────────────────────────────────────────────

function saveTasks() {
  saveLS("ld_tasks", tasks);
}

function renderTasks() {
  const filter = $("todoFilter").value;
  const list   = $("todoList");
  list.innerHTML = "";

  let visible = tasks;
  if (filter === "active") visible = tasks.filter((t) => !t.done);
  if (filter === "done")   visible = tasks.filter((t) =>  t.done);

  if (visible.length === 0) {
    list.innerHTML = `<div class="empty-state">No tasks here yet.</div>`;
  } else {
    visible.forEach((task) => {
      const item = document.createElement("div");
      item.className = `todo-item${task.done ? " done" : ""}`;
      item.dataset.id = task.id;

      item.innerHTML = `
        <input type="checkbox" aria-label="Mark done" ${task.done ? "checked" : ""}>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <span class="priority-tag priority-${task.priority}">${task.priority}</span>
        <div class="task-actions">
          <button class="btn btn-ghost btn-sm" data-action="edit"   aria-label="Edit task">✏️</button>
          <button class="btn btn-danger btn-sm" data-action="delete" aria-label="Delete task">🗑️</button>
        </div>
      `;

      list.appendChild(item);
    });
  }

  const doneCount  = tasks.filter((t) => t.done).length;
  $("todoCount").textContent = `${tasks.length} task${tasks.length !== 1 ? "s" : ""}`;
  $("doneCount").textContent = `${doneCount} done`;
}

// Event delegation for todo list
$("todoList").addEventListener("click", (e) => {
  const item   = e.target.closest(".todo-item");
  if (!item) return;
  const id     = Number(item.dataset.id);
  const action = e.target.dataset.action;

  if (e.target.type === "checkbox") {
    toggleTask(id);
  } else if (action === "edit") {
    openEditTask(id);
  } else if (action === "delete") {
    deleteTask(id);
  }
});

$("todoForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const text     = $("todoInput").value.trim();
  const priority = $("todoPriority").value;

  if (!text) return showToast("Task cannot be empty", "error");

  // Prevent duplicates (case-insensitive)
  const isDuplicate = tasks.some(
    (t) => t.text.toLowerCase() === text.toLowerCase()
  );
  if (isDuplicate) return showToast("That task already exists!", "error");

  tasks.push({ id: Date.now(), text, priority, done: false });
  $("todoInput").value = "";
  saveTasks();
  renderTasks();
  showToast("Task added", "success");
  $("todoInput").focus();
});

function toggleTask(id) {
  tasks = tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
  showToast("Task deleted", "info");
}

function openEditTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  editingTaskId = id;
  $("editTaskInput").value    = task.text;
  $("editTaskPriority").value = task.priority;
  $("editModal").classList.add("show");
  $("editTaskInput").focus();
}

$("saveEdit").addEventListener("click", () => {
  const text     = $("editTaskInput").value.trim();
  const priority = $("editTaskPriority").value;

  if (!text) return showToast("Task cannot be empty", "error");

  // Prevent duplicates — allow saving the same task's own text
  const isDuplicate = tasks.some(
    (t) => t.id !== editingTaskId && t.text.toLowerCase() === text.toLowerCase()
  );
  if (isDuplicate) return showToast("A task with that name already exists!", "error");

  tasks = tasks.map((t) =>
    t.id === editingTaskId ? { ...t, text, priority } : t
  );
  saveTasks();
  renderTasks();
  closeModal();
  showToast("Task updated", "success");
});

$("editTaskInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("saveEdit").click();
  if (e.key === "Escape") closeModal();
});

$("closeModal").addEventListener("click",  closeModal);
$("cancelEdit").addEventListener("click",  closeModal);
$("todoFilter").addEventListener("change", renderTasks);

$("editModal").addEventListener("click", (e) => {
  if (e.target === $("editModal")) closeModal();
});

function closeModal() {
  $("editModal").classList.remove("show");
  editingTaskId = null;
}

$("clearDone").addEventListener("click", () => {
  const count = tasks.filter((t) => t.done).length;
  if (count === 0) return showToast("No completed tasks to clear", "info");
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  renderTasks();
  showToast(`Cleared ${count} completed task${count !== 1 ? "s" : ""}`, "success");
});

// ─── Quick Links ──────────────────────────────────────────────────────────────

function saveLinks() {
  saveLS("ld_links", links);
}

function renderLinks() {
  const list = $("linksList");
  list.innerHTML = "";

  if (links.length === 0) {
    list.innerHTML = `<div class="empty-state">No links saved yet.</div>`;
  } else {
    links.forEach((link) => {
      const item = document.createElement("div");
      item.className = "link-item";
      item.dataset.id = link.id;

      item.innerHTML = `
        <a href="${escapeAttr(link.url)}" target="_blank" rel="noopener noreferrer">
          🔗 ${escapeHtml(link.name)}
        </a>
        <button class="btn btn-danger btn-sm" data-action="delete" aria-label="Delete link">🗑️</button>
      `;

      list.appendChild(item);
    });
  }

  $("linksCount").textContent = links.length;
}

$("linksList").addEventListener("click", (e) => {
  if (e.target.dataset.action !== "delete") return;
  const item = e.target.closest(".link-item");
  if (!item) return;
  deleteLink(Number(item.dataset.id));
});

$("linkForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = $("linkName").value.trim();
  let   url  = $("linkUrl").value.trim();

  if (!name) return showToast("Please enter a link name", "error");
  if (!url)  return showToast("Please enter a URL", "error");

  // Auto-prepend https if missing
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }

  // Basic URL validation
  try { new URL(url); } catch {
    return showToast("Please enter a valid URL", "error");
  }

  links.push({ id: Date.now(), name, url });
  $("linkName").value = "";
  $("linkUrl").value  = "";
  saveLinks();
  renderLinks();
  showToast("Link added", "success");
  $("linkName").focus();
});

function deleteLink(id) {
  links = links.filter((l) => l.id !== id);
  saveLinks();
  renderLinks();
  showToast("Link removed", "info");
}

// ─── XSS Helpers ─────────────────────────────────────────────────────────────

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────

document.addEventListener("keydown", (e) => {
  // Escape closes modal
  if (e.key === "Escape" && $("editModal").classList.contains("show")) {
    closeModal();
  }
});

// ─── Init ─────────────────────────────────────────────────────────────────────

renderTimer();
renderTasks();
renderLinks();
