export function createTask(title) {
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("Название задачи обязательно");
  }
  return { title: title.trim(), done: false };
}

export function toggleTask(task) {
  return { ...task, done: !task.done };
}

export function addTask(tasks, title) {
  const newTask = createTask(title);
  return [...tasks, newTask];
}

export function removeTask(tasks, title) {
  return tasks.filter((task) => task.title !== title);
}

export function findTask(tasks, title) {
  return tasks.find((task) => task.title === title);
}

export function countActive(tasks) {
  return tasks.filter((task) => !task.done).length;
}

export function summarizeTasks(tasks) {
  const total = tasks.length;
  const active = countActive(tasks);
  const done = total - active;
  const titles = tasks.map((task) => task.title);

  return { total, active, done, titles };
}

export async function loadTasks(api) {
  const titles = await api.fetchTitles();
  return titles.map((title) => createTask(title));
}

export function scheduleAutosave(storage, tasks, delay = 1000) {
  return setTimeout(() => {
    storage.save(tasks);
  }, delay);
}
