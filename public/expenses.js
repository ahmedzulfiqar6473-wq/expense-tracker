const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Education",
  "Health",
  "Other",
];
function validateExpense(item) {
  if (
    typeof item?.title !== "string" ||
    !item.title.trim() ||
    item.title.trim().length > 60
  )
    throw Error("Enter a title of 1–60 characters.");
  if (!categories.includes(item.category))
    throw Error("Choose a valid category.");
  if (
    typeof item.amount !== "number" ||
    !/^\d{1,9}(\.\d{1,2})?$/.test(String(item.amount)) ||
    item.amount <= 0
  )
    throw Error(
      "Enter a positive amount up to 999,999,999.99 with at most two decimals.",
    );
  if (
    typeof item.date !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(item.date) ||
    item.date < "1900-01-01" ||
    !Number.isFinite(Date.parse(item.date)) ||
    new Date(item.date).toISOString().slice(0, 10) !== item.date
  )
    throw Error("Choose a valid date from 1900 onward.");
  return {
    title: item.title.trim(),
    category: item.category,
    amount: item.amount,
    date: item.date,
  };
}
function addExpense(rows, item, id) {
  if (!id || rows.some((row) => row.id === id))
    throw Error("Invalid or duplicate ID.");
  return [{ ...validateExpense(item), id }, ...rows];
}
function findIndexById(rows, id) {
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0) throw Error("Expense not found. Refresh and try again.");
  return index;
}
function updateExpense(rows, id, item) {
  const next = rows.slice();
  next[findIndexById(rows, id)] = { ...validateExpense(item), id };
  return next;
}
function deleteExpense(rows, id) {
  const next = rows.slice();
  next.splice(findIndexById(rows, id), 1);
  return next;
}
function calculateTotalExpense(rows) {
  return (
    rows.reduce(
      (sum, row) => sum + Math.round(validateExpense(row).amount * 100),
      0,
    ) / 100
  );
}
function filterExpenses(rows, category) {
  if (category === "All") return rows.slice();
  if (!categories.includes(category)) throw Error("Invalid category.");
  return rows.filter((row) => row.category === category);
}
if (typeof module !== "undefined")
  module.exports = {
    categories,
    validateExpense,
    addExpense,
    updateExpense,
    deleteExpense,
    calculateTotalExpense,
    filterExpenses,
  };
