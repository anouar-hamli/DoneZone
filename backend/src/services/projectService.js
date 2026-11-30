
const prisma = require("../config/database");

// GET all projects belonging to the authenticated user
const getAllProjects = async (userId) => {
  return await prisma.project.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
};

// GET one project
const getProjectById = async (projectId, userId) => {
  return await prisma.project.findFirst({
    where: {
      id: projectId,
      userId,
    },
  });
};

// CREATE project
const createProject = async (projectData, userId) => {
  const { title, description, status, startDate, endDate } = projectData;

  return await prisma.project.create({
    data: {
      title,
      description,
      status,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      userId,
    },
  });
};


// PATCH: Update only provided fields
const patchProject = async (projectId, userId, projectData) => {
  const existingProject = await getProjectById(projectId, userId);

  if (!existingProject) {
    throw new Error("Project not found");
  }

  const allowedFields = [
    "title",
    "description",
    "status",
    "startDate",
    "endDate",
  ];

  const data = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(projectData, field)) {
      data[field] = projectData[field];
    }
  }

  if (data.startDate !== undefined) {
    data.startDate = data.startDate ? new Date(data.startDate) : null;
  }

  if (data.endDate !== undefined) {
    data.endDate = data.endDate ? new Date(data.endDate) : null;
  }

  return await prisma.project.update({
    where: { id: projectId },
    data,
  });
};

// DELETE project
const deleteProject = async (projectId, userId) => {
  const existingProject = await getProjectById(projectId, userId);

  if (!existingProject) {
    throw new Error("Project not found");
  }

  return await prisma.project.delete({
    where: { id: projectId },
  });
};

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  patchProject,
  deleteProject,
};
