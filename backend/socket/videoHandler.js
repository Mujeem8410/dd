const videoRooms = new Map();

const configureVideoSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("✅ Video socket connected:", socket.id);

    socket.on("join-video-room", (roomId) => {
      if (!roomId) return;
      socket.join(roomId);
      if (!videoRooms.has(roomId)) videoRooms.set(roomId, new Set());
      videoRooms.get(roomId).add(socket.id);
      console.log(`👥 ${socket.id} joined room ${roomId}`);
      socket.to(roomId).emit("user-joined", socket.id);
    });

    socket.on("offer", (offer, roomId) => {
      console.log(`📤 Offer from ${socket.id} -> ${roomId}`);
      socket.to(roomId).emit("offer", offer);
    });

    socket.on("answer", (answer, roomId) => {
      console.log(`📥 Answer from ${socket.id} -> ${roomId}`);
      socket.to(roomId).emit("answer", answer);
    });

    socket.on("ice-candidate", (candidate, roomId) => {
      socket.to(roomId).emit("ice-candidate", candidate);
    });

    socket.on("disconnect", () => {
      console.log("🔌 Disconnected:", socket.id);
      videoRooms.forEach((users, roomId) => {
        if (users.has(socket.id)) {
          users.delete(socket.id);
          socket.to(roomId).emit("user-left", socket.id);
          if (users.size === 0) videoRooms.delete(roomId);
        }
      });
    });
  });
};

module.exports = { configureVideoSocket, videoRooms };
