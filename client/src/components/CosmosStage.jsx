import { useEffect, useRef } from "react";
import { Application, Container, Graphics, Text, TextStyle } from "pixi.js";
import { SPACE_ROOMS } from "@shared/spaceConfig.js";
import {
  CONNECT_RADIUS,
  DISCONNECT_RADIUS,
  WORLD_HEIGHT,
  WORLD_WIDTH
} from "@/utils/constants";
import { hexToNumber, lerp } from "@/utils/geometry";

function createLabel(text, style) {
  const label = new Text(text, style);
  label.anchor.set(0.5);
  return label;
}

function drawFloorPlanks(graphics, colorA, colorB) {
  graphics.beginFill(0x2f3240);
  graphics.drawRoundedRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 30);
  graphics.endFill();

  graphics.beginFill(0xf3e1b5);
  graphics.drawRoundedRect(60, 60, WORLD_WIDTH - 120, WORLD_HEIGHT - 120, 28);
  graphics.endFill();

  for (let row = 74; row < WORLD_HEIGHT - 74; row += 24) {
    graphics.beginFill(row % 48 === 0 ? colorA : colorB, 0.28);
    graphics.drawRect(76, row, WORLD_WIDTH - 152, 10);
    graphics.endFill();
  }
}

function drawZoneTexture(graphics, x, y, width, height, toneA, toneB, step = 24) {
  for (let offset = 0; offset < height; offset += step) {
    graphics.beginFill((Math.floor(offset / step) + Math.floor(y / step)) % 2 === 0 ? toneA : toneB, 0.3);
    graphics.drawRect(x + 8, y + offset + 8, width - 16, Math.max(step - 12, 6));
    graphics.endFill();
  }
}

function drawTree(graphics, x, y, scale = 1) {
  graphics.beginFill(0x5f412c);
  graphics.drawRoundedRect(x - 4 * scale, y + 8 * scale, 8 * scale, 16 * scale, 4 * scale);
  graphics.endFill();

  graphics.beginFill(0x3d6d22);
  graphics.drawCircle(x, y, 10 * scale);
  graphics.drawCircle(x - 8 * scale, y + 2 * scale, 8 * scale);
  graphics.drawCircle(x + 8 * scale, y + 2 * scale, 8 * scale);
  graphics.endFill();
}

function drawForestBorder(graphics) {
  for (let x = 90; x <= WORLD_WIDTH - 90; x += 34) {
    drawTree(graphics, x, 70, 1);
    drawTree(graphics, x, WORLD_HEIGHT - 74, 1);
  }

  for (let y = 110; y <= WORLD_HEIGHT - 110; y += 40) {
    drawTree(graphics, 72, y, 0.9);
    drawTree(graphics, WORLD_WIDTH - 72, y, 0.9);
  }
}

function drawRoomShell(graphics, room) {
  graphics.beginFill(hexToNumber(room.color));
  graphics.drawRoundedRect(room.x, room.y, room.width, room.height, 24);
  graphics.endFill();

  graphics.lineStyle(3, 0xffffff, 0.12);
  graphics.drawRoundedRect(room.x, room.y, room.width, room.height, 24);
}

function drawChair(graphics, x, y, tone = 0xf8fafc) {
  graphics.beginFill(0x000000, 0.12);
  graphics.drawEllipse(x + 8, y + 13, 8, 4);
  graphics.endFill();

  graphics.beginFill(tone);
  graphics.drawRoundedRect(x, y + 5, 16, 11, 5);
  graphics.endFill();

  graphics.beginFill(0xd3d8e5);
  graphics.drawRoundedRect(x + 2, y, 12, 7, 4);
  graphics.endFill();
}

function drawDesk(graphics, x, y, deskColor = 0xe8d9b2) {
  graphics.beginFill(0x000000, 0.13);
  graphics.drawEllipse(x + 21, y + 22, 24, 7);
  graphics.endFill();

  graphics.beginFill(deskColor);
  graphics.drawRoundedRect(x, y, 42, 22, 8);
  graphics.endFill();
  graphics.beginFill(0xd7c39b, 0.95);
  graphics.drawRoundedRect(x + 1, y + 14, 40, 6, 4);
  graphics.endFill();

  graphics.beginFill(0x454854);
  graphics.drawRoundedRect(x + 4, y - 12, 15, 10, 3);
  graphics.drawRoundedRect(x + 23, y - 12, 15, 10, 3);
  graphics.endFill();

  graphics.beginFill(0x111827, 0.25);
  graphics.drawRoundedRect(x + 10, y - 2, 4, 10, 2);
  graphics.drawRoundedRect(x + 29, y - 2, 4, 10, 2);
  graphics.endFill();

  drawChair(graphics, x + 13, y + 24, 0xe2e8f0);
}

