const express = require("express");
const cors = require("cors");
require("dotenv").config();
const semesterRoutes = require("./routes/semesterRoutes");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middleware/authMiddleware");
const app = express();
const departmentRoutes = require("./routes/departmentRoutes");
const courseRoutes = require("./routes/courseRoutes");

app.use(cors());
app.use(express.json());
app.use("/api/courses", courseRoutes);
app.use("/api/semesters", semesterRoutes);
// Authentication Routes
app.use("/api/auth", authRoutes);

// Department Routes
app.use("/api/departments", departmentRoutes);

// Welcome Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CourseHub API!",
  });
});
app.get("/api/auth/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: req.user,
  });
});

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`CourseHub server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
