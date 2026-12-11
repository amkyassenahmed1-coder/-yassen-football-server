constructor(ctx, env) {
    this.ctx = ctx;
    this.sessions = new Set();
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("YASSEN FO
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response("YASSEN FOOTBALL 2027 ONLINE ⚽");
    }

    if (url.pathname.startsWith("/room/")) {
      const room = url.pathname.split("/")[2];

      if (!room || !/^[A-Z0-9]{4,12}$/