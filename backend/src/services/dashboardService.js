
const prisma = require("../config/database");

// 1. General dashboard overview
const getOverview = async (userId) => {
  const [
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
  ] = await Promise.all([
    prisma.project.count({
      where: { userId },
    }),

    prisma.task.count({
      where: {
        project: { userId },
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "COMPLETED",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "TODO",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "IN_PROGRESS",
      },
    }),
  ]);

  const completionRate =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    completionRate,
  };
};

// 2. Project statistics
const getProjectStatistics = async (userId) => {
  const [
    totalProjects,
    planningProjects,
    inProgressProjects,
    completedProjects,
  ] = await Promise.all([
    prisma.project.count({
      where: { userId },
    }),

    prisma.project.count({
      where: {
        userId,
        status: "PLANNING",
      },
    }),

    prisma.project.count({
      where: {
        userId,
        status: "IN_PROGRESS",
      },
    }),

    prisma.project.count({
      where: {
        userId,
        status: "COMPLETED",
      },
    }),
  ]);

  return {
    totalProjects,
    planningProjects,
    inProgressProjects,
    completedProjects,
  };
};

// 3. Task statistics
const getTaskStatistics = async (userId) => {
  const [
    totalTasks,
    todoTasks,
    inProgressTasks,
    completedTasks,
    lowPriorityTasks,
    mediumPriorityTasks,
    highPriorityTasks,
  ] = await Promise.all([
    prisma.task.count({
      where: { project: { userId } },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "TODO",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "IN_PROGRESS",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        status: "COMPLETED",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        priority: "LOW",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        priority: "MEDIUM",
      },
    }),

    prisma.task.count({
      where: {
        project: { userId },
        priority: "HIGH",
      },
    }),
  ]);

  return {
    totalTasks,
    status: {
      todo: todoTasks,
      inProgress: inProgressTasks,
      completed: completedTasks,
    },
    priority: {
      low: lowPriorityTasks,
      medium: mediumPriorityTasks,
      high: highPriorityTasks,
    },
  };
};

// 4. Recent tasks
const getRecentTasks = async (userId) => {
  return await prisma.task.findMany({
    where: {
      project: { userId },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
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

// 5. Productivity chart
const getProductivity = async (userId) => {
  const now = new Date();

  // Last 7 days, starting at midnight
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 6);
  startDate.setHours(0, 0, 0, 0);

  const completedTasks = await prisma.task.findMany({
    where: {
      project: { userId },
      status: "COMPLETED",
      updatedAt: {
        gte: startDate,
        lte: now,
      },
    },
    select: {
      updatedAt: true,
    },
  });

  // Prepare all 7 days, including days with zero completed tasks
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    return {
      date: date.toISOString().slice(0, 10),
      completedTasks: 0,
    };
  });

  // Count completed tasks per day
  for (const task of completedTasks) {
    const date = new Date(task.updatedAt);
    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const day = days.find((item) => item.date === key);

    if (day) {
      day.completedTasks++;
    }
  }

  return days;
};

module.exports = {
  getOverview,
  getProjectStatistics,
  getTaskStatistics,
  getRecentTasks,
  getProductivity,
};
