const icons = {
  wallet:
    "M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v15a2 2 0 0 0 2 2h15v-6M21 10h-5a3 3 0 0 0 0 6h5z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M4 6h16M4 12h16M4 18h16",
  chart: "M4 20v-6m7 6V4m7 16V9",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
  user: "M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  plus: "M4 12h16M12 4v16",
  eye: "M2 12Q12 -4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  Food: "M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-6 4-5 11h5",
  Transport: "M3 17v-6l3-6h12l3 6v6H3Zm0-6h18M6 14h1m10 0h1M5 17v3m14-3v3",
  Shopping: "M4 7h16l1 14H3ZM9 10V6a3 3 0 0 1 6 0v4",
  Bills: "M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 5h4",
  Education: "M2 9l10-5 10 5-10 5ZM6 12v5q6 4 12 0v-5M22 9v7",
  Health: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
  Other: "M3 4h18v16H3ZM3 10h18",
  edit: "M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4",
  delete: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};
function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
    icons[key] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
let masked = false;
const byId = (id) => document.getElementById(id);
const palette = [
  "#fc8860",
  "#5397f6",
  "#a17afb",
  "#ecb839",
  "#16b690",
  "#eb829c",
  "#8997a4",
];
const color = (name) => palette[categories.indexOf(name)];
const money = (n) =>
  masked
    ? "••••"
    : "Rs " +
      n.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
const today = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
const form = byId("entry"),
  editor = byId("editor"),
  filter = byId("filter"),
  search = byId("search"),
  month = byId("month");
let rows = [],
  editing = null;