function drawMeetingTable(graphics, x, y, width = 82, height = 28) {
  graphics.beginFill(0x000000, 0.12);
  graphics.drawEllipse(x + width / 2, y + height - 2, width / 2, 9);
  graphics.endFill();

  graphics.beginFill(0xf0ddc1, 0.96);
  graphics.drawRoundedRect(x, y, width, height, 12);
  graphics.endFill();
  graphics.beginFill(0xd8be95, 0.95);
  graphics.drawRoundedRect(x + 3, y + height - 9, width - 6, 6, 8);
  graphics.endFill();
}

function drawDeskGrid(graphics, container, startX, startY, columns, rows, gapX, gapY, prefix) {
  let deskIndex = 1;

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const deskX = startX + column * gapX;
      const deskY = startY + row * gapY;

      drawDesk(graphics, deskX, deskY);

      const tag = new Graphics();
      tag.beginFill(0x0f172a, 0.9);
      tag.drawRoundedRect(deskX + 3, deskY + 28, 36, 12, 4);
      tag.endFill();

      const label = new Text(
        `${prefix}${deskIndex}`,
        new TextStyle({
          fill: "#ffffff",
          fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
          fontSize: 8,
          fontWeight: "700"
        })
      );
      label.anchor.set(0.5);
      label.position.set(deskX + 21, deskY + 34);

      container.addChild(tag, label);
      deskIndex += 1;
    }
  }
}

function drawFocusRooms(graphics, container) {
  const roomStarts = [150, 360, 570, 780];

  roomStarts.forEach((y, index) => {
    graphics.lineStyle(4, 0x7b523a, 0.5);
    graphics.drawRoundedRect(125, y, 220, 170, 18);
    drawMeetingTable(graphics, 193, y + 73, 84, 26);

    for (let seat = 0; seat < 8; seat += 1) {
      const offsetX = seat % 2 === 0 ? 36 : 154;
      const offsetY = Math.floor(seat / 2) * 32;
      drawChair(graphics, 125 + offsetX, y + 28 + offsetY, 0xffffff);
    }

    const label = new Text(
      `Focus ${index + 1}`,
      new TextStyle({
        fill: "#ffffff",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 13,
        fontWeight: "700"
      })
    );
    label.position.set(140, y + 136);
    label.alpha = 0.92;
    const tableLabel = new Text(
      `T-${index + 1}`,
      new TextStyle({
        fill: "#0f172a",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 11,
        fontWeight: "800"
      })
    );
    tableLabel.anchor.set(0.5);
    tableLabel.position.set(235, y + 86);
    container.addChild(label, tableLabel);
  });
}

function drawHuddleHall(graphics, container) {
  const roomStarts = [450, 580, 710];

  roomStarts.forEach((x, index) => {
    graphics.lineStyle(4, 0x744e39, 0.5);
    graphics.drawRoundedRect(x, 145, 110, 150, 18);
    drawMeetingTable(graphics, x + 16, 206, 78, 22);

    for (let seat = 0; seat < 6; seat += 1) {
      const column = seat % 2;
      const row = Math.floor(seat / 2);
      drawChair(graphics, x + 28 + column * 36, 176 + row * 28, 0xf8fafc);
    }

    const label = new Text(
      `Huddle ${index + 1}`,
      new TextStyle({
        fill: "#ffffff",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 12,
        fontWeight: "700"
      })
    );
    label.position.set(x + 18, 270);
    label.alpha = 0.92;
    const tableLabel = new Text(
      `H-${index + 1}`,
      new TextStyle({
        fill: "#0f172a",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 10,
        fontWeight: "800"
      })
    );
    tableLabel.anchor.set(0.5);
    tableLabel.position.set(x + 55, 218);
    container.addChild(label, tableLabel);
  });
}

