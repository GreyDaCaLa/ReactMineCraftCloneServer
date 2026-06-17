import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import router from "./routes/routes.js";
import {
  get_AllWorlds,
  get_WorldContent,
  update_WorldCubes,
  update_WorldPlayers,
  add_WorldPlayer,
} from "./worlds.js";

const PORT = process.env.PORT || 5000;
const HEARTBEAT_MS = 100;

const app = express();
const httpserver = http.createServer(app);
const io = new Server(httpserver, {
  cors: { origin: "*" },
});

app.use(cors());
app.use(router);

io.on("connection", (socket) => {
  // register the new player and remember their number on the socket
  const playernum = add_WorldPlayer({ pos: [-10, -10, -10] });
  socket.data.playernum = playernum;
  console.log(`player ${playernum} connected (${socket.id})`);

  io.to(socket.id).emit("S_GiveWorld", get_WorldContent());
  io.to(socket.id).emit("S_GiveplayerNum", playernum);

  socket.on("C_addBlock", (params) => {
    update_WorldCubes("add", params);
    socket.broadcast.emit("S_BlockAdded", {
      pos: params.pos,
      texture: params.texture,
    });
  });

  socket.on("C_removeBlock", (params) => {
    update_WorldCubes("remove", params);
    socket.broadcast.emit("S_BlockRemoved", { pos: params.pos });
  });

  socket.on("C_resetBlocks", (params) => {
    update_WorldCubes("reset", params);
    io.emit("S_BlocksReset", {});
  });

  socket.on("C_SetName", (params) => {
    update_WorldPlayers("name", {
      worldname: params.worldname,
      playernum: socket.data.playernum,
      name: String(params.name || "").slice(0, 16) || "Player",
    });
  });

  socket.on("C_UpdateMove", (params) => {
    // identity comes from the socket, not from the client payload
    update_WorldPlayers("move", {
      worldname: params.worldname,
      playernum: socket.data.playernum,
      pos: params.pos,
    });
  });

  // chat relay: forward to everyone EXCEPT the sender. The sender already shows
  // their own line optimistically (client online_sendChat), so echoing it back
  // would duplicate it -- same pattern as the block broadcasts above.
  socket.on("C_chat", (params) => {
    const name = String(params?.name || "").slice(0, 16) || "Player";
    const text = String(params?.text || "").slice(0, 120);
    if (!text) return;
    socket.broadcast.emit("S_chat", { name, text });
  });

  function removePlayer() {
    if (socket.data.playernum != null) {
      update_WorldPlayers("remove", { playernum: socket.data.playernum });
      console.log(`player ${socket.data.playernum} removed`);
      socket.data.playernum = null;
    }
  }

  socket.on("C_RemovePlayer", removePlayer);
  socket.on("disconnect", removePlayer);
});

// position updates are broadcast on a fixed tick instead of per-message
setInterval(() => {
  const all = get_AllWorlds();
  for (const world of Object.keys(all)) {
    io.emit("S_HeartBeat", { players: all[world].players });
  }
}, HEARTBEAT_MS);

httpserver.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
