"use strict";

const STORAGE_KEY = "quicktask.tasks";
const taskForm = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const prioritySelect = document.querySelector("#task-priority");
const errorMessage = document.querySelector("#task-error");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const taskCount = document.querySelector("#task-count");
const storageNotice = document.querySelector("#storage-notice");
const filterButtons = document.querySelectorAll("[data-filter]");

let activeFilter = "all";
let tasks = loadTasks();

function showStorageNotice(message) {
  storageNotice.textContent = message;
  storageNotice.hidden = false;
}

function loadTasks() {
  try {
    const storedTasks = window.localStorage.getItem(STORAGE_KEY);
    if (storedTasks === null) {
      return [];
    }

    const parsedTasks = JSON.parse(storedTasks);
    if (!Array.isArray(parsedTasks)) {
      throw new TypeError("Saved task data is not a list.");
    }

    return parsedTasks.filter((task) =>
      task &&
      typeof task.id === "string" &&
      typeof task.title === "string" &&
      ["Low", "Medium", "High"].includes(task.priority) &&
      typeof task.completed === "boolean"
    );
  } catch (error) {
    showStorageNotice("Saved tasks could not be loaded. You can still use QuickTask in this tab.");
    console.error("QuickTask could not load tasks from localStorage.", error);
    return [];
  }
}

function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    storageNotice.hidden = true;
  } catch (error) {
    showStorageNotice("Your changes could not be saved in this browser.");
    console.error("QuickTask could not save tasks to localStorage.", error);
  }
}

function setValidationError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = message.length === 0;
  titleInput.setAttribute("aria-invalid", message.length > 0 ? "true" : "false");
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " is-completed" : ""}`;
  item.dataset.testid = "task-item";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.title}" ${task.completed ? "pending" : "completed"}`);
  checkbox.dataset.testid = "task-checkbox";
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    renderTasks();
  });

  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const status = document.createElement("p");
  status.className = "task-status";
  status.textContent = task.completed ? "Completed" : "Pending";
  status.setAttribute("aria-live", "polite");

  content.append(title, status);

  const priority = document.createElement("span");
  priority.className = `priority-badge priority-${task.priority.toLowerCase()}`;
  priority.textContent = task.priority;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.setAttribute("aria-label", `Delete "${task.title}"`);
  deleteButton.dataset.testid = "delete-button";
  deleteButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l.8 13h11.4l.8-13M9 7V4h6v3"/></svg>';
  deleteButton.addEventListener("click", () => {
    tasks = tasks.filter((candidate) => candidate.id !== task.id);
    saveTasks();
    renderTasks();
  });

  item.append(checkbox, content, priority, deleteButton);
  return item;
}

function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "pending") {
      return !task.completed;
    }
    if (activeFilter === "completed") {
      return task.completed;
    }
    return true;
  });

  taskList.replaceChildren(...visibleTasks.map(createTaskElement));
  emptyState.hidden = visibleTasks.length > 0;

  if (tasks.length === 0) {
    taskCount.textContent = "A fresh start begins here.";
    emptyTitle.textContent = "Your list is clear.";
    emptyCopy.textContent = "Add your first task above and build a little momentum.";
  } else {
    const pendingCount = tasks.filter((task) => !task.completed).length;
    taskCount.textContent = `${pendingCount} ${pendingCount === 1 ? "task" : "tasks"} to go`;
    emptyTitle.textContent = "Nothing to see here.";
    emptyCopy.textContent = "There are no tasks in this filter right now.";
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (title.length === 0) {
    setValidationError("Please enter a task title.");
    titleInput.focus();
    return;
  }

  if (title.length > 60) {
    setValidationError("Task titles must be 60 characters or fewer.");
    titleInput.focus();
    return;
  }

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title,
    priority: prioritySelect.value,
    completed: false
  });
  saveTasks();
  titleInput.value = "";
  prioritySelect.value = "Medium";
  setValidationError("");
  activeFilter = "all";
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderTasks();
  titleInput.focus();
});

titleInput.addEventListener("input", () => {
  if (!errorMessage.hidden && titleInput.value.trim().length > 0) {
    setValidationError("");
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    renderTasks();
  });
});

renderTasks();