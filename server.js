
const http = require("http");
const { WebSocketServer } = require("ws");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("YASSEN FOOTBALL SERVER ONLINE ⚽");
});

const wss = new WebSocketServer({ server });
const rooms = new Map();

wss.on("connection", (socket) => {
  socket.on("message", (data) => {
    try {
      const msg = JSON.parse(data);

      if (msg.type === "create") {
        const code = Math.random().toString(36).slice(2, 8).toUpperCase();
        rooms.set(code, [socket]);
        socket.room = code;
        socket.send(JSON.stringify({ type: "created", code }));
      }

      if (msg.type === "join") {
        const players = rooms.get(msg.code);

        if (!players || players.length >= 2) {
          socket.send(JSON.stringify({ type: "error", message: "Room unavailable" }));
          return;
        }

        players.push(socket);
        socket.room = msg.code;
        players.forEach(p => p.send(JSON.stringify({ type: "ready" })));
      }

      if (msg.type === "game" && socket.room) {
        const players = rooms.get(socket.room) || [];
        players.forEach(p => {
          if (p !== socket && p.readyState === 1) {
            p.send(JSON.stringify(msg));
          }
        });
      }
    } catch (e) {
      socket.send(JSON.stringify({ type: "error" }));
    }
  });

  socket.on("close", () => {
    if (socket.room) {
      const players = rooms.get(socket.room) || [];
      rooms.set(socket.room, players.filter(p => p !== socket));
      if (rooms.get(socket.room).length === 0) rooms.delete(socket.room);
    }
  });
});

server.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("YASSEN FOOTBALL ONLINE");
});
