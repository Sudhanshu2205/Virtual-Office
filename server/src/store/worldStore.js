import {
  CONNECT_RADIUS,
  DISCONNECT_RADIUS,
  GRID_SIZE,
  MAX_CHAT_LENGTH,
  MAX_ROOM_HISTORY,
  SPAWN_POINTS,
  WORLD_HEIGHT,
  WORLD_PADDING,
  WORLD_WIDTH
} from "../../../shared/constants.js";
import { getAvatarPreset } from "../../../shared/avatars.js";
import { getStatusPreset } from "../../../shared/statuses.js";
import {
  createPairRoom,
  distanceBetween,
  shouldConnect,
  shouldDisconnect
} from "../utils/proximity.js";
import { SpatialHash } from "../utils/spatialHash.js";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function sanitizeDisplayName(displayName) {
  const normalized = String(displayName ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 18);

  if (normalized.length > 0) {
    return normalized;
  }

  return `Traveler-${Math.floor(Math.random() * 900 + 100)}`;
}

function createSpawnPosition() {
  const spawnPoint =
    SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)] ?? {
      x: WORLD_WIDTH / 2,
      y: WORLD_HEIGHT / 2
    };

  return {
    x: clamp(
      spawnPoint.x + Math.floor(Math.random() * 80 - 40),
      WORLD_PADDING,
      WORLD_WIDTH - WORLD_PADDING
    ),
    y: clamp(
      spawnPoint.y + Math.floor(Math.random() * 80 - 40),
      WORLD_PADDING,
      WORLD_HEIGHT - WORLD_PADDING
    )
  };
}

class WorldStore {
  constructor() {
    this.players = new Map();
    this.connections = new Map();
    this.roomMessages = new Map();
    this.spatialHash = new SpatialHash(GRID_SIZE);
  }

  hasPlayer(userId) {
    return this.players.has(userId);
  }

  getSocket(io, userId) {
    return io.sockets.sockets.get(userId) ?? null;
  }

  normalizePosition(position) {
    return {
      x: clamp(Number(position?.x) || WORLD_WIDTH / 2, WORLD_PADDING, WORLD_WIDTH - WORLD_PADDING),
      y: clamp(Number(position?.y) || WORLD_HEIGHT / 2, WORLD_PADDING, WORLD_HEIGHT - WORLD_PADDING)
    };
  }

  getPublicPlayer(player) {
    const status = getStatusPreset(player.statusId);

    return {
      userId: player.userId,
      displayName: player.displayName,
      avatarId: player.avatarId,
      avatarGlyph: player.avatarGlyph,
      color: player.color,
      accent: player.accent,
      position: player.position,
      statusId: status.id,
      statusLabel: status.label,
      statusColor: status.color,
      lastActiveAt: player.lastActiveAt
    };
  }

  getAllPlayers() {
    return Array.from(this.players.values()).map((player) => this.getPublicPlayer(player));
  }

  getRoomHistory(roomId) {
    return this.roomMessages.get(roomId) ?? [];
  }

  appendMessage(roomId, message) {
    const currentHistory = this.roomMessages.get(roomId) ?? [];
    const nextHistory = [...currentHistory, message].slice(-MAX_ROOM_HISTORY);

    this.roomMessages.set(roomId, nextHistory);
  }

  createBootstrapPayload(userId) {
    return {
      selfId: userId,
      players: this.getAllPlayers(),
      connectedUsers: this.getConnectionList(userId),
      world: {
        width: WORLD_WIDTH,
        height: WORLD_HEIGHT,
        connectRadius: CONNECT_RADIUS,
        disconnectRadius: DISCONNECT_RADIUS
      }
    };
  }

  addPlayer(socket, profile = {}) {
    const avatarPreset = getAvatarPreset(profile.avatarId);
    const statusPreset = getStatusPreset(profile.statusId);
    const player = {
      userId: socket.id,
      displayName: sanitizeDisplayName(profile.displayName),
      avatarId: avatarPreset.id,
      avatarGlyph: avatarPreset.glyph,
      color: avatarPreset.color,
      accent: avatarPreset.accent,
      position: this.normalizePosition(createSpawnPosition()),
      statusId: statusPreset.id,
      lastActiveAt: new Date().toISOString()
    };

    this.players.set(socket.id, player);
    this.connections.set(socket.id, new Set());
    this.spatialHash.insert(socket.id, player.position);

    return player;
  }

  removePlayer(userId, io) {
    if (!this.players.has(userId)) {
      return;
    }

    const connectedPeers = Array.from(this.connections.get(userId) ?? []);
    connectedPeers.forEach((peerId) => {
      this.disconnectPlayers(userId, peerId, io);
    });

    this.players.delete(userId);
    this.connections.delete(userId);
    this.spatialHash.remove(userId);
  }

