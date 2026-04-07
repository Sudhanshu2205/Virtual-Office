export {
  CONNECT_RADIUS,
  DISCONNECT_RADIUS,
  MAX_CHAT_LENGTH,
  MOVEMENT_EMIT_INTERVAL,
  MOVEMENT_SPEED,
  WORLD_HEIGHT,
  WORLD_PADDING,
  WORLD_WIDTH
} from "@shared/constants.js";

export const SOCKET_ENDPOINT =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";

export const DEBUG_TOGGLE_KEY = "KeyG";

