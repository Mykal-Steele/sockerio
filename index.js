const express = require("express");
const app = express();
const server = require("http").createServer(app);
const io = require("socket.io")(server, { cors: { origin: "*" } });
const PORT = 3000;

app.use(express.json());
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/h", (req, res) => {
  const { socketId } = req.body;
  console.log("API called with socketId:", socketId);
  const socket = io.sockets.sockets.get(socketId);
  if (socket) {
    socket.broadcast.emit("message", { id: "Server", message: "Hello api" });
  }
  res.send({});
});

io.on("connection", (socket) => {
  console.log("A new client connected: " + socket.id);

  socket.on("setName", (name) => {
    socket.name = name;
    console.log(`${socket.name} has connected`);
    socket.broadcast.emit("announcement", `${socket.name} has joined`);
  });

  socket.on("message", (msg) => {
    console.log(`Message from ${socket.name}: ${msg}`);
    // Broadcast to others
    socket.broadcast.emit("message", { id: socket.name, message: msg });
  });

  socket.on("disconnect", () => {
    console.log(`${socket.name} disconnected`);
    socket.broadcast.emit("announcement", `${socket.name} has left`);
  });
});

server.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
