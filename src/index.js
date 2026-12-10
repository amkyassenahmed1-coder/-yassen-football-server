export class MatchRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.sessions = new Set();
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("YASSEN FOOTBALL MATCH ROOM ⚽");
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    server.accept();
    this.sessions.add(server);

    server.addEventListener("message", event => {
      for (const socket of this.sessions) {
        if (socket !== server) {
          socket.send(event.data);
        }
      }
    });

    server.addEventListener("close", () => {
      this.sessions.delete(server);
    });

    return new Response(null, {
      status: 101,
      webSocket: client
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response("YASSEN FOOTBALL 2027 ONLINE ⚽");
    }

    if (url.pathname.startsWith("/room/")) {
      const room = url.pathname.split("/")[2];

      if (!room || !/^[A-Z0-9]{4,12}$/i.test(room)) {
        return new Response("Invalid room code", { status: 400 });
      }

      const id = env.MATCH_ROOM.idFromName(room);
      return env.MATCH_ROOM.get(id).fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  }
};