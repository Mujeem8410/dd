const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const http = require('http');
const socketIo = require('socket.io');
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const payment = require("./routes/paymentRoutes");
const bodyParser = require("body-parser");
const exportController = require("./routes/adminExportRoutes");
const chatRoutes = require("./routes/chatRoutes");
const VideoSession = require("./routes/video");
const { configureVideoSocket } = require('./socket/videoHandler');
const { configureNotificationSocket } = require('./socket/notificationHandler');
const emergencyRoute = require('./routes/emergencyRoutes'); 
const morgan = require('morgan');
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");
const app = express();
const server = http.createServer(app);
const defaultOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const envOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.CLIENT_URLS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;

  try {
    const { hostname } = new URL(origin);
    return hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
};

const corsOptions = {
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
};

const io = socketIo(server, {
  cors: corsOptions
});
global.io = io;
io.on("connection", (socket) => {
  socket.onAny((event, ...args) => {
    console.log(`socket ${socket.id} event: ${event}`, args.length ? args[0] : '');
  });
});
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: true }));
app.get('/', (req, res) => res.send('DocMeet API is running...'));
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error("MongoDB connection error:", err));

mongoose.connection.on("error", (err) => {
  console.error("MongoDB runtime error:", err);
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected. Waiting for reconnect...");
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});

server.on("error", (err) => {
  console.error("HTTP server error:", err);
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  return next(err);
});

app.use("/api", authRoutes);
app.use("/api/admin/export", exportController);
app.use("/api/chat", chatRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/patient", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", payment);
app.use('/api/video', VideoSession);
app.use('/api/emergency', emergencyRoute);
app.use(notFoundHandler);
app.use(errorHandler);
configureVideoSocket(io);
configureNotificationSocket(io);
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
