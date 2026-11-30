
const express = require("express");

const app = express();

// Parse JSON
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "DoneZone API is running"
    });
});

module.exports = app;