function drawTownhall(graphics, container) {
  graphics.beginFill(0xd0d9ab, 0.82);
  graphics.drawRoundedRect(1410, 160, 220, 280, 20);
  graphics.endFill();
  drawZoneTexture(graphics, 1410, 160, 220, 280, 0xd6e3b7, 0xc2cf9b, 28);

  graphics.beginFill(0x8a6a4f, 0.85);
  graphics.drawRoundedRect(1460, 182, 120, 36, 12);
  graphics.endFill();

  graphics.beginFill(0xff5d47, 0.95);
  graphics.drawRoundedRect(1408, 240, 58, 22, 6);
  graphics.drawRoundedRect(1570, 240, 58, 22, 6);
  graphics.endFill();

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      drawChair(graphics, 1429 + column * 18, 288 + row * 16, row % 2 === 0 ? 0xfacc15 : 0xcbd5e1);
    }
  }

  const label = new Text(
    "Stage",
    new TextStyle({
      fill: "#ffffff",
      fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
      fontSize: 12,
      fontWeight: "700"
    })
  );
  label.position.set(1502, 189);
  container.addChild(label);
}

function drawCafeTables(graphics, container) {
  const tableStarts = [
    { x: 1110, y: 812 },
    { x: 1290, y: 812 },
    { x: 1470, y: 812 },
    { x: 1110, y: 898 },
    { x: 1290, y: 898 }
  ];

  tableStarts.forEach(({ x, y }) => {
    drawMeetingTable(graphics, x, y, 120, 58);

    for (let row = 0; row < 2; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        drawChair(
          graphics,
          x + 10 + column * 26,
          y + 8 + row * 22,
          row === 0 ? 0xf4e9b7 : 0xcfdfe0
        );
      }
    }
  });

  [
    { x: 1180, y: 960 },
    { x: 1360, y: 960 },
    { x: 1540, y: 960 }
  ].forEach(({ x, y }) => {
    graphics.beginFill(0x2d3438, 0.92);
    graphics.drawCircle(x, y, 24);
    graphics.endFill();

    [0, 90, 180, 270].forEach((rotation) => {
      const radians = (rotation * Math.PI) / 180;
      graphics.beginFill(0xe9ddb6, 0.96);
      graphics.drawCircle(x + Math.cos(radians) * 34, y + Math.sin(radians) * 34, 8);
      graphics.endFill();
    });
  });

  [
    { x: 1170, y: 812, label: "Collab C1" },
    { x: 1350, y: 812, label: "Collab C2" },
    { x: 1530, y: 812, label: "Collab C3" },
    { x: 1170, y: 898, label: "Collab C4" },
    { x: 1350, y: 898, label: "Collab C5" }
  ].forEach((table) => {
    const label = new Text(
      table.label,
      new TextStyle({
        fill: "#ffffff",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 10,
        fontWeight: "700"
      })
    );
    label.position.set(table.x + 12, table.y + 64);
    container.addChild(label);
  });
}

function createWorldBackground() {
  const container = new Container();
  const graphics = new Graphics();

  drawFloorPlanks(graphics, 0xe2c98b, 0xf5db9d);
  drawForestBorder(graphics);

  SPACE_ROOMS.forEach((room) => drawRoomShell(graphics, room));

  graphics.beginFill(0xf7e0a6, 0.95);
  graphics.drawRoundedRect(360, 330, 510, 430, 26);
  graphics.endFill();
  drawZoneTexture(graphics, 360, 330, 510, 430, 0xf1d792, 0xf8e6b1, 26);
  drawZoneTexture(graphics, 110, 120, 250, 820, 0xbc956e, 0xaf875f, 24);
  drawZoneTexture(graphics, 860, 120, 520, 650, 0x9a7d62, 0x8c7056, 22);
  drawZoneTexture(graphics, 1080, 780, 580, 190, 0x6d5a52, 0x5f4e46, 24);

  graphics.lineStyle(6, 0x7b523a, 0.42);
  graphics.moveTo(840, 120);
  graphics.lineTo(840, 760);

  container.addChild(graphics);

  drawFocusRooms(graphics, container);
  drawHuddleHall(graphics, container);
  drawDeskGrid(graphics, container, 930, 170, 5, 4, 95, 110, "A");
  drawDeskGrid(graphics, container, 930, 585, 5, 3, 95, 105, "B");
  drawTownhall(graphics, container);
  drawCafeTables(graphics, container);

  graphics.beginFill(0xa2ac7b, 0.88);
  graphics.drawRoundedRect(1670, 160, 65, 390, 16);
  graphics.endFill();

  [190, 268, 346, 424, 502].forEach((y) => {
    graphics.beginFill(0x3c3f53, 0.9);
    graphics.drawRoundedRect(1682, y, 42, 46, 12);
    graphics.endFill();
  });

  SPACE_ROOMS.forEach((room) => {
    const labelShell = new Graphics();
    labelShell.beginFill(0x10101a, 0.88);
    labelShell.drawRoundedRect(room.x + 10, room.y + room.height - 42, 142, 32, 10);
    labelShell.endFill();
    labelShell.beginFill(0x1ee3cf);
    labelShell.drawRoundedRect(room.x + 20, room.y + room.height - 31, 6, 10, 3);
    labelShell.endFill();

    const labelText = new Text(
      room.label,
      new TextStyle({
        fill: "#ffffff",
        fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
        fontSize: 13,
        fontWeight: "700"
      })
    );
    labelText.position.set(room.x + 34, room.y + room.height - 35);

    container.addChild(labelShell, labelText);
  });

  return container;
}

