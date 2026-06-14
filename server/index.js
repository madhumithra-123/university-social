const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./src/config/db");
require("dotenv").config();

const authRoutes = require("./src/routes/auth.routes");
const postRoutes = require("./src/routes/post.routes");
const userRoutes = require("./src/routes/user.routes");
const errorHandler = require("./src/middlewares/error.middleware");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, credentials: true },
});

// Store online users
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins with their userId
  socket.on("join", (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} is online`);
  });

  // Disconnect
  socket.on("disconnect", () => {
    onlineUsers.forEach((socketId, userId) => {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        console.log(`User ${userId} went offline`);
      }
    });
  });
});

// Make io and onlineUsers accessible in controllers
app.set("io", io);
app.set("onlineUsers", onlineUsers);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => res.json({ message: "Server running ✅" }));
app.use(errorHandler);

connectDB().then(() => {
  server.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT} ✅`);
  });
});

const uploadRoutes = require("./src/routes/upload.routes");
app.use("/api/upload", uploadRoutes);

const clubRoutes = require("./src/routes/club.routes");
app.use("/api/clubs", clubRoutes);

const noticeRoutes = require("./src/routes/notice.routes");
app.use("/api/notices", noticeRoutes);

const calendarRoutes = require("./src/routes/calendar.routes");
app.use("/api/calendar", calendarRoutes);