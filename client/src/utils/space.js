import { SPACE_ROOMS } from "@shared/spaceConfig.js";

export function getRoomForPosition(position) {
  if (!position) {
    return null;
  }

  return (
    SPACE_ROOMS.find(
      (room) =>
        position.x >= room.x &&
        position.x <= room.x + room.width &&
        position.y >= room.y &&
        position.y <= room.y + room.height
    ) ?? null
  );
}

export function getRoomOccupancy(players) {
  return SPACE_ROOMS.map((room) => ({
    ...room,
    occupants: players.filter((player) => getRoomForPosition(player.position)?.id === room.id)
  }));
}

export function createRecentConversations(playersById, messagesByRoom) {
  return Object.entries(messagesByRoom)
    .map(([roomId, messages]) => {
      const lastMessage = messages[messages.length - 1];

      if (!lastMessage) {
        return null;
      }

      const peer = Object.values(playersById).find(
        (player) => player.userId !== lastMessage.senderId && roomId.includes(player.userId)
      );

      return {
        roomId,
        label: peer?.displayName ?? lastMessage.senderName,
        preview: lastMessage.text,
        sentAt: lastMessage.sentAt
      };
    })
    .filter(Boolean)
    .sort((left, right) => new Date(right.sentAt) - new Date(left.sentAt))
    .slice(0, 4);
}