function createLimb(x, y) {
  const container = new Container();
  const shape = new Graphics();

  container.position.set(x, y);
  container.addChild(shape);

  return { container, shape };
}

function buildPlayerNode(player) {
  const container = new Container();
  const shadow = new Graphics();
  const aura = new Graphics();
  const torso = new Graphics();
  const torsoHighlight = new Graphics();
  const head = new Graphics();
  const hair = new Graphics();
  const avatarBadge = createLabel(
    player.avatarGlyph ?? "*",
    new TextStyle({
      fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", sans-serif',
      fontSize: 12
    })
  );
  const effectBubble = new Graphics();
  const effectLabel = createLabel(
    "",
    new TextStyle({
      fill: "#0f172a",
      fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
      fontSize: 12,
      fontWeight: "800"
    })
  );
  const presence = new Graphics();
  const nameBackdrop = new Graphics();
  const nameLabel = createLabel(
    player.displayName,
    new TextStyle({
      fill: "#ffffff",
      fontFamily: '"Avenir Next", "Trebuchet MS", sans-serif',
      fontSize: 12,
      fontWeight: "700"
    })
  );
  const leftArm = createLimb(-12, -4);
  const rightArm = createLimb(12, -4);
  const leftLeg = createLimb(-6, 12);
  const rightLeg = createLimb(6, 12);

  shadow.beginFill(0x000000, 0.2);
  shadow.drawEllipse(0, 30, 18, 8);
  shadow.endFill();

  avatarBadge.position.set(0, 1);
  effectLabel.position.set(0, -74);
  nameLabel.position.set(0, -52);

  container.position.set(player.position.x, player.position.y);
  container.addChild(
    shadow,
    aura,
    leftLeg.container,
    rightLeg.container,
    leftArm.container,
    rightArm.container,
    torso,
    torsoHighlight,
    head,
    hair,
    avatarBadge,
    effectBubble,
    effectLabel,
    nameBackdrop,
    nameLabel,
    presence
  );

  return {
    container,
    shadow,
    aura,
    leftArm: leftArm.container,
    leftArmShape: leftArm.shape,
    rightArm: rightArm.container,
    rightArmShape: rightArm.shape,
    leftLeg: leftLeg.container,
    leftLegShape: leftLeg.shape,
    rightLeg: rightLeg.container,
    rightLegShape: rightLeg.shape,
    torso,
    torsoHighlight,
    head,
    hair,
    nameBackdrop,
    nameLabel,
    avatarBadge,
    effectBubble,
    effectLabel,
    presence,
    isNearby: false,
    isSelf: false,
    isMoving: false,
    pulseSeed: Math.random() * Math.PI * 2,
    targetX: player.position.x,
    targetY: player.position.y
  };
}

