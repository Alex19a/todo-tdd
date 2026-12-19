import {
  createTask,
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
} from "./todo.js";

describe("createTask", () => {
  test("создаёт задачу с переданным названием и done: false", () => {
    expect(createTask("Купить молоко")).toEqual({
      title: "Купить молоко",
      done: false,
    });
  });

  test("обрезает пробелы по краям названия", () => {
    expect(createTask("  Изучить Jest  ")).toEqual({
      title: "Изучить Jest",
      done: false,
    });
  });

  test.each([
    ["пустая строка", ""],
    ["строка из пробелов", "   "],
    ["undefined", undefined],
    ["null", null],
    ["число", 123],
  ])("бросает ошибку на невалидный ввод (%s)", (_, badTitle) => {
    expect(() => createTask(badTitle)).toThrow("Название задачи обязательно");
  });
});

describe("toggleTask", () => {
  test("возвращает копию задачи с инвертированным done и не мутирует оригинал", () => {
    const original = { title: "Написать тесты", done: false };
    const toggled = toggleTask(original);

    expect(toggled).toEqual({ title: "Написать тесты", done: true });
    expect(original).toEqual({ title: "Написать тесты", done: false });
    expect(toggled).not.toBe(original);

    const toggledBack = toggleTask(toggled);
    expect(toggledBack).toEqual({ title: "Написать тесты", done: false });
  });
});

describe("addTask", () => {
  test("возвращает новый массив с добавленной задачей без мутации исходного", () => {
    const initial = [{ title: "Задача 1", done: false }];
    const updated = addTask(initial, "Задача 2");

    expect(updated).toEqual([
      { title: "Задача 1", done: false },
      { title: "Задача 2", done: false },
    ]);
    expect(initial).toEqual([{ title: "Задача 1", done: false }]);
    expect(updated).not.toBe(initial);
  });

  test("пробрасывает ошибку при невалидном title", () => {
    expect(() => addTask([], "")).toThrow("Название задачи обязательно");
  });
});

describe("removeTask", () => {
  test("удаляет задачу по title и не мутирует исходный массив", () => {
    const initial = [
      { title: "Задача 1", done: false },
      { title: "Задача 2", done: true },
    ];
    const result = removeTask(initial, "Задача 1");

    expect(result).toEqual([{ title: "Задача 2", done: true }]);
    expect(initial).toHaveLength(2);
    expect(result).not.toBe(initial);
  });
});

describe("findTask", () => {
  const tasks = [
    { title: "Первая", done: false },
    { title: "Вторая", done: true },
  ];

  test("находит существующую задачу по title", () => {
    expect(findTask(tasks, "Вторая")).toEqual({ title: "Вторая", done: true });
  });

  test("возвращает undefined, если задача не найдена", () => {
    expect(findTask(tasks, "Несуществующая")).toBeUndefined();
  });
});

describe("countActive", () => {
  test("считает количество невыполненных задач", () => {
    const tasks = [
      { title: "A", done: false },
      { title: "B", done: true },
      { title: "C", done: false },
    ];
    expect(countActive(tasks)).toBe(2);
    expect(countActive([])).toBe(0);
  });
});

describe("summarizeTasks", () => {
  test("формирует сводку по задачам (snapshot)", () => {
    const tasks = [
      { title: "Спроектировать API", done: true },
      { title: "Написать unit-тесты", done: false },
      { title: "Настроить CI", done: false },
    ];
    expect(summarizeTasks(tasks)).toMatchSnapshot();
  });
});

describe("loadTasks", () => {
  test("загружает названия через api.fetchTitles и преобразует в задачи", async () => {
    const mockApi = {
      fetchTitles: jest.fn().mockResolvedValue(["Задача A", "Задача B"]),
    };

    const tasks = await loadTasks(mockApi);

    expect(mockApi.fetchTitles).toHaveBeenCalledTimes(1);
    expect(tasks).toEqual([
      { title: "Задача A", done: false },
      { title: "Задача B", done: false },
    ]);
  });

  test("пробрасывает ошибку сети при сбое api.fetchTitles", async () => {
    const mockApi = {
      fetchTitles: jest.fn().mockRejectedValue(new Error("Network error")),
    };

    await expect(loadTasks(mockApi)).rejects.toThrow("Network error");
    expect(mockApi.fetchTitles).toHaveBeenCalledTimes(1);
  });
});

describe("scheduleAutosave", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("вызывает storage.save(tasks) только после истечения delay", () => {
    const mockStorage = { save: jest.fn() };
    const tasks = [{ title: "Автосохранение", done: false }];

    const timerId = scheduleAutosave(mockStorage, tasks, 1500);

    expect(timerId).toBeDefined();
    expect(mockStorage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1499);
    expect(mockStorage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(mockStorage.save).toHaveBeenCalledTimes(1);
    expect(mockStorage.save).toHaveBeenCalledWith(tasks);
  });

  test("использует задержку по умолчанию 1000 мс", () => {
    const mockStorage = { save: jest.fn() };
    const tasks = [{ title: "Default delay", done: true }];

    scheduleAutosave(mockStorage, tasks);

    jest.advanceTimersByTime(1000);
    expect(mockStorage.save).toHaveBeenCalledWith(tasks);
  });
});
