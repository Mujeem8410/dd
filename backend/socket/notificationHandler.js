const configureNotificationSocket = (io) => {
  // This can be extended for user-specific rooms if needed
  // For now, broadcast to all connected clients

  // Handle chat messages
  io.on('connection', (socket) => {
    socket.on('chat-message', (messageData) => {
      // Broadcast the message to all clients in the same room
      socket.to(messageData.roomId).emit('chat-message', messageData);
    });

    socket.on('typing', (data) => {
      // Broadcast typing indicator to other clients in the room
      socket.to(data.roomId).emit('typing', {
        user: data.user,
        isTyping: data.isTyping
      });
    });
  });
};

module.exports = { configureNotificationSocket };