function refreshPlayerNode(node, player, options) {
  const bodyColor = hexToNumber(player.color);
  const accentColor = hexToNumber(player.accent);
  const statusColor = hexToNumber(player.statusColor ?? "#34d399");
  const statusText = options.effects?.reaction ?? (options.effects?.handRaised ? "\u270B" : "");

  node.avatarBadge.text = player.avatarGlyph ?? "*";
  node.nameLabel.text = player.displayName;
  node.isNearby = options.isNearby;
  node.isSelf = options.isSelf;

  node.aura.clear();
  node.aura.lineStyle(options.isNearby ? 3 : 2, statusColor, options.isSelf ? 0.55 : 0.3);
  node.aura.beginFill(accentColor, options.isSelf ? 0.2 : 0.1);
  node.aura.drawRoundedRect(-27, -34, 54, 68, 22);
  node.aura.endFill();

  [node.leftArmShape, node.rightArmShape, node.leftLegShape, node.rightLegShape].forEach(
    (limb) => {
      limb.clear();
      limb.beginFill(bodyColor, 1);
      limb.drawRoundedRect(-3, 0, 6, 18, 3);
      limb.endFill();
    }
  );

  node.torso.clear();
  node.torso.lineStyle(
    options.isNearby ? 3 : 2,
    options.isNearby ? 0xffffff : 0x231a36,
    0.95
  );
  node.torso.beginFill(bodyColor, 1);
  node.torso.drawRoundedRect(-13, -10, 26, 30, 12);
  node.torso.endFill();

  node.torsoHighlight.clear();
  node.torsoHighlight.beginFill(accentColor, 0.28);
  node.torsoHighlight.drawRoundedRect(-9, -6, 18, 14, 8);
  node.torsoHighlight.endFill();

  node.head.clear();
  node.head.lineStyle(2, 0xffffff, 0.85);
  node.head.beginFill(0xf7d3b4, 1);
  node.head.drawCircle(0, -16, 10);
  node.head.endFill();

  node.hair.clear();
  node.hair.beginFill(accentColor, 0.95);
  node.hair.drawEllipse(0, -20, 10, 6);
  node.hair.endFill();

  node.presence.clear();
  node.presence.beginFill(options.isNearby ? 0xffffff : statusColor);
  node.presence.drawCircle(18, 18, 5);
  node.presence.endFill();

  node.effectLabel.text = statusText;
  node.effectBubble.clear();

  if (statusText) {
    const bubbleWidth = Math.max(node.effectLabel.width + 16, 28);
    node.effectBubble.beginFill(0xffffff, 0.96);
    node.effectBubble.drawRoundedRect(-bubbleWidth / 2, -84, bubbleWidth, 22, 11);
    node.effectBubble.endFill();
  }

  const labelWidth = Math.max(node.nameLabel.width + 22, 78);
  node.nameBackdrop.clear();
  node.nameBackdrop.beginFill(0x141121, 0.92);
  node.nameBackdrop.drawRoundedRect(-labelWidth / 2, -66, labelWidth, 24, 12);
  node.nameBackdrop.endFill();
}

function syncPlayers(scene, players, selfId, nearbyUserIds, selfFeatures) {
  const nextIds = new Set(players.map((player) => player.userId));

  scene.playerNodes.forEach((node, playerId) => {
    if (nextIds.has(playerId)) {
      return;
    }

    scene.actorLayer.removeChild(node.container);
    node.container.destroy({ children: true });
    scene.playerNodes.delete(playerId);
  });

  players.forEach((player) => {
    const existingNode = scene.playerNodes.get(player.userId) ?? buildPlayerNode(player);

    if (!scene.playerNodes.has(player.userId)) {
      scene.playerNodes.set(player.userId, existingNode);
      scene.actorLayer.addChild(existingNode.container);
    }

    existingNode.targetX = player.position.x;
    existingNode.targetY = player.position.y;

    refreshPlayerNode(existingNode, player, {
      isSelf: player.userId === selfId,
      isNearby: player.userId === selfId || nearbyUserIds.has(player.userId),
      effects: player.userId === selfId ? selfFeatures : null
    });
  });

  scene.selfId = selfId;
  scene.nearbyUserIds = nearbyUserIds;
}

function drawConnections(scene) {
  scene.connectionLayer.clear();

  const selfNode = scene.playerNodes.get(scene.selfId);

  if (!selfNode) {
    return;
  }

  let lineIndex = 0;

  scene.nearbyUserIds.forEach((peerId) => {
    const peerNode = scene.playerNodes.get(peerId);

    if (!peerNode || peerId === scene.selfId) {
      return;
    }

    const pulse = 0.2 + Math.sin(scene.clock * 4 + lineIndex * 0.7) * 0.08;
    const midX = (selfNode.container.x + peerNode.container.x) / 2;
    const midY = (selfNode.container.y + peerNode.container.y) / 2;

    scene.connectionLayer.lineStyle(3, 0xffffff, pulse);
    scene.connectionLayer.moveTo(selfNode.container.x, selfNode.container.y);
    scene.connectionLayer.lineTo(peerNode.container.x, peerNode.container.y);

    scene.connectionLayer.beginFill(0xffffff, 0.16 + pulse * 0.28);
    scene.connectionLayer.drawCircle(midX, midY, 4);
    scene.connectionLayer.endFill();
    lineIndex += 1;
  });
}

