
/* 1. LOAD SAVED TASKS */
let tasks = load();

/* 2. CURRENT FILTER */
let currentFilter = "all";

/* 3. SELECT HTML ELEMENTS */
const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const count = document.getElementById("count");

const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedButton = document.getElementById("clear-completed");

/* 4. LOAD FUNCTION */
function load() {
    try {
        const savedTasks = localStorage.getItem("tasks");
        const parsedTasks = JSON.parse(savedTasks);

        return Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch (error) {
        console.error("Error loading tasks:", error);
        return [];
    }
}

/* 5. SAVE FUNCTION */
function save() {
    try {
        const tasksJSON = JSON.stringify(tasks);
        localStorage.setItem("tasks", tasksJSON);
    } catch (error) {
        console.error("Error saving tasks:", error);
        alert("Unable to save tasks in this browser.");
    }
}

/* 6. RENDER FUNCTION */
function render() {
    list.replaceChildren();

    // Apply the selected filter
    let visibleTasks = tasks;

    if (currentFilter === "active") {
        visibleTasks = tasks.filter(task => !task.done);
    } else if (currentFilter === "done") {
        visibleTasks = tasks.filter(task => task.done);
    }

    // Display filtered tasks
    visibleTasks.forEach(function(task) {
        const li = document.createElement("li");

        li.dataset.id = task.id;
        li.className = task.done ? "done" : "";

        const label = document.createElement("span");
        label.textContent = task.text;

        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.textContent = task.done ? "Undo" : "Done";
        toggle.dataset.action = "toggle";

        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Delete";
        del.dataset.action = "delete";

        li.append(label, toggle, del);
        list.append(li);
    });

    // Count all unfinished tasks, not just visible ones
    const remaining = tasks.filter(task => !task.done).length;
    count.textContent = remaining + " left";

    // Highlight the currently selected filter
    filterButtons.forEach(function(button) {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

/* 7. ADD NEW TASK */
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = input.value.trim();

    if (!text) {
        input.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        done: false
    };

    tasks.push(newTask);

    save();

    input.value = "";
    input.focus();

    render();
});

/* 8. EVENT DELEGATION FOR TASK BUTTONS */
list.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button || !list.contains(button)) return;

    const action = button.dataset.action;
    const li = button.closest("li");

    if (!li) return;

    const id = Number(li.dataset.id);

    if (action === "delete") {
        tasks = tasks.filter(task => task.id !== id);

    } else if (action === "toggle") {
        tasks.forEach(function(task) {
            if (task.id === id) {
                task.done = !task.done;
            }
        });
    }

    save();
    render();
});

/* 9. FILTER BUTTONS */
filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;
        render();
    });
});

/* 10. CLEAR COMPLETED TASKS */
clearCompletedButton.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.done);

    save();
    render();
});

/* 11. INITIALIZE APPLICATION */
render();
