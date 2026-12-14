const http = require("http");
const { handler } = require("./app");

const PORT = process.env.PORT || 3000;

http.createServer(handler).listen(PORT, () => {
  console.log(`cats-vs-dogs listening on ${PORT}`);
});
