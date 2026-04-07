function indexPlayers(players) {
  return players.reduce((accumulator, player) => {
    accumulator[player.userId] = player;
    return accumulator;
  }, {});
}

function sortConnections(connections) {
  return [...connections].sort((left, right) => left.distance - right.distance);
}

function resolveSelectedPeer(currentPeerId, connections) {
  if (connections.some((connection) => connection.userId === currentPeerId)) {
    return currentPeerId;
  }

  return connections[0]?.userId ?? null;
}

function mergeMessages(currentMessages = [], incomingMessages = []) {
  const messageMap = new Map(
    [...currentMessages, ...incomingMessages].map((message) => [message.id, message])
  );

  return Array.from(messageMap.values()).sort(
    (left, right) => new Date(left.sentAt).getTime() - new Date(right.sentAt).getTime()
  );
}

export function createInitialSession() {
  return {
    connectionStatus: "idle",
    selfId: null,
    world: {
      width: 1800,
      height: 1100,
      connectRadius: 120,
      disconnectRadius: 140
    },
    players: {},
    connectedUsers: [],
    selectedPeerId: null,
    messagesByRoom: {},
    error: null
  };
}

export function sessionReducer(state, action) {
  switch (action.type) {
    case "socket:connecting":
      return {
        ...state,
        connectionStatus: "connecting",
        error: null
      };

    case "world:bootstrap": {
      const connectedUsers = sortConnections(action.payload.connectedUsers ?? []);

      return {
        ...state,
        connectionStatus: "connected",
        selfId: action.payload.selfId,
        world: action.payload.world,
        players: indexPlayers(action.payload.players ?? []),
        connectedUsers,
        selectedPeerId: resolveSelectedPeer(state.selectedPeerId, connectedUsers),
        error: null
      };
    }

    case "player:joined":
      return {
        ...state,
        players: {
          ...state.players,
          [action.payload.userId]: action.payload
        }
      };

    case "player:updated":
      if (!state.players[action.payload.userId]) {
        return state;
      }

      return {
        ...state,
        players: {
          ...state.players,
          [action.payload.userId]: {
            ...state.players[action.payload.userId],
            ...action.payload
          }
        }
      };

    case "player:moved":
      if (!state.players[action.payload.playerId]) {
        return state;
      }

      return {
        ...state,
        players: {
          ...state.players,
          [action.payload.playerId]: {
            ...state.players[action.payload.playerId],
            position: action.payload.position
          }
        }
      };

    case "local:move":
      if (!state.selfId || !state.players[state.selfId]) {
        return state;
      }

      return {
        ...state,
        players: {
          ...state.players,
          [state.selfId]: {
            ...state.players[state.selfId],
            position: action.payload
          }
        }
      };

    case "player:left": {
      const nextPlayers = { ...state.players };
      delete nextPlayers[action.payload];

      const connectedUsers = state.connectedUsers.filter(
        (connection) => connection.userId !== action.payload
      );

      return {
        ...state,
        players: nextPlayers,
        connectedUsers,
        selectedPeerId: resolveSelectedPeer(state.selectedPeerId, connectedUsers)
      };
    }

    case "proximity:update": {
      const connectedUsers = sortConnections(action.payload.connectedUsers ?? []);

      return {
        ...state,
        connectedUsers,
        selectedPeerId: resolveSelectedPeer(state.selectedPeerId, connectedUsers)
      };
    }

    case "selection:setPeer":
      return {
        ...state,
        selectedPeerId: action.payload
      };

    case "chat:history": {
      const roomId = action.payload.roomId;

      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: mergeMessages(state.messagesByRoom[roomId], action.payload.messages)
        }
      };
    }

    case "chat:message": {
      const roomId = action.payload.roomId;

      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: mergeMessages(state.messagesByRoom[roomId], [action.payload])
        }
      };
    }

    case "socket:error":
      return {
        ...state,
        error: action.payload
      };

    case "socket:disconnected":
      return {
        ...state,
        connectionStatus: "disconnected",
        connectedUsers: [],
        selectedPeerId: null
      };

    default:
      return state;
  }
}
