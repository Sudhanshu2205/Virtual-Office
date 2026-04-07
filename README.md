# Virtual Cosmos

Virtual Cosmos is a real-time 2D multiplayer environment built with React, Vite, PixiJS, Express, and Socket.IO. Players can move around a shared lounge, see one another update live, and unlock pair chat automatically when they enter proximity range.

## Features

- Real-time multiplayer sync over Socket.IO
- Smooth client-side movement with `WASD` and arrow-key controls
- Proximity detection with hysteresis
- Private pair rooms that open when players move within range
- PixiJS canvas rendering with interpolated movement and zoom controls
- Avatar selection, presence indicators, and Cosmos-inspired true statuses
- Cosmos-style product shell with sidebar, top bar, action dock, and space insights
- Mini-map with live player positions
- Debug mode for connection and disconnect radii
- Spatial hashing to avoid full `O(n^2)` proximity scans
- Deployment-ready Render config and smoke-test automation

## Tech Stack

### Frontend

- React
- Vite
- PixiJS
- Tailwind CSS
- socket.io-client

### Backend

- Node.js
- Express
- Socket.IO

## Project Structure

```text
virtual-cosmos/
  client/
    src/
      components/
      hooks/
      store/
      utils/
  server/
    src/
      socket/
      store/
      utils/
  shared/
```

## How It Works

### Multiplayer Flow

1. A client connects to the Socket.IO server and sends its selected profile.
2. The server creates a player record keyed by `socket.id`.
3. Movement updates are broadcast to the rest of the room.
4. The frontend interpolates remote player positions for smooth rendering.

### Proximity Chat

- `CONNECT_RADIUS = 120`
- `DISCONNECT_RADIUS = 140`

The server maintains a `Map<userId, Set<connectedUserId>>` and uses hysteresis so users do not rapidly connect and disconnect while hovering near the edge of the radius. When a pair moves within range, both sockets join a deterministic room like `room-userA-userB`. Messages are sent through that room and chat disappears again once the pair moves apart.

### Performance

- Movement emits are throttled to 50ms on the client
- Remote positions are interpolated on the client
- Server proximity checks use a spatial hash grid plus each player's active connections instead of brute-forcing every player pair on every move
- Status-aware proximity logic prevents auto-joining while users are set to `Focusing` or `Away`

## Local Setup

### Prerequisites

- Node.js 22+
- npm 10+

### Install

```bash
npm install
```

### Run In Development

```bash
npm run dev
```

This starts:

- the server on `http://localhost:3001`
- the client on `http://localhost:5173`

### Production Build

```bash
npm run build
npm start
```

The server will serve `client/dist` when that build output exists.

## Deployment

### Render

This repo includes [render.yaml](./render.yaml) for one-service deployment:

```bash
npm install
npm run build
npm start
```

Environment variables:

- `HOST=0.0.0.0`
- `PORT`
- `CLIENT_ORIGIN`

### Smoke Test

With the server running locally:

```bash
npm run test:smoke
```

This verifies proximity join, room chat, and status-driven disconnect behavior.

## Environment Variables

### Client

Copy from `client/.env.example`.

- `VITE_SOCKET_URL`

### Server

Copy from `server/.env.example`.

- `PORT`
- `HOST`
- `CLIENT_ORIGIN`

## Scripts

- `npm run dev` starts client and server together
- `npm run build` builds the client and syntax-checks the server
- `npm start` runs the production server
- `npm run test:smoke` verifies the live multiplayer flow against a running server

## Validation Completed

The project was verified locally with:

- `npm install`
- `npm run build`
- server health check on `GET /health`
- automated two-client Socket.IO smoke test covering connect, proximity join, room chat, and disconnect
- Render deployment manifest and Node version pinning

## Notes

- `client/src/main.jsx` intentionally avoids React Strict Mode so development does not double-run socket and Pixi side effects.
- `npm audit` could not be completed in this environment because the npm audit endpoint failed to return from the registry. The install output reported 2 moderate advisories, so that should be reviewed before deployment.
