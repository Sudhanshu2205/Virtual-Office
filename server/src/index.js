import fs from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import { DEFAULT_SERVER_PORT } from "../../shared/constants.js";
import { registerSocketHandlers } from "./socket/registerSocketHandlers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, "../../client/dist");
const port = Number(process.env.PORT) || DEFAULT_SERVER_PORT;
const host = process.env.HOST || "0.0.0.0";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [clientOrigin, /http:\/\/127\.0\.0\.1:\d+/, /http:\/\/localhost:\d+/],
    credentials: true
  }
});

app.use(
  cors({
    origin: [clientOrigin, /http:\/\/127\.0\.0\.1:\d+/, /http:\/\/localhost:\d+/],
    credentials: true
  })
);
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    uptime: process.uptime()
  });
});

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get("*", (_request, response) => {
    response.sendFile(path.join(clientDistPath, "index.html"));
  });
}

registerSocketHandlers(io);

httpServer.listen(port, host, () => {
  console.log(`Virtual Cosmos server listening on http://${host}:${port}`);
});