function drawDebug(scene) {
  scene.debugLayer.clear();

  if (!scene.debugMode) {
    return;
  }

  const selfNode = scene.playerNodes.get(scene.selfId);

  if (!selfNode) {
    return;
  }

  scene.debugLayer.lineStyle(2, 0x78dce8, 0.5);
  scene.debugLayer.drawCircle(selfNode.container.x, selfNode.container.y, CONNECT_RADIUS);
  scene.debugLayer.lineStyle(2, 0xff6b6b, 0.35);
  scene.debugLayer.drawCircle(selfNode.container.x, selfNode.container.y, DISCONNECT_RADIUS);
}

function drawDestination(scene) {
  scene.destinationLayer.clear();

  if (!scene.destination) {
    return;
  }

  scene.destinationLayer.lineStyle(2, 0x0f172a, 0.4);
  scene.destinationLayer.drawCircle(scene.destination.x, scene.destination.y, 15);
  scene.destinationLayer.lineStyle(3, 0xffffff, 0.85);
  scene.destinationLayer.drawCircle(scene.destination.x, scene.destination.y, 10);
  scene.destinationLayer.moveTo(scene.destination.x - 7, scene.destination.y);
  scene.destinationLayer.lineTo(scene.destination.x + 7, scene.destination.y);
  scene.destinationLayer.moveTo(scene.destination.x, scene.destination.y - 7);
  scene.destinationLayer.lineTo(scene.destination.x, scene.destination.y + 7);
}

