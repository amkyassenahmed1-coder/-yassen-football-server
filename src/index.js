
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return Response.json({
        game: "YASSEN FOOTBALL 2027",
        status: "ONLINE",
        server: "READY"
      });
    }

    if (url.pathname.startsWith("/room/")) {
      const roomId = url.pathname.split("/")[2];

      if (!roomId) {
        return Response.json({ error: "Room ID required" }, { status: 400 });
      }

      const id = env.MATCH_ROOM.idFromName(roomId);
      const room = env.MATCH_ROOM.get(id);

      return room.fetch(request);
    }

    return Response.json({ error: "Not Found" }, { status: 404 });
  }
};

export class MatchRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.players = new Set();
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return Response.json({
        room: "YASSEN FOOTBALL",
        status: "READY"
      });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    server.accept();
    this.players.add(server);

    server.send(JSON.stringify({
      type: "CONNECTED",
      message: "Welcome to YASSEN FOOTBALL 2027"
    }));

    server.addEventListener("message", event => {
      for (const player of this.players) {
        if (player !== server) {
          try {
            player.send(event.data);
          } catch (error) {
            this.players.delete(player);
          }
        }
      }
    });

    server.addEventListener("close", () => {
      this.players.delete(server);
    });

    server.addEventListener("error", () => {
      this.players.delete(server);
    });

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }
}