  updatePlayerPosition(userId, nextPosition) {
    const player = this.players.get(userId);

    if (!player) {
      return null;
    }

    player.position = this.normalizePosition(nextPosition);
    player.lastActiveAt = new Date().toISOString();
    this.spatialHash.update(userId, player.position);

    return player;
  }

  updatePlayerStatus(userId, statusId) {
    const player = this.players.get(userId);

    if (!player) {
      return null;
    }

    player.statusId = getStatusPreset(statusId).id;
    player.lastActiveAt = new Date().toISOString();

    return player;
  }

  isPlayerOpenForProximity(userId) {
    const player = this.players.get(userId);

    if (!player) {
      return false;
    }

    return getStatusPreset(player.statusId).proximityMode === "open";
  }

  getConnectionList(userId) {
    const player = this.players.get(userId);

    if (!player) {
      return [];
    }

    return Array.from(this.connections.get(userId) ?? [])
      .map((peerId) => {
        const peer = this.players.get(peerId);

        if (!peer) {
          return null;
        }

        return {
          ...this.getPublicPlayer(peer),
          roomId: createPairRoom(userId, peerId),
          distance: Math.round(distanceBetween(player.position, peer.position))
        };
      })
      .filter(Boolean)
      .sort((left, right) => left.distance - right.distance);
  }

  emitProximityUpdate(userId, io) {
    io.to(userId).emit("proximity:update", {
      connectedUsers: this.getConnectionList(userId)
    });
  }

  connectPlayers(userId, peerId, io) {
    const primarySet = this.connections.get(userId);
    const secondarySet = this.connections.get(peerId);

    if (!primarySet || !secondarySet || primarySet.has(peerId)) {
      return;
    }

    primarySet.add(peerId);
    secondarySet.add(userId);

    const roomId = createPairRoom(userId, peerId);
    const primarySocket = this.getSocket(io, userId);
    const secondarySocket = this.getSocket(io, peerId);

    primarySocket?.join(roomId);
    secondarySocket?.join(roomId);

    const history = this.getRoomHistory(roomId);

    if (history.length > 0) {
      io.to(userId).emit("chat:history", { roomId, messages: history });
      io.to(peerId).emit("chat:history", { roomId, messages: history });
    }

    this.emitProximityUpdate(userId, io);
    this.emitProximityUpdate(peerId, io);
  }

  disconnectPlayers(userId, peerId, io) {
    const primarySet = this.connections.get(userId);
    const secondarySet = this.connections.get(peerId);

    if (!primarySet?.has(peerId)) {
      return;
    }

    primarySet.delete(peerId);
    secondarySet?.delete(userId);

    const roomId = createPairRoom(userId, peerId);
    const primarySocket = this.getSocket(io, userId);
    const secondarySocket = this.getSocket(io, peerId);

    primarySocket?.leave(roomId);
    secondarySocket?.leave(roomId);

    this.emitProximityUpdate(userId, io);
    this.emitProximityUpdate(peerId, io);
  }

  evaluateConnectionsFor(userId, io) {
    const player = this.players.get(userId);

    if (!player) {
      return;
    }

    const nearbyCandidates = this.spatialHash.query(player.position);
    nearbyCandidates.delete(userId);

    const activeConnections = this.connections.get(userId) ?? new Set();
    const peersToCheck = new Set([...nearbyCandidates, ...activeConnections]);

    peersToCheck.forEach((peerId) => {
      const peer = this.players.get(peerId);

      if (!peer) {
        this.disconnectPlayers(userId, peerId, io);
        return;
      }

      const currentDistance = distanceBetween(player.position, peer.position);
      const isConnected = activeConnections.has(peerId);
      const bothAvailable =
        this.isPlayerOpenForProximity(userId) && this.isPlayerOpenForProximity(peerId);

      if (!isConnected && bothAvailable && shouldConnect(currentDistance)) {
        this.connectPlayers(userId, peerId, io);
      }

      if (isConnected && (!bothAvailable || shouldDisconnect(currentDistance))) {
        this.disconnectPlayers(userId, peerId, io);
      }
    });
  }

  createChatMessage(userId, roomId, text) {
    const sender = this.players.get(userId);

    if (!sender) {
      return null;
    }

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      roomId,
      senderId: userId,
      senderName: sender.displayName,
      text: String(text ?? "").trim().slice(0, MAX_CHAT_LENGTH),
      sentAt: new Date().toISOString()
    };
  }
}

export const worldStore = new WorldStore();
