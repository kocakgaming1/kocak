const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname)));

io.on("connection", (socket) => {

  socket.on("join-room", (room) => {

    room = String(room || "").trim();

    if (!room) return;

    const users =
      io.sockets.adapter.rooms.get(room);

    const count = users ? users.size : 0;

    if (count >= 2) {
      socket.emit("room-full");
      return;
    }

    socket.join(room);

    socket.data.room = room;

    socket.emit("room-joined", {
      initiator: count === 0
    });

    if (count === 1) {
      socket.to(room).emit("peer-ready");
    }

  });


  socket.on("offer", data => {
    socket.to(data.room)
      .emit("offer", data.offer);
  });


  socket.on("answer", data => {
    socket.to(data.room)
      .emit("answer", data.answer);
  });


  socket.on("ice-candidate", data => {
    socket.to(data.room)
      .emit(
        "ice-candidate",
        data.candidate
      );
  });


  socket.on("hangup", () => {

    const room = socket.data.room;

    if (room) {
      socket.to(room)
        .emit("remote-hangup");
    }

  });


  socket.on("disconnect", () => {

    const room = socket.data.room;

    if (room) {
      socket.to(room)
        .emit("peer-left");
    }

  });

});


const PORT =
  process.env.PORT || 3000;


server.listen(PORT, () => {

  console.log(
    `NexaCall berjalan di port ${PORT}`
  );

});
