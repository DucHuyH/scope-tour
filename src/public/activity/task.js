document.addEventListener("DOMContentLoaded", function () {
  // 1) Read URL parameters
  const urlParams   = new URLSearchParams(window.location.search);
  const subjectId   = urlParams.get("subjectId");
  const teamId      = urlParams.get("teamId");
  const subjectName = urlParams.get("subjectName");

  // If subjectName was passed, show it in the header
  if (subjectName) {
    const headerEl = document.querySelector(".subject-name");
    if (headerEl) headerEl.textContent = subjectName;
  }

  // If either is missing, abort
  if (!subjectId || !teamId) {
    console.error("Missing subjectId or teamId in URL.");
    alert("Cannot load tasks: Missing subject or team information.");
    return;
  }

  // 2) Helper to format date/time
  function formatDate(dateObj) {
    const day   = String(dateObj.getDate()).padStart(2, "0");
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const year  = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }
  function formatTime(dateObj) {
    let hours   = dateObj.getHours();
    const mins  = String(dateObj.getMinutes()).padStart(2, "0");
    const ampm  = hours >= 12 ? "PM" : "AM";
    hours       = hours % 12 || 12;
    return `${hours}:${mins} ${ampm}`;
  }

  // 3) Create DOM elements for “Available” and “Submitted” tasks
  function createAvailableTaskElement(task) {
    const container = document.createElement("div");
    container.className    = "item-available-task container text-center p-0";
    container.dataset.taskId = task.task_id;

    // Determine status (Overdue / In progress / Upcoming)
    let status  = "Upcoming";
    const today   = new Date();
    const dueDate = new Date(task.due_date);
    if (dueDate < today) {
      status = "Overdue";
    } else if (
      today >= new Date(task.created_at) &&
      today <= dueDate
    ) {
      status = "In progress";
    }

    container.innerHTML = `
      <div class="row w-100 gx-4 align-items-center justify-content-center my-3">
        <div class="col check-task">
          <input 
            class="checkbox-complete-task" 
            type="checkbox" 
            data-task-id="${task.task_id}"
          />
          <div class="task text-start">
            <span class="task-title fw-medium">${task.title}</span>
            <span class="task-desc fw-light text-secondary">
              ${task.description || ""}
            </span>
          </div>
        </div>
        <div class="col time-of-task">
          <span class="status-of-task fw-medium" data-status="${status}">
            ${status}
          </span>
          <div class="due-time fw-light">
            <span class="open-time text-secondary">
              ${formatDate(new Date(task.created_at))}
            </span>
            <hr />
            <span class="end-time text-secondary">
              ${formatDate(dueDate)}
            </span>
          </div>
        </div>
        <div class="action-list col text-end d-flex justify-content-end align-items-center text-primary">
          <div class="row g-4">
            <div class="col fs-5 action-edit" data-task-id="${task.task_id}">
              <i class="fa-solid fa-pen-to-square"></i>
            </div>
            <div class="col fs-5 action-delete" data-task-id="${task.task_id}">
              <i class="fa-solid fa-trash-can"></i>
            </div>
            <div class="col fs-5 action-rank" data-task-id="${task.task_id}">
              <i class="fa-solid fa-ranking-star"></i>
            </div>
            <div class="col fs-5 action-comment" data-task-id="${task.task_id}">
              <i class="fa-solid fa-message"></i>
            </div>
          </div>
        </div>
      </div>
    `;
    return container;
  }

  function createSubmittedTaskElement(task) {
    const container = document.createElement("div");
    container.className     = "item-submitted-task container text-center p-0";
    container.dataset.taskId = task.task_id;

    const completedDate = task.completed_at
      ? new Date(task.completed_at)
      : new Date();

    container.innerHTML = `
      <div class="row w-100 gx-4 align-items-center justify-content-center my-3">
        <div class="col check-task">
          <div class="task text-start">
            <span class="task-title fw-medium">${task.title}</span>
            <span class="task-desc fw-light text-secondary">
              ${task.description || ""}
            </span>
          </div>
        </div>
        <div class="col time-of-task d-flex flex-column">
          <span class="status-of-task fw-medium" data-status="Completed">
            Completed
          </span>
          <span class="submitted-time fw-light text-secondary">
            ${formatDate(completedDate)} ${formatTime(completedDate)}
          </span>
        </div>
        <div class="action-list col text-end d-flex justify-content-end align-items-center text-primary">
          <div class="row g-4">
            <div class="col fs-5 action-delete" data-task-id="${task.task_id}">
              <i class="fa-solid fa-trash-can"></i>
            </div>
            <div class="col fs-5 action-rank" data-task-id="${task.task_id}">
              <i class="fa-solid fa-ranking-star"></i>
            </div>
            <div class="col fs-5 action-comment" data-task-id="${task.task_id}">
              <i class="fa-solid fa-message"></i>
            </div>
          </div>
        </div>
      </div>
    `;
    return container;
  }

  // 4) Render the full list into “Available” and “Submitted” panels
  function renderTasks(tasks, taskType) {
    const availableContainer = document
      .getElementById("panelsStayOpen-collapseOne")
      .querySelector(".accordion-body");
    const submittedContainer = document
      .getElementById("panelsStayOpen-collapseTwo")
      .querySelector(".accordion-body");

    // Clear them first if needed
    if (taskType === "available" || taskType === "all")
      availableContainer.innerHTML = "";
    if (taskType === "submitted" || taskType === "all")
      submittedContainer.innerHTML = "";

    if (!tasks || tasks.length === 0) {
      if (taskType === "available" || taskType === "all")
        availableContainer.innerHTML =
          "<p class='text-center'>No available tasks</p>";
      if (taskType === "submitted" || taskType === "all")
        submittedContainer.innerHTML =
          "<p class='text-center'>No submitted tasks</p>";
      return;
    }

    // Partition by status
    const availableTasks = tasks.filter((t) => t.status !== "completed");
    const submittedTasks = tasks.filter((t) => t.status === "completed");

    if ((taskType === "available" || taskType === "all") && availableTasks.length > 0) {
      availableTasks.forEach((task) => {
        availableContainer.appendChild(createAvailableTaskElement(task));
      });
    } else if (taskType === "available" || taskType === "all") {
      availableContainer.innerHTML =
        "<p class='text-center'>No available tasks</p>";
    }

    if ((taskType === "submitted" || taskType === "all") && submittedTasks.length > 0) {
      submittedTasks.forEach((task) => {
        submittedContainer.appendChild(createSubmittedTaskElement(task));
      });
    } else if (taskType === "submitted" || taskType === "all") {
      submittedContainer.innerHTML =
        "<p class='text-center'>No submitted tasks</p>";
    }
  }

  // 5) Fetch (and render) all tasks for this subject/team
  async function fetchTasks() {
    try {
      const resp = await fetch(
        `http://localhost:3000/api/task?subjectId=${subjectId}&teamId=${teamId}`
      );
      if (!resp.ok) throw new Error("Network response was not ok");
      const { tasks } = await resp.json();
      renderTasks(tasks, "all");
    } catch (err) {
      console.error("Error fetching tasks:", err);
      alert("Failed to load tasks");
    }
  }

  // 6) Set up search (optional, as you already had)
  function debounce(fn, delay) {
    let handle = null;
    return (...args) => {
      clearTimeout(handle);
      handle = setTimeout(() => fn(...args), delay);
    };
  }
  const searchInput = document.getElementById("searchSubject");
  if (searchInput) {
    const debouncedSearch = debounce((q) => {
      const trimmed = q.trim();
      if (trimmed) searchTasks(trimmed);
      else fetchTasks();
    }, 300);

    searchInput.addEventListener("input", () => {
      debouncedSearch(searchInput.value);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const trimmed = searchInput.value.trim();
        if (trimmed) searchTasks(trimmed);
        else fetchTasks();
      }
    });
  }

  async function searchTasks(query) {
    try {
      const resp = await fetch(
        `http://localhost:3000/api/task?subjectId=${subjectId}&teamId=${teamId}&search=${encodeURIComponent(
          query
        )}`
      );
      if (!resp.ok) throw new Error("Network response was not ok");
      const { tasks } = await resp.json();
      renderTasks(tasks, "all");
    } catch (err) {
      console.error("Error searching tasks:", err);
      alert("Failed to search tasks");
    }
  }

  // 7) Intercept the “Create Task” form submission
  const createForm = document.getElementById("createTaskForm");
  if (createForm) {
    createForm.addEventListener("submit", async function (e) {
      e.preventDefault(); // ← Prevent the default page reload

      // Grab the three inputs by ID
      const titleInput       = document.getElementById("modal-task-name");
      const descriptionInput = document.getElementById("modal-task-des");
      const dueDateInput     = document.getElementById("modal-task-time");

      const title       = titleInput.value.trim();
      const description = descriptionInput.value.trim();
      const dueDateStr  = dueDateInput.value.trim(); // e.g. "04/06/2025 03:00 PM"

      if (!title) {
        alert("Please enter a title.");
        return;
      }

      // Convert the date‐string into ISO using moment.js
      let dueDateISO = null;
      if (dueDateStr) {
        const m = moment(dueDateStr, "DD/MM/YYYY hh:mm A");
        if (!m.isValid()) {
          alert("Invalid date/time format.");
          return;
        }
        dueDateISO = m.toISOString();
      }

      // Build the JSON payload
      const payload = {
        subject_id: subjectId,
        team_id:    teamId,
        title:      title,
        description: description,
        due_date:   dueDateISO,
      };

      try {
        const resp = await fetch("http://localhost:3000/api/task", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!resp.ok) {
          const txt = await resp.text();
          throw new Error(txt || "Unknown error creating task");
        }
        const json = await resp.json();
        console.log("Created:", json);

        // Close the Bootstrap modal
        const modalEl = document.getElementById("reg-modal");
        const bsModal = bootstrap.Modal.getInstance(modalEl);
        bsModal.hide();

        // Clear the form fields
        titleInput.value       = "";
        descriptionInput.value = "";
        dueDateInput.value     = "";

        // Reload the task list in place
        fetchTasks();
      } catch (err) {
        console.error("Error creating task:", err);
        alert("Failed to create task:\n" + err.message);
      }
    });
  }

  // 8) Initial load
  fetchTasks();
});
