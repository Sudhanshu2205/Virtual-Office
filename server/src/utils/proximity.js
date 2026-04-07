import { CONNECT_RADIUS, DISCONNECT_RADIUS } from "../../../shared/constants.js";

export function distanceBetween(pointA, pointB) {
  const deltaX = pointA.x - pointB.x;
  const deltaY = pointA.y - pointB.y;

  return Math.hypot(deltaX, deltaY);
}

export function shouldConnect(distance) {
  return distance <= CONNECT_RADIUS;
}

export function shouldDisconnect(distance) {
  return distance >= DISCONNECT_RADIUS;
}

export function createPairRoom(userIdA, userIdB) {
  return `room-${[userIdA, userIdB].sort().join("-")}`;
}

