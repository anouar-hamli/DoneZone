
const prisma = require("../config/database");

// Helper: find a project owned by the authenticated user
const getAllTasks = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const where = {
    project: {
      userId,
    },
  };

  const [tasks, totalTasks] = await Promise.all([
    prisma.task.findMany({
      where,

      include: {
        project: {
          select: {
            id: true,
            title: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },

      skip,
      take: limit,
    }),

    prisma.task.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(totalTasks / limit);

  return {
    tasks,
    pagination: {
      currentPage: page,
      limit,
      totalTasks,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

// GET one task
const getTaskById = async (taskId, userId) => {
  return await prisma.task.findFirst({
    where: {
      id: taskId,
      project: {
        userId,
      },
    },
    include: {
      project: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });
};

// CREATE task
const createTask = async (taskData, userId) => {
  const {
    title,
    description,
    status,
    priority,
    dueDate,
    projectId,
  } = taskData;

  const project = await findUserProject(projectId, userId);

  if (!project) {
    const error = new Error("Project not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.task.create({
    data: {
      title,
      description,
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId,
    },
  });
};



// PATCH: Update only provided fields
const patchTask = async (taskId, userId, taskData) => {
  const existingTask = await getTaskById(taskId, userId);

  if (!existingTask) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  const allowedFields = [
    "title",
    "description",
    "status",
    "priority",
    "dueDate",
    "projectId",
  ];

  const data = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(taskData, field)) {
      data[field] = taskData[field];
    }
  }

  // Validate new project ownership if projectId is provided
  if (data.projectId !== undefined) {
    const project = await findUserProject(data.projectId, userId);

    if (!project) {
      const error = new Error("Project not found");
      error.statusCode = 404;
      throw error;
    }
  }

  if (data.dueDate !== undefined) {
    data.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }

  return await prisma.task.update({
    where: {
      id: taskId,
    },
    data,
  });
};

// DELETE task
const deleteTask = async (taskId, userId) => {
  const existingTask = await getTaskById(taskId, userId);

  if (!existingTask) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.task.delete({
    where: {
      id: taskId,
    },
  });
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  patchTask,
  deleteTask,
};
