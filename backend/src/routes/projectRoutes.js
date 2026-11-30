
const express = require("express");
const router = express.Router();

const projectController = require("../controllers/projectController");
const authMiddleware = require("../middlewares/authMiddleware");

// All project routes require authentication
router.use(authMiddleware);

// GET all projects
router.get("/", projectController.getAllProjects);

// GET one project
router.get("/:id", projectController.getProjectById);

// CREATE project
router.post("/", projectController.createProject);



// PATCH: Update selected fields
router.patch("/:id", projectController.patchProject);

// DELETE project
router.delete("/:id", projectController.deleteProject);

module.exports = router;
