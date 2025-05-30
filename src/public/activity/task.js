/*
document.addEventListener("DOMContentLoaded", function () {
  // Get URL parameters for filtering tasks
  const urlParams = new URLSearchParams(window.location.search);
  const subjectId = urlParams.get('subjectId');
  const teamId = urlParams.get('teamId');
  const subjectName = urlParams.get('subjectName');

  // Update subject name in header if provided
  if (subjectName) {
    document.querySelector('.subject-name').textContent = subjectName;
  }

  // Ensure we have necessary parameters
  if (!subjectId || !teamId) {
    console.error("Missing subjectId or teamId in URL.");
    alert("Cannot load tasks: Missing subject or team information.");
    return;
  }

  // Render tasks into Available and Submitted sections
  function renderTasks(tasks, taskType) {
    const availableContainer = document.getElementById("panelsStayOpen-collapseOne").querySelector(".accordion-body");
    const submittedContainer = document.getElementById("panelsStayOpen-collapseTwo").querySelector(".accordion-body");
    
    // Clear containers based on taskType
    if (taskType === "available" || taskType === "all") availableContainer.innerHTML = "";
    if (taskType === "submitted" || taskType === "all") submittedContainer.innerHTML = "";
    
    if (!tasks || tasks.length === 0) {
      if (taskType === "available" || taskType === "all") availableContainer.innerHTML = "<p class='text-center'>No available tasks</p>";
      if (taskType === "submitted" || taskType === "all") submittedContainer.innerHTML = "<p class='text-center'>No submitted tasks</p>";
      return;
    }
    
    // Filter tasks by status
    const availableTasks = tasks.filter(task => task.status !== 'completed');
    const submittedTasks = tasks.filter(task => task.status === 'completed');
    
    // Render available tasks
    if ((taskType === "available" || taskType === "all") && availableTasks.length > 0) {
      availableTasks.forEach(task => {
        const taskElement = createAvailableTaskElement(task);
        availableContainer.appendChild(taskElement);
      });
    } else if (taskType === "available" || taskType === "all") {
      availableContainer.innerHTML = "<p class='text-center'>No available tasks</p>";
    }
    
    // Render submitted tasks
    if ((taskType === "submitted" || taskType === "all") && submittedTasks.length > 0) {
      submittedTasks.forEach(task => {
        const taskElement = createSubmittedTaskElement(task);
        submittedContainer.appendChild(taskElement);
      });
    } else if (taskType === "submitted" || taskType === "all") {
      submittedContainer.innerHTML = "<p class='text-center'>No submitted tasks</p>";
    }
  }
  
  // Create available task element (adjust HTML as needed)
  function createAvailableTaskElement(task) {
    const container = document.createElement("div");
    container.className = "item-available-task container text-center p-0";
    container.dataset.taskId = task.task_id;
  
    // You can add your logic to determine task status (e.g., Overdue, In progress, Upcoming)
    let status = "Upcoming";
    const today = new Date();
    const dueDate = new Date(task.due_date);
    if (dueDate < today) {
      status = "Overdue";
    } else if (today >= new Date(task.created_at) && today <= dueDate) {
      status = "In progress";
    }
  
    container.innerHTML = `
      <div class="row w-100 gx-4 align-items-center justify-content-center my-3">
        <div class="col check-task">
          <input class="checkbox-complete-task" type="checkbox" value="" data-task-id="${task.task_id}">
          <div class="task text-start">
            <span class="task-title fw-medium">${task.title}</span>
            <span class="task-desc fw-light text-secondary">${task.description || ""}</span>
          </div>
        </div>
        <div class="col time-of-task">
          <span class="status-of-task fw-medium" data-status="${status}">${status}</span>
          <div class="due-time fw-light">
            <span class="open-time text-secondary">${formatDate(new Date(task.created_at))}</span>
            <hr>
            <span class="end-time text-secondary">${formatDate(dueDate)}</span>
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
  
  // Create submitted task element (adjust as needed)
  function createSubmittedTaskElement(task) {
    const container = document.createElement("div");
    container.className = "item-submitted-task container text-center p-0";
    container.dataset.taskId = task.task_id;
  
    const completedDate = task.completed_at ? new Date(task.completed_at) : new Date();
    container.innerHTML = `
      <div class="row w-100 gx-4 align-items-center justify-content-center my-3">
        <div class="col check-task">
          <div class="task text-start">
            <span class="task-title fw-medium">${task.title}</span>
            <span class="task-desc fw-light text-secondary">${task.description || ""}</span>
          </div>
        </div>
        <div class="col time-of-task d-flex flex-column">
          <span class="status-of-task fw-medium" data-status="Completed">Completed</span>
          <span class="submitted-time fw-light text-secondary">${formatDate(completedDate)} ${formatTime(completedDate)}</span>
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
  
  // Helper functions to format date and time
  function formatDate(dateObj) {
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }
  
  function formatTime(dateObj) {
    let hours = dateObj.getHours();
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  }
  
  // Fetch tasks filtered by subject and team
  async function fetchTasks() {
    try {
      const response = await fetch(`http://localhost:3000/api/task?subjectId=${subjectId}&teamId=${teamId}`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      renderTasks(data.tasks, "all");
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Failed to load tasks");
    }
  }
  
  // Search tasks with debouncing (similar to subject.js)
  function debounce(func, delay) {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), delay);
    };
  }
  
  const searchInput = document.getElementById("searchSubject");
  if (searchInput) {
    const debouncedSearch = debounce((query) => {
      const trimmedQuery = query.trim();
      if (trimmedQuery) {
        searchTasks(trimmedQuery);
      } else {
        fetchTasks();
      }
    }, 300);
  
    searchInput.addEventListener("input", () => {
      debouncedSearch(searchInput.value);
    });
  
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) {
          searchTasks(query);
        } else {
          fetchTasks();
        }
      }
    });
  }
  
  // Search tasks function
  async function searchTasks(query) {
    try {
      const response = await fetch(`http://localhost:3000/api/task?subjectId=${subjectId}&teamId=${teamId}&search=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error("Network response was not ok");
      const data = await response.json();
      renderTasks(data.tasks, "all");
    } catch (error) {
      console.error("Error searching tasks:", error);
      alert("Failed to search tasks");
    }
  }
  
  // Initial load of tasks
  fetchTasks();
});
*/