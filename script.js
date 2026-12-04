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


const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let activeFilter = "all";

const addTask = (title, category, date) => {
    let newTask = {
        id: Date.now(),
        title,
        category,
        date,
        completed: false
    };
    tasks.push(newTask);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

const updateStats = () => {
    const total = tasks.length;
    const completedCount = tasks.filter(task => task.completed).length;
    const pendingCount = total - completedCount;

    totalTasks.textContent = total;
    completedTasks.textContent = completedCount;
    pendingTasks.textContent = pendingCount;
};

const categoryColor = (category) => {
    switch (category) {
        case categoryList[0]: return "green";
        case categoryList[1]: return "blue";
    }
}

const renderTasks = (tasksToRender = tasks) => {
    taskList.innerHTML = "";
    let searchValue = searchInput.value.toLowerCase();

    let filteredTasks = [...tasksToRender].filter(task => {
        let matchesSearch = task.title.toLowerCase().includes(searchValue) || task.category.toLowerCase().includes(searchValue) || task.date.includes(searchInput.value);

        let matchesFilter =
            activeFilter === "all" ||
            (activeFilter === "completed" && task.completed) ||
            (activeFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = task.completed ? "task-card completed" : "task-card";

        taskItem.innerHTML = `  <div class="task-details">

                            <h3 class="task-title">${task.title}</h3>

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
                            <button class="complete-btn">
                                ${task.completed ? "Undo" : "Complete"}
                            </button>

                            <button class="delete-btn">
                                Delete
                            </button>
                        </div>
                            `;

        taskList.appendChild(taskItem);

        let completeTaskBtn = taskItem.querySelector(".complete-btn");

        completeTaskBtn.addEventListener("click", () => {

            task.completed = !task.completed;

            localStorage.setItem("tasks", JSON.stringify(tasks));

            renderTasks();
        });

        let deleteTaskBtn = taskItem.querySelector(".delete-btn");

        deleteTaskBtn.addEventListener("click", () => {

            let taskIndex = tasks.findIndex(t => t.id === task.id);

            if (taskIndex !== -1) {
                tasks.splice(taskIndex, 1);
                localStorage.setItem("tasks", JSON.stringify(tasks));
                renderTasks();
            }

        })
    });


    updateStats();
};

addTaskBtn.addEventListener("click", () => {
    modalOverlay.removeAttribute("hidden");
});

completedTasks.addEventListener('click', () => {
    activeFilter = 'completed';
    renderTasks();
});



pendingTasks.addEventListener('click', () => {
    activeFilter = 'pending';
    renderTasks();
})

filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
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

    let nowDate = new Date().setHours(0, 0, 0, 0);
    let selectedDate = new Date(date).getTime();

    if (title && category && selectedDate >= nowDate) {
        addTask(title, category, date);
        renderTasks();
        modalOverlay.setAttribute("hidden", true);
        taskForm.reset();
    } else {
        alert("Please fill all fields and ensure the due date is today or in the future.");
    }
});



modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) {
        modalOverlay.setAttribute("hidden", true);
    }
});

cancelTaskBtn.addEventListener("click", () => {
    modalOverlay.setAttribute("hidden", true);
});

searchInput.addEventListener("input", () => {
    renderTasks();
});

document.addEventListener("DOMContentLoaded", () => {
    renderTasks();
});
