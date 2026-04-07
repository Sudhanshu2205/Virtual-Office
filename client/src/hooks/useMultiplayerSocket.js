import { useCallback, useEffect, useReducer, useRef } from "react";
import { io } from "socket.io-client";
import { MOVEMENT_EMIT_INTERVAL, SOCKET_ENDPOINT } from "@/utils/constants";
import { createInitialSession, sessionReducer } from "@/store/sessionReducer";

export function useMultiplayerSocket(profile) {
  const [state, dispatch] = useReducer(
    sessionReducer,
    undefined,
    createInitialSession
  );
  const socketRef = useRef(null);
  const stateRef = useRef(state);
  const lastMovementEmitRef = useRef(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!profile) {
      return undefined;
    }

    dispatch({ type: "socket:connecting" });

    const socket = io(SOCKET_ENDPOINT, {
      transports: ["websocket"],
      reconnection: true
    });
    const handleReconnectAttempt = () => {
      dispatch({ type: "socket:connecting" });
    };

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("player:join", profile, (response) => {
        if (response?.ok) {
          return;
        }

        dispatch({
          type: "socket:error",
          payload: response?.error ?? "Unable to join the world."
        });
      });
    });

    socket.on("world:bootstrap", (payload) => {
      dispatch({ type: "world:bootstrap", payload });
    });

    socket.on("player:joined", ({ player }) => {
      dispatch({ type: "player:joined", payload: player });
    });

    socket.on("player:moved", ({ playerId, position }) => {
      dispatch({
        type: "player:moved",
        payload: { playerId, position }
      });
    });

    socket.on("player:updated", ({ player }) => {
      dispatch({ type: "player:updated", payload: player });
    });

    socket.on("player:left", ({ playerId }) => {
      dispatch({ type: "player:left", payload: playerId });
    });

    socket.on("proximity:update", (payload) => {
      dispatch({ type: "proximity:update", payload });
    });

    socket.on("chat:history", (payload) => {
      dispatch({ type: "chat:history", payload });
    });

    socket.on("chat:message", (payload) => {
      dispatch({ type: "chat:message", payload });
    });

    socket.on("server:error", (payload) => {
      dispatch({
        type: "socket:error",
        payload: payload?.message ?? "Something went wrong on the server."
      });
    });

    socket.on("connect_error", (error) => {
      dispatch({
        type: "socket:error",
        payload: error.message
      });
    });

    socket.on("disconnect", () => {
      dispatch({ type: "socket:disconnected" });
    });

    socket.io.on("reconnect_attempt", handleReconnectAttempt);

    return () => {
      lastMovementEmitRef.current = 0;
      socket.io.off("reconnect_attempt", handleReconnectAttempt);
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      dispatch({ type: "socket:disconnected" });
    };
  }, [profile]);

  const moveSelf = useCallback((nextPosition) => {
    const session = stateRef.current;

    if (!session.selfId) {
      return;
    }

    dispatch({ type: "local:move", payload: nextPosition });

    const now = performance.now();

    if (
      socketRef.current?.connected &&
      now - lastMovementEmitRef.current >= MOVEMENT_EMIT_INTERVAL
    ) {
      lastMovementEmitRef.current = now;
      socketRef.current.emit("player:move", { position: nextPosition });
    }
  }, []);

  const sendMessage = useCallback((roomId, text) => {
    const socket = socketRef.current;
    const normalizedText = String(text ?? "").trim();

    if (!socket?.connected) {
      return Promise.resolve({
        ok: false,
        error: "Socket connection is not ready yet."
      });
    }

    if (!normalizedText) {
      return Promise.resolve({
        ok: false,
        error: "Message cannot be empty."
      });
    }

    return new Promise((resolve) => {
      socket.emit("chat:send", { roomId, text: normalizedText }, (response) => {
        if (response?.ok) {
          resolve(response);
          return;
        }

        const errorMessage =
          response?.error ?? "Unable to send the message right now.";

        dispatch({ type: "socket:error", payload: errorMessage });
        resolve({ ok: false, error: errorMessage });
      });
    });
  }, []);

  const setSelectedPeerId = useCallback((peerId) => {
    dispatch({ type: "selection:setPeer", payload: peerId });
  }, []);

  const updateStatus = useCallback((statusId) => {
    const socket = socketRef.current;

    if (!socket?.connected) {
      return Promise.resolve({
        ok: false,
        error: "Socket connection is not ready yet."
      });
    }

    return new Promise((resolve) => {
      socket.emit("player:status", { statusId }, (response) => {
        if (response?.ok) {
          dispatch({ type: "player:updated", payload: response.player });
          resolve(response);
          return;
        }

        const errorMessage =
          response?.error ?? "Unable to update the current status right now.";

        dispatch({ type: "socket:error", payload: errorMessage });
        resolve({ ok: false, error: errorMessage });
      });
    });
  }, []);

  const activeConnection =
    state.connectedUsers.find((connection) => connection.userId === state.selectedPeerId) ??
    state.connectedUsers[0] ??
    null;

  return {
    state,
    stateRef,
    moveSelf,
    sendMessage,
    updateStatus,
    setSelectedPeerId,
    activeConnection,
    activeMessages: activeConnection
      ? state.messagesByRoom[activeConnection.roomId] ?? []
      : []
  };
}