for (const name of categories) {
  filter.add(new Option(name, name));
  form.elements.category.add(new Option(name, name));
}
async function request(method = "GET", item, id) {
  const response = await fetch("/api/expenses" + (id ? "/" + id : ""), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  rows = data;
  render();
}
function element(tag, text, cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
}
function render() {
  const visible = filterExpenses(rows, filter.value)
    .filter(
      (row) =>
        row.date.startsWith(month.value) &&
        row.title.toLowerCase().includes(search.value.trim().toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = calculateTotalExpense(visible);
  byId("total").textContent = money(total);
  byId("count").textContent =
    visible.length + (visible.length === 1 ? " expense" : " expenses");
  byId("average").textContent = "Avg. " + money(total / (visible.length || 1));
  byId("number").textContent = new Set(visible.map((r) => r.category)).size;
  drawBars(visible);
  const legend = byId("legend");
  legend.replaceChildren();
  let offset = 0;
  const slices = [];
  for (const category of categories) {
    const amount = calculateTotalExpense(filterExpenses(visible, category));
    if (!amount) continue;
    const end = offset + (amount / total) * 100;
    slices.push(color(category) + " " + offset + "% " + end + "%");
    offset = end;
    const line = element("div", "", "line");
    line.style.setProperty("--dot", color(category));
    line.append(
      element("span", category),
      element("b", masked ? "•••" : Math.round((amount / total) * 100) + "%"),
    );
    line.title = money(amount);
    legend.append(line);
  }
  byId("ring").style.background = slices.length
    ? "conic-gradient(" + slices.join(",") + ")"
    : "#eaf0ec";
  if (!total) legend.textContent = "Your category breakdown will appear here.";
  const list = byId("list");
  list.replaceChildren();
  for (const row of visible) {
    const record = element("div", "", "row");
    const tag = element("span", row.category, "tag");
    tag.style.setProperty("--dot", color(row.category));
    const actions = element("div", "", "actions");
    const edit = element("button", "Edit", "light"),
      remove = element("button", "Delete", "danger");
    for (const button of [edit, remove]) {
      button.title = button.textContent;
      button.setAttribute("aria-label", button.title);
      button.innerHTML = icon(button.title.toLowerCase());
    }
    edit.onclick = () => openEditor(row);
    remove.onclick = async () => {
      if (!confirm("Delete “" + row.title + "” for " + money(row.amount) + "?"))
        return;
      try {
        await request("DELETE", undefined, row.id);
        notice("Expense deleted.");
      } catch (e) {
        notice(e.message);
      }
    };
    actions.append(edit, remove);
    record.append(
      element("strong", row.title),
      tag,
      element(
        "span",
        new Date(row.date + "T00:00:00").toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      ),
      element("strong", money(row.amount)),
      actions,
    );
    const tile = element("i", "", "tile");
    tile.innerHTML = icon(row.category);
    record.style.setProperty("--dot", color(row.category));
    record.firstChild.prepend(tile);
    list.append(record);
  }
  byId("empty").hidden = visible.length > 0;
  byId("message").textContent = rows.length
    ? "No matching expenses"
    : "No expenses yet";
  byId("hint").textContent = rows.length
    ? "Try resetting your filters."
    : "Add your first expense or try the dashboard with sample data.";
  byId("demo").hidden = rows.length > 0;
}
function reset() {
  search.value = "";
  month.value = "";
  filter.value = "All";
  render();
}
function notice(message) {
  byId("status").textContent = message;
}
function openEditor(row) {
  editing = row?.id;
  form.reset();
  byId("title").textContent = editing ? "Edit expense" : "Add expense";
  byId("error").textContent = "";
  form.elements.date.value = today();
  if (row)
    for (const key of ["title", "amount", "category", "date"])
      form.elements[key].value = row[key];
  editor.showModal();
}
form.onsubmit = async (event) => {
  event.preventDefault();
  const item = Object.fromEntries(new FormData(form));
  item.amount = Number(item.amount);
  byId("save").disabled = true;
  try {
    await request(editing ? "PUT" : "POST", item, editing);
    editor.close();
    reset();
    notice(editing ? "Changes saved." : "Expense added.");
  } catch (e) {
    byId("error").textContent = e.message;
  } finally {
    byId("save").disabled = false;
  }
};
byId("demo").onclick = async () => {
  byId("demo").disabled = true;
  try {
    const samples = [
      ["Campus lunch", 450, "Food", 0],
      ["Fuel", 2500, "Transport", 1],
      ["Course books", 1800, "Education", 3],
      ["Internet bill", 3200, "Bills", 5],
      ["Groceries", 1450, "Shopping", 6],
    ];
    for (const [title, amount, category, days] of samples)
      await request("POST", {
        title,
        amount,
        category,
        date: shiftDate(today(), -days),
      });
    reset();
    notice("Sample expenses added. You can edit or delete each one.");
  } catch (e) {
    notice(e.message);
  } finally {
    byId("demo").disabled = false;
  }
};
byId("cancel").onclick = () => editor.close();
byId("add").onclick = () => openEditor();
byId("reset").onclick = reset;
for (const input of [month, filter, search]) input.oninput = render;
init();
request().catch((e) =>
  notice("Unable to load expenses. Start the server and refresh. " + e.message),
);
function shiftDate(day, step) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + step);
  return date.toISOString().slice(0, 10);
}
function drawBars(visible) {
  const count = Number(byId("period").value);
  const monthly = count === 6;
  const end =
    month.value && month.value !== today().slice(0, 7)
      ? new Date(
          Date.UTC(
            ...[
              Number(month.value.slice(0, 4)),
              Number(month.value.slice(5)),
              0,
            ],
          ),
        )
          .toISOString()
          .slice(0, 10)
      : today();
  const bars = byId("bars");
  bars.replaceChildren();
  const values = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(end + "T00:00:00Z");
    if (monthly) {
      date.setUTCDate(1);
      date.setUTCMonth(date.getUTCMonth() - i);
    } else date.setUTCDate(date.getUTCDate() - i);
    const key = date.toISOString().slice(0, monthly ? 7 : 10);
    const label = date.toLocaleDateString("en-US", {
      timeZone: "UTC",
      ...(monthly
        ? { month: "short" }
        : count === 14
          ? { day: "numeric" }
          : { weekday: "short" }),
    });
    values.push({
      key,
      label,
      value: calculateTotalExpense(
        visible.filter((r) => r.date.startsWith(key)),
      ),
    });
  }
  const peak = Math.max(...values.map((v) => v.value));
  const max = peak ? Math.ceil(peak / 4) * 4 : 1000;
  const axis = element("div", "", "axis");
  for (let n = 4; n >= 0; n--) {
    const amount = (max * n) / 4;
    axis.append(
      element(
        "span",
        masked
          ? "–"
          : Intl.NumberFormat("en", {
              notation: "compact",
              maximumFractionDigits: 1,
            }).format(amount),
      ),
    );
  }
  bars.append(axis);
  for (const entry of values) {
    const bar = element("div", "", "bar");
    const fill = element("div", "", entry.value === peak && peak ? "peak" : "");
    fill.style.height = (100 * entry.value) / max + "%";
    bar.tabIndex = 0;
    bar.dataset.tip = entry.key + " · " + money(entry.value);
    bar.setAttribute("aria-label", bar.dataset.tip);
    bar.append(fill, element("span", entry.label));
    bars.append(bar);
  }
}
function init() {
  byId("today").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  for (let i = 0; i < 44; i++) {
    const x = 780 + i * 5;
    const scale = 0.28 + 0.8 * Math.sin(i * 13) ** 2 * (i / 44);
    byId("trees").insertAdjacentHTML(
      "beforeend",
      '<use href="#tree" transform="translate(' +
        x +
        " " +
        (195 - (x - 780) * 0.34 - 39 * scale) +
        ") scale(" +
        scale +
        ')"/>',
    );
  }
  byId("period").onchange = render;
  byId("privacy").onclick = () => {
    masked = !masked;
    byId("privacy").title = masked ? "Show amounts" : "Hide amounts";
    byId("privacy").setAttribute("aria-label", byId("privacy").title);
    byId("privacy").classList.toggle("masked", masked);
    render();
  };
  const theme = byId("theme");
  function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    theme.querySelector("span").textContent = dark ? "Light mode" : "Dark mode";
  }
  applyTheme(localStorage.getItem("theme") === "dark");
  theme.onclick = () => {
    const dark = !document.body.classList.contains("dark");
    applyTheme(dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  };
  document.querySelectorAll("nav button").forEach(
    (btn) =>
      (btn.onclick = () => {
        document.querySelector("nav .active").classList.remove("active");
        btn.classList.add("active");
        byId("page").textContent = btn.textContent;
        document.body.dataset.view = btn.id;
        reset();
        window.scrollTo(0, 0);
      }),
  );
}
