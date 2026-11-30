
const dashboardService = require("../services/dashboardService");

// GET /api/dashboard/overview
const getOverview = async (req, res, next) => {
  try {
    const data = await dashboardService.getOverview(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/projects
const getProjectStatistics = async (req, res, next) => {
  try {
    const data = await dashboardService.getProjectStatistics(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/tasks
const getTaskStatistics = async (req, res, next) => {
  try {
    const data = await dashboardService.getTaskStatistics(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/recent-tasks
const getRecentTasks = async (req, res, next) => {
  try {
    const data = await dashboardService.getRecentTasks(req.user.id);

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/productivity
const getProductivity = async (req, res, next) => {
  try {
    const data = await dashboardService.getProductivity(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getProjectStatistics,
  getTaskStatistics,
  getRecentTasks,
  getProductivity,
};
