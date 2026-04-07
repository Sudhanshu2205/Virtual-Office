import { io } from "socket.io-client";

const url = process.env.SMOKE_TEST_URL || "http://localhost:3001";

function sleep(duration) {
  return new Promise((resolve) => setTimeout(resolve, duration));
}

function waitFor(socket, eventName, predicate, timeout = 8000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, onEvent);
      reject(new Error(`Timed out waiting for ${eventName}`));
    }, timeout);

    function onEvent(payload) {
      if (!predicate(payload)) {
        return;
      }

      clearTimeout(timer);
      socket.off(eventName, onEvent);
      resolve(payload);
    }

    socket.on(eventName, onEvent);
  });
}

function createClient(displayName, avatarId, statusId = "available") {
  return new Promise((resolve, reject) => {
    const socket = io(url, { transports: ["websocket"] });
    const timer = setTimeout(
      () => reject(new Error(`Timed out connecting ${displayName}`)),
      8000
    );

    socket.on("connect_error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    socket.on("world:bootstrap", (payload) => {
      clearTimeout(timer);
      resolve({ socket, payload });
    });

    socket.on("connect", () => {
      socket.emit(
        "player:join",
        { displayName, avatarId, statusId },
        (response) => {
          if (!response?.ok) {
            reject(new Error(response?.error || `Unable to join ${displayName}`));
          }
        }
      );
    });
  });
}

const first = await createClient("Alpha", "nova");
const second = await createClient("Bravo", "circuit");

const awayAck = await new Promise((resolve) => {
  second.socket.emit("player:status", { statusId: "away" }, resolve);
});

if (!awayAck?.ok) {
  throw new Error(awayAck?.error || "failed to set away status");
}

first.socket.emit("player:move", { position: { x: 220, y: 220 } });
second.socket.emit("player:move", { position: { x: 1080, y: 820 } });
await sleep(300);

const alphaProximityPromise = waitFor(
  first.socket,
  "proximity:update",
  (payload) => payload.connectedUsers?.length === 1
);
const bravoProximityPromise = waitFor(
  second.socket,
  "proximity:update",
  (payload) => payload.connectedUsers?.length === 1
);

const availableAck = await new Promise((resolve) => {
  second.socket.emit("player:status", { statusId: "available" }, resolve);
});

if (!availableAck?.ok) {
  throw new Error(availableAck?.error || "failed to restore available status");
}

first.socket.emit("player:move", { position: { x: 500, y: 500 } });
second.socket.emit("player:move", { position: { x: 560, y: 500 } });

const alphaProximity = await alphaProximityPromise;
await bravoProximityPromise;
const roomId = alphaProximity.connectedUsers[0].roomId;

const bravoMessagePromise = waitFor(
  second.socket,
  "chat:message",
  (payload) => payload.roomId === roomId && payload.text === "Hello from Alpha"
);
const chatAck = await new Promise((resolve) => {
  first.socket.emit("chat:send", { roomId, text: "Hello from Alpha" }, resolve);
});

if (!chatAck?.ok) {
  throw new Error(chatAck?.error || "chat failed");
}

await bravoMessagePromise;

const alphaDisconnectPromise = waitFor(
  first.socket,
  "proximity:update",
  (payload) => payload.connectedUsers?.length === 0
);
const bravoDisconnectPromise = waitFor(
  second.socket,
  "proximity:update",
  (payload) => payload.connectedUsers?.length === 0
);
const statusAck = await new Promise((resolve) => {
  second.socket.emit("player:status", { statusId: "away" }, resolve);
});

if (!statusAck?.ok) {
  throw new Error(statusAck?.error || "status update failed");
}

await alphaDisconnectPromise;
await bravoDisconnectPromise;

first.socket.disconnect();
second.socket.disconnect();

console.log(
  JSON.stringify({
    ok: true,
    roomId,
    verified: ["proximity-join", "room-chat", "status-driven-disconnect"]
  })
);
