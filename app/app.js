const fs = require("fs");
const os = require("os");
const path = require("path");

const VERSION = process.env.APP_VERSION || "dev";
const TITLE = process.env.APP_TITLE || "Cats vs Dogs";
const INDEX = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");

const votes = { cats: 0, dogs: 0 };
const requests = {};

function count(route, status) {
  const key = `${route}|${status}`;
  requests[key] = (requests[key] || 0) + 1;
}

function metrics() {
  const lines = [
    "# HELP catsdogs_http_requests_total HTTP requests by route and status",
    "# TYPE catsdogs_http_requests_total counter",
  ];
  for (const [key, value] of Object.entries(requests)) {
    const [route, status] = key.split("|");
    lines.push(`catsdogs_http_requests_total{route="${route}",status="${status}"} ${value}`);
  }
  lines.push("# HELP catsdogs_votes_total Votes by animal", "# TYPE catsdogs_votes_total counter");
  for (const animal of Object.keys(votes)) {
    lines.push(`catsdogs_votes_total{animal="${animal}"} ${votes[animal]}`);
  }
  return lines.join("\n") + "\n";
}

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

function page() {
  return INDEX.replaceAll("{{TITLE}}", TITLE)
    .replace("{{VERSION}}", VERSION)
    .replace("{{POD}}", os.hostname())
    .replace("{{DB}}", process.env.DB_USER ? `connected as ${process.env.DB_USER}` : "not configured")
    .replace("{{CATS}}", votes.cats)
    .replace("{{DOGS}}", votes.dogs)
    .replace("{{TOTAL}}", votes.cats + votes.dogs);
}

function handler(req, res) {
  const route = req.url.split("?")[0];

  if (route === "/" && req.method === "GET") {
    count("/", 200);
    return send(res, 200, "text/html", page());
  }

  if (route.startsWith("/vote/") && req.method === "POST") {
    const animal = route.slice(6);
    if (!(animal in votes)) {
      count("/vote", 400);
      return send(res, 400, "application/json", JSON.stringify({ error: "unknown animal" }));
    }
    votes[animal] += 1;
    count("/vote", 200);
    return send(res, 200, "application/json", JSON.stringify(votes));
  }

  if (route === "/api/votes") {
    count("/api/votes", 200);
    return send(res, 200, "application/json", JSON.stringify(votes));
  }

  if (route === "/health") {
    count("/health", 200);
    return send(res, 200, "application/json", JSON.stringify({ status: "ok", version: VERSION, pod: os.hostname() }));
  }

  if (route === "/metrics") {
    return send(res, 200, "text/plain; version=0.0.4", metrics());
  }

  count("other", 404);
  send(res, 404, "application/json", JSON.stringify({ error: "not found" }));
}

module.exports = { handler, votes };