export default function CosmosStage({
  players,
  selfId,
  connectedUsers,
  debugMode,
  destination,
  moveModeEnabled,
  onWorldTap,
  selfFeatures,
  zoom
}) {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const onWorldTapRef = useRef(onWorldTap);
  const moveModeRef = useRef(moveModeEnabled);

  useEffect(() => {
    onWorldTapRef.current = onWorldTap;
  }, [onWorldTap]);

  useEffect(() => {
    moveModeRef.current = moveModeEnabled;
  }, [moveModeEnabled]);

  useEffect(() => {
    let isDisposed = false;

    async function setupStage() {
      const host = hostRef.current;

      if (!host) {
        return;
      }

      const app = new Application();
      await app.init({
        antialias: true,
        background: "#3a3d4d",
        resizeTo: host,
        resolution: Math.max(window.devicePixelRatio || 1, 1)
      });

      if (isDisposed) {
        app.destroy(true);
        return;
      }

      const worldContainer = new Container();
      const actorLayer = new Container();
      const connectionLayer = new Graphics();
      const debugLayer = new Graphics();
      const destinationLayer = new Graphics();
      const background = createWorldBackground();
      const canvas = app.canvas ?? app.view;

      worldContainer.addChild(
        background,
        destinationLayer,
        connectionLayer,
        debugLayer,
        actorLayer
      );
      app.stage.addChild(worldContainer);

      host.innerHTML = "";
      host.appendChild(canvas);
      host.style.cursor = moveModeEnabled ? "crosshair" : "default";

      sceneRef.current = {
        app,
        actorLayer,
        clock: 0,
        destination,
        destinationLayer,
        debugLayer,
        connectionLayer,
        worldContainer,
        playerNodes: new Map(),
        nearbyUserIds: new Set(),
        selfId: null,
        debugMode: false,
        zoom: zoom ?? 0.84
      };

      app.ticker.add(() => {
        const scene = sceneRef.current;

        if (!scene) {
          return;
        }

        scene.clock += app.ticker.deltaMS / 1000;

        scene.playerNodes.forEach((node) => {
          const deltaToTarget = Math.hypot(
            node.targetX - node.container.x,
            node.targetY - node.container.y
          );
          const bobAmount = node.isSelf ? 2.4 : node.isNearby ? 2 : 1.2;
          const bobOffset = Math.sin(scene.clock * 2.8 + node.pulseSeed) * bobAmount;
          const auraPulse =
            1 + Math.sin(scene.clock * 3.4 + node.pulseSeed) * (node.isNearby ? 0.07 : 0.04);
          const presencePulse = 1 + Math.sin(scene.clock * 5 + node.pulseSeed) * 0.12;
          const walkSwing = node.isMoving ? Math.sin(scene.clock * 10 + node.pulseSeed) * 0.42 : 0;

          node.container.x = lerp(node.container.x, node.targetX, 0.18);
          node.container.y = lerp(node.container.y, node.targetY + bobOffset, 0.18);
          node.isMoving = deltaToTarget > 3;
          node.aura.scale.set(auraPulse);
          node.presence.scale.set(presencePulse);
          node.shadow.alpha = node.isNearby ? 0.28 : 0.18;
          node.shadow.scale.set(
            1 + Math.cos(scene.clock * 2.1 + node.pulseSeed) * 0.05,
            1 + Math.cos(scene.clock * 2.1 + node.pulseSeed) * 0.025
          );
          node.leftArm.rotation = walkSwing;
          node.rightArm.rotation = -walkSwing;
          node.leftLeg.rotation = -walkSwing;
          node.rightLeg.rotation = walkSwing;
          node.head.y = -Math.abs(walkSwing) * 2;
          node.avatarBadge.y = 1 - Math.abs(walkSwing);
        });

        const selfNode = scene.playerNodes.get(scene.selfId);
        const focusX = selfNode ? selfNode.container.x : WORLD_WIDTH / 2;
        const focusY = selfNode ? selfNode.container.y : WORLD_HEIGHT / 2;
        const sceneZoom = scene.zoom ?? 0.84;

        scene.worldContainer.scale.set(sceneZoom);
        scene.worldContainer.x = lerp(
          scene.worldContainer.x,
          app.renderer.width / 2 - focusX * sceneZoom,
          0.14
        );
        scene.worldContainer.y = lerp(
          scene.worldContainer.y,
          app.renderer.height / 2 - focusY * sceneZoom,
          0.14
        );

        drawConnections(scene);
        drawDebug(scene);
        drawDestination(scene);
      });

      function handlePointerDown(event) {
        const scene = sceneRef.current;

        if (!scene || !moveModeRef.current || !onWorldTapRef.current) {
          return;
        }

        const bounds = host.getBoundingClientRect();
        const worldX = clamp(
          (event.clientX - bounds.left - scene.worldContainer.x) / scene.zoom,
          50,
          WORLD_WIDTH - 50
        );
        const worldY = clamp(
          (event.clientY - bounds.top - scene.worldContainer.y) / scene.zoom,
          50,
          WORLD_HEIGHT - 50
        );

        onWorldTapRef.current({ x: worldX, y: worldY });
      }

      host.addEventListener("pointerdown", handlePointerDown);
      sceneRef.current.disposePointer = () => {
        host.removeEventListener("pointerdown", handlePointerDown);
      };

      syncPlayers(
        sceneRef.current,
        players,
        selfId,
        new Set([selfId, ...connectedUsers.map((user) => user.userId)].filter(Boolean)),
        selfFeatures
      );
      sceneRef.current.debugMode = debugMode;
      sceneRef.current.zoom = zoom ?? 0.84;
    }

    setupStage();

    return () => {
      isDisposed = true;

      if (sceneRef.current) {
        sceneRef.current.disposePointer?.();
        sceneRef.current.app.destroy(true);
        sceneRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;

    if (!scene) {
      return;
    }

    syncPlayers(
      scene,
      players,
      selfId,
      new Set([selfId, ...connectedUsers.map((user) => user.userId)].filter(Boolean)),
      selfFeatures
    );
  }, [players, selfId, connectedUsers, selfFeatures]);

  useEffect(() => {
    if (!sceneRef.current) {
      return;
    }

    sceneRef.current.debugMode = debugMode;
  }, [debugMode]);

  useEffect(() => {
    if (!sceneRef.current) {
      return;
    }

    sceneRef.current.zoom = zoom;
  }, [zoom]);

  useEffect(() => {
    if (!sceneRef.current) {
      return;
    }

    sceneRef.current.destination = destination;
  }, [destination]);

  useEffect(() => {
    if (!hostRef.current) {
      return;
    }

    hostRef.current.style.cursor = moveModeEnabled ? "crosshair" : "default";
  }, [moveModeEnabled]);

  return (
    <div className="panel-shell relative h-full overflow-hidden border-white/8 bg-[#2f3240]">
      <div ref={hostRef} className="h-full min-h-[620px] w-full overflow-hidden rounded-[28px]" />
    </div>
  );
}
