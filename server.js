const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const {
  addExpense,
  updateExpense,
  deleteExpense,
} = require("./public/expenses");
const data = path.join(__dirname, "data");
fs.mkdirSync(data, { recursive: true });
const assets = new Map([
  ["/", "text/html"],
  ["/style.css", "text/css"],
  ["/expenses.js", "text/javascript"],
  ["/app.js", "text/javascript"],
]);
function serverError(message, status = 400) {
  return Object.assign(Error(message), { status });
}
const server = http.createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  res.setHeader("X-Content-Type-Options", "nosniff");
  function send(status, value) {
    res.writeHead(status);
    res.end(JSON.stringify(value));
  }
  try {
    const route = req.url.split("?")[0];
    if (req.method === "GET" && assets.has(route)) {
      const file = route === "/" ? "index.html" : route.slice(1);
      const content = fs.readFileSync(path.join(__dirname, "public", file));
      res.setHeader("Content-Type", assets.get(route) + "; charset=utf-8");
      return res.end(content);
    }
    const match = route.match(/^\/api\/expenses(?:\/([a-f0-9-]{36}))?$/);
    if (!match) return send(404, { error: "Route not found" });
    const id = match[1];
    let key = (req.headers.cookie || "").match(
      /(?:^|; *)ledger=([a-f0-9-]{36})(?:;|$)/,
    )?.[1];
    if (!key) {
      if (req.method !== "GET")
        throw serverError("Enable cookies and refresh the page.");
      key = randomUUID();
      res.setHeader(
        "Set-Cookie",
        "ledger=" +
          key +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000",
      );
    }
    const file = path.join(data, key + ".json");
    if (
      req.method !== "GET" &&
      req.headers["content-type"] !== "application/json"
    )
      throw serverError("JSON required", 415);
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) throw serverError("Request too large", 413);
    }
    let item;
    if (body) {
      try {
        item = JSON.parse(body);
      } catch {
        throw serverError("Invalid JSON");
      }
    }
    const rows = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : [];
    if (req.method === "GET" && !id) return send(200, rows);
    let next;
    try {
      if (req.method === "POST" && !id)
        next = addExpense(rows, item, randomUUID());
      else if (req.method === "PUT" && id) next = updateExpense(rows, id, item);
      else if (req.method === "DELETE" && id) next = deleteExpense(rows, id);
      else return send(405, { error: "Unsupported method" });
    } catch (error) {
      throw serverError(error.message);
    }
    fs.writeFileSync(file + ".tmp", JSON.stringify(next));
    fs.renameSync(file + ".tmp", file);
    send(req.method === "POST" ? 201 : 200, next);
  } catch (error) {
    if (!error.status) console.error(error);
    send(error.status || 500, {
      error: error.status ? error.message : "Could not access local storage.",
    });
  }
});
const port = Number(process.env.PORT || 3000);
server.listen(
  port,
  process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1"),
  () => console.log("Expense Tracker running at http://localhost:" + port),
);
