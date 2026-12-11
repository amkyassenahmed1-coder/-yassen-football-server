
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
        return Response.json(
          { error: "Room ID required" },
          { status: 400 }
        );
      }

      const id = env.MATCH_ROOM.idFromName(roomId);
      const room = env.MATCH_ROOM.get(id);

      return room.fetch(request);
    }

    return Response.json(
      { error: "Not Found" },
      { status: 404 }
    );
  }
};

export class MatchRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return Response.json({
        room: "YASSEN FOOTBALL 2027",
        status: "READY"
      });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];

    this.ctx.acceptWebSocket(server);

    server.send(JSON.stringify({
      type: "CONNECTED",
      message: "Welcome to YASSEN FOOTBALL 2027"
    }));

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }

  webSocketMessage(sender, message) {
    for (const player of this.ctx.getWebSockets()) {
      if (player !== sender) {
        try {
          player.send(message);
        } catch {}
      }
    }
  }

  webSocketClose(ws, code, reason) {
    ws.close(code, reason);
  }

  webSocketError(ws, error) {
    ws.close(1011, "Connection error");
  }
}
