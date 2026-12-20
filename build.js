const fs = require("node:fs");
fs.mkdirSync("dist", { recursive: true });
fs.cpSync("public", "dist/public", { recursive: true });
fs.copyFileSync("server.js", "dist/server.js");
console.log(
  "Build ready. Run node dist/server.js to start the packaged server.",
);
