const {
  addExpense,
  updateExpense,
  deleteExpense,
  calculateTotalExpense,
  filterExpenses,
  validateExpense,
} = require("./public/expenses");
const lunch = {
  title: "Lunch",
  amount: 450,
  date: "2026-12-20",
  category: "Food",
};
const ride = {
  title: "Bus",
  amount: 80,
  date: "2026-12-19",
  category: "Transport",
};
const rows = [
  { ...lunch, id: "a" },
  { ...ride, id: "b" },
];
test("add a new expense", () =>
  expect(addExpense(rows, lunch, "c")).toHaveLength(3));
test("add one paisa to an empty list", () =>
  expect(addExpense([], { ...ride, amount: 0.01 }, "a")[0].amount).toBe(0.01));
test("reject negative amounts", () =>
  expect(() => addExpense([], { ...ride, amount: -1 }, "a")).toThrow());
test("update a title", () =>
  expect(updateExpense(rows, "a", { ...lunch, title: "Dinner" })[0].title).toBe(
    "Dinner",
  ));
test("update to minimum amount", () =>
  expect(updateExpense(rows, "a", { ...lunch, amount: 0.01 })[0].amount).toBe(
    0.01,
  ));
test("reject unknown update ID", () =>
  expect(() => updateExpense(rows, "x", ride)).toThrow());
test("delete an expense", () =>
  expect(deleteExpense(rows, "a")).toEqual([rows[1]]));
test("delete last expense", () =>
  expect(deleteExpense([rows[0]], "a")).toEqual([]));
test("reject missing delete ID", () =>
  expect(() => deleteExpense(rows, "c")).toThrow());
test("total both expenses", () =>
  expect(calculateTotalExpense(rows)).toBe(530));
test("empty total is zero", () => expect(calculateTotalExpense([])).toBe(0));
test("reject corrupt totals", () =>
  expect(() => calculateTotalExpense([{ ...ride, amount: "bad" }])).toThrow());
test("filter food", () =>
  expect(filterExpenses(rows, "Food")).toEqual([rows[0]]));
test("no category matches", () =>
  expect(filterExpenses(rows, "Bills")).toEqual([]));
test("reject invalid filter type", () =>
  expect(() => filterExpenses(rows, 42)).toThrow());
test("trim title", () =>
  expect(validateExpense({ ...ride, title: "  Bus " }).title).toBe("Bus"));
test("accept leap day", () =>
  expect(validateExpense({ ...ride, date: "2024-02-29" }).date).toBe(
    "2024-02-29",
  ));
test("reject impossible date", () =>
  expect(() => validateExpense({ ...ride, date: "2026-02-29" })).toThrow());
