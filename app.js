const form = document.getElementById("formulario");
const input = document.getElementById("input");
const taskList = document.getElementById("lista-tareas");
const template = document.getElementById("template").content;
const message = document.getElementById("mensaje");
const taskColorCount = 5;
let nextTaskColorIndex = 0;

let tasks = {
  //   19884987467: {
  //     id: 19884987467,
  //     text: "Tarea #1",
  //     state: false,
  //   },
  //   19884987468: {
  //     id: 19884987468,
  //     text: "Tarea #2",
  //     state: false,
  //   },
};

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("tasks")) {
    tasks = JSON.parse(localStorage.getItem("tasks"));
  }

  Object.values(tasks).forEach((task, index) => {
    if (!Number.isInteger(task.colorIndex) || task.colorIndex < 0 || task.colorIndex >= taskColorCount) {
      task.colorIndex = index % taskColorCount;
    }
  });

  const storedColorIndex = localStorage.getItem("nextTaskColorIndex");
  const savedColorIndex = storedColorIndex === null ? NaN : Number(storedColorIndex);
  nextTaskColorIndex = Number.isInteger(savedColorIndex) && savedColorIndex >= 0
    ? savedColorIndex % taskColorCount
    : Object.values(tasks).length % taskColorCount;
  localStorage.setItem("nextTaskColorIndex", String(nextTaskColorIndex));

  printTasks();
});

taskList.addEventListener("click", (event) => {
  btnAction(event);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  setTasks(event);
});

input.addEventListener("input", () => {
  if (input.value.trim() !== "") {
    message.textContent = "";
    message.classList.add("d-none");
  }
});

const setTasks = (e) => {
  if (input.value.trim() === "") {
    message.textContent = "No dejes el campo vacío";
    message.classList.remove("d-none");
    input.focus();
    return;
  }

  const task = {
    id: Date.now(),
    text: input.value.trim(),
    state: false,
    colorIndex: nextTaskColorIndex,
  };
  tasks[task.id] = task;
  nextTaskColorIndex = (nextTaskColorIndex + 1) % taskColorCount;
  localStorage.setItem("nextTaskColorIndex", String(nextTaskColorIndex));
  //   console.log(tasks);
  form.reset();
  message.textContent = "";
  message.classList.add("d-none");
  input.focus();

  printTasks();
};

const printTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));

  if (Object.values(tasks).length === 0) {
    taskList.innerHTML = `
        <div class="alert alert-dark text-center">
        No hay tareas pendientes 🤨
        </div>
    `;
    return;
  }

  taskList.innerHTML = "";
  const fragment = document.createDocumentFragment();

  Object.values(tasks).forEach((task) => {
    const clone = template.cloneNode(true);
    clone.querySelector("p").textContent = task.text;
    clone.querySelector(".alert").classList.add(`task-color-${task.colorIndex}`);

    if (task.state) {
      clone
        .querySelector(".alert")
        .classList.replace("alert-warning", "alert-primary");
      clone
        .querySelectorAll(".fas")[0]
        .classList.replace("fa-check-circle", "fa-undo-alt");
      clone.querySelector("p").style.textDecoration = "line-through";
    }

    clone.querySelectorAll(".fas").forEach((action) => {
      action.dataset.id = task.id;
    });
    fragment.appendChild(clone);
  });
  taskList.appendChild(fragment);
};

const btnAction = (e) => {
  if (e.target.classList.contains("fa-check-circle")) {
    // console.log(e.target.dataset.id);
    tasks[e.target.dataset.id].state = true;
    printTasks();
    console.log(tasks);
  }
  if (e.target.classList.contains("fa-minus-circle")) {
    delete tasks[e.target.dataset.id];
    printTasks();
    console.log(tasks);
  }
  if (e.target.classList.contains("fa-undo-alt")) {
    tasks[e.target.dataset.id].state = false;
    printTasks();
    console.log(tasks);
  }
  e.stopPropagation();
};
