import { MAX_CHAT_LENGTH } from "../../../shared/constants.js";
import { worldStore } from "../store/worldStore.js";

function normalizeMessage(message) {
  return String(message ?? "").trim().slice(0, MAX_CHAT_LENGTH);
}

export function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    socket.on("player:join", (profile, acknowledge) => {
      if (worldStore.hasPlayer(socket.id)) {
        acknowledge?.({ ok: true, alreadyJoined: true });
        return;
      }

      const player = worldStore.addPlayer(socket, profile);

      socket.emit("world:bootstrap", worldStore.createBootstrapPayload(socket.id));
      socket.broadcast.emit("player:joined", {
        player: worldStore.getPublicPlayer(player)
      });

      worldStore.evaluateConnectionsFor(socket.id, io);
      worldStore.emitProximityUpdate(socket.id, io);

      acknowledge?.({ ok: true, player: worldStore.getPublicPlayer(player) });
    });

    socket.on("player:move", (payload) => {
      const player = worldStore.updatePlayerPosition(socket.id, payload?.position);

      if (!player) {
        return;
      }

      socket.broadcast.emit("player:moved", {
        playerId: socket.id,
        position: player.position
      });

      worldStore.evaluateConnectionsFor(socket.id, io);
    });

    socket.on("player:status", (payload, acknowledge) => {
      const player = worldStore.updatePlayerStatus(socket.id, payload?.statusId);

      if (!player) {
        acknowledge?.({ ok: false, error: "Player session is not ready yet." });
        return;
      }

      io.emit("player:updated", {
        player: worldStore.getPublicPlayer(player)
      });

      worldStore.evaluateConnectionsFor(socket.id, io);
      worldStore.emitProximityUpdate(socket.id, io);

      acknowledge?.({ ok: true, player: worldStore.getPublicPlayer(player) });
    });

    socket.on("chat:send", (payload, acknowledge) => {
      const normalizedMessage = normalizeMessage(payload?.text);
      const roomId = String(payload?.roomId ?? "");

      if (!normalizedMessage) {
        acknowledge?.({ ok: false, error: "Messages cannot be empty." });
        return;
      }

      if (!roomId || !socket.rooms.has(roomId)) {
        acknowledge?.({
          ok: false,
          error: "You need to be close enough to someone before chatting."
        });
        return;
      }

      const message = worldStore.createChatMessage(socket.id, roomId, normalizedMessage);

      if (!message) {
        acknowledge?.({ ok: false, error: "Player session is not ready yet." });
        return;
      }

      worldStore.appendMessage(roomId, message);
      io.to(roomId).emit("chat:message", message);

      acknowledge?.({ ok: true });
    });

    socket.on("disconnect", () => {
      if (!worldStore.hasPlayer(socket.id)) {
        return;
      }

      worldStore.removePlayer(socket.id, io);
      socket.broadcast.emit("player:left", { playerId: socket.id });
    });
  });
}
