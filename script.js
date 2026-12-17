// Modal & Triggers
const addTaskBtn = document.getElementById("add-task-btn");
const modalOverlay = document.getElementById("modal-overlay");
const cancelTaskBtn = document.getElementById("cancel-task-btn");

// Task Form & Inputs
const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskCategory = document.getElementById("task-category");
const taskDate = document.getElementById("task-date");

// Task Display & Filtering
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const filterBtns = document.querySelectorAll(".filter-btn");
const categoryList = ["Personal", "School"];

// Statistics Counters
const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const AlertOverlay = document.getElementById("message-alert-overlay");
const continueBtn = document.getElementById("alert-close-btn");

const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let activeFilter = "all";
let editingTaskId = null;
let overdueTasks = [];

const addTask = (title, category, date) => {
  const isDuplicate = tasks.some(
    (task) =>
      task.title.trim().toLowerCase() === title.trim().toLowerCase() &&
      task.id !== editingTaskId,
  );

  if (isDuplicate) {
    renderAlert("A task with this title already exists.");
  }

  if (editingTaskId !== null) {
    let taskIndex = tasks.findIndex((task) => task.id === editingTaskId);

    if (taskIndex !== -1) {
      tasks[taskIndex] = {
        id: editingTaskId,
        title,
        category,
        date,
        completed: tasks[taskIndex].completed,
      };

      localStorage.setItem("tasks", JSON.stringify(tasks));
      editingTaskId = null;
      return true;
    }
  } else {
    let newTask = {
      id: Date.now(),
      title,
      category,
      date,
      completed: false,
    };
    tasks.push(newTask);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    return true;
  }

  return false;
};

const updateStats = () => {
  const total = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = total - completedCount;

  totalTasks.textContent = total;
  completedTasks.textContent = completedCount;
  pendingTasks.textContent = pendingCount;
};

const categoryColor = (category) => {
  switch (category) {
    case categoryList[0]:
      return "green";
    case categoryList[1]:
      return "blue";
  }
};

const renderTasks = (tasksToRender = tasks) => {
  taskList.innerHTML = "";
  let searchValue = searchInput.value.toLowerCase();

  let sortedTasks = [...tasksToRender].sort((a, b) => {
    return new Date(a.date) - new Date(b.date);
  });

  let filteredTasks = [...sortedTasks].filter((task) => {
    let matchesSearch =
      task.title.toLowerCase().includes(searchValue) ||
      task.category.toLowerCase().includes(searchValue) ||
      task.date.includes(searchInput.value);

    let matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "completed" && task.completed) ||
      (activeFilter === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  // Filtered task loop




  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<div class="empty-message" id="empty-state">
            <p>No tasks yet. Start by adding your first task!</p>
        </div>`
  }
  else {
    filteredTasks.forEach((task) => {
      const taskItem = document.createElement("div");
      taskItem.className = task.completed ? "task-card completed" : "task-card";

      taskItem.innerHTML = `
      <div class="task-details">
      
          <h3 class="task-title"></h3>
          
          <div class="task-meta">
          
          <span class="${categoryColor(task.category)}">
          ${task.category}
          </span>
          
          <span class="task-date">
          Due: ${task.date}
          </span>
          
          </div>
  
          </div>
          
          <div class="task-actions">
  
          <button type="button" class="complete-btn">
          ${task.completed ? "Undo" : "Complete"}
          </button>
          
          <button
          type="button"
          class="edit-btn"
          aria-label="Edit task"
          title="Edit task"
          >
          &#9998;
          </button>
          
          <button
              type="button"
              class="delete-btn"
              aria-label="Delete task"
              title="Delete task"
              >
              &#128465;
              </button>
              
              </div>
              `;
      taskList.appendChild(taskItem);
      const taskTitleElement = taskItem.querySelector(".task-title");
      taskTitleElement.textContent = task.title;

      let completeTaskBtn = taskItem.querySelector(".complete-btn");
      let editTaskBtn = taskItem.querySelector(".edit-btn");

      completeTaskBtn.addEventListener("click", () => {
        task.completed = !task.completed;

        localStorage.setItem("tasks", JSON.stringify(tasks));

        renderTasks();
      });

      let deleteTaskBtn = taskItem.querySelector(".delete-btn");

      deleteTaskBtn.addEventListener("click", () => {
        let taskIndex = tasks.findIndex((t) => t.id === task.id);

        if (taskIndex !== -1) {
          tasks.splice(taskIndex, 1);
          localStorage.setItem("tasks", JSON.stringify(tasks));
          renderTasks();
        }
      });

      editTaskBtn.addEventListener("click", () => {
        editingTaskId = task.id;

        taskTitle.value = task.title;
        taskCategory.value = task.category;
        taskDate.value = task.date;
        modalOverlay.querySelector("#task-modal-heading").textContent =
          "Edit Task";
        modalOverlay.removeAttribute("hidden");
      });
    });

  }
  updateStats();

};


const renderAlert = (message) => {
  AlertOverlay.removeAttribute("hidden");
  const alertMessage = AlertOverlay.querySelector("#alert-message");
  alertMessage.textContent = message;
};

addTaskBtn.addEventListener("click", () => {


  modalOverlay.querySelector("#task-modal-heading").textContent =
    "Add New Task";
  modalOverlay.removeAttribute("hidden");
  editingTaskId = null;
  taskForm.reset();
});

completedTasks.addEventListener("click", () => {
  activeFilter = "completed";
  renderTasks();
});

pendingTasks.addEventListener("click", () => {
  activeFilter = "pending";
  renderTasks();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    activeFilter = btn.dataset.filter;
    renderTasks();
    btn.classList.add("active");


  });


});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let title = taskTitle.value;
  let category = taskCategory.value;
  let date = taskDate.value;

  let nowDate = new Date();
  nowDate.setHours(0, 0, 0, 0);

  let selectedDate = new Date(date);

  if (title.trim() !== "" && category && date && selectedDate >= nowDate) {
    const success = addTask(title, category, date);

    if (success) {
      renderTasks();
      modalOverlay.setAttribute("hidden", true);
      taskForm.reset();
    }
  } else {
    renderAlert(
      "Please fill all fields and ensure the due date is today or in the future.",
    );
  }
});

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) {
    modalOverlay.setAttribute("hidden", true);
    editingTaskId = null;
    taskForm.reset();
  }
});

AlertOverlay.addEventListener("click", (e) => {
  if (e.target === AlertOverlay) {
    AlertOverlay.setAttribute("hidden", true);
  }
});

continueBtn.addEventListener("click", () => {
  AlertOverlay.setAttribute("hidden", true);
});

cancelTaskBtn.addEventListener("click", () => {
  modalOverlay.setAttribute("hidden", true);
  editingTaskId = null;
  taskForm.reset();
});

searchInput.addEventListener("input", () => {
  renderTasks();
});

document.addEventListener("DOMContentLoaded", () => {
  renderTasks();
  [...tasks].forEach((task) => {
    if (
      !task.completed &&
      new Date(task.date) < new Date().setHours(0, 0, 0, 0)
    ) {
      overdueTasks.push(task);
    }
  });

  if (overdueTasks.length > 0) {
    const overdueTitles = overdueTasks.map((task) => task.title).join(", ");

    renderAlert(`These tasks are overdue: ${overdueTitles}`);
  }
});
