
const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const authMiddleware = require("../middlewares/authMiddleware");

// Protect all dashboard endpoints
router.use(authMiddleware);

router.get("/overview", dashboardController.getOverview);
router.get("/projects", dashboardController.getProjectStatistics);
router.get("/tasks", dashboardController.getTaskStatistics);
router.get("/recent-tasks", dashboardController.getRecentTasks);
router.get("/productivity", dashboardController.getProductivity);

module.exports = router;
