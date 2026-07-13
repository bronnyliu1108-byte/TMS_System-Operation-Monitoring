const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 5173);
const root = __dirname;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function send(res, status, body, type) {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const requested = path.join(root, urlPath === "/" ? "index.html" : urlPath);
    const target = requested.startsWith(root) && fs.existsSync(requested) && fs.statSync(requested).isFile()
      ? requested
      : path.join(root, "index.html");

    fs.readFile(target, (error, data) => {
      if (error) {
        send(res, 500, "Server error", "text/plain; charset=utf-8");
        return;
      }
      send(res, 200, data, types[path.extname(target)] || "text/plain; charset=utf-8");
    });
  })
  .listen(port, () => {
    console.log(`TMS monitoring demo running at http://localhost:${port}/system-monitoring/driver`);
  });
