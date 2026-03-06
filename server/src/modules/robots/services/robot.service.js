import {
  createRobotRepo,
  insertSelectorsRepo,
  getAllRobotsRepo,
  getRobotByIdRepo,
  deleteRobotRepo
} from "../repositories/robot.repository.js";

export const createRobotService = async (payload, userId) => {
  if (!payload.name || !payload.url || !payload.selectors?.length) {
    throw new Error("Datos incompletos");
  }

  // Crear robot con user_id
  const robot = await createRobotRepo(payload, userId);

  // Preparar selectores
  const selectorsFormatted = payload.selectors.map(sel => ({
    robot_id: robot.id,
    field_name: sel.field_name,
    css_selector: sel.css_selector
  }));

  await insertSelectorsRepo(selectorsFormatted);

  return await getRobotByIdRepo(robot.id, userId);
};

export const getAllRobotsService = async (userId) => {
  return await getAllRobotsRepo(userId);
};

export const getRobotByIdService = async (id, userId) => {
  return await getRobotByIdRepo(id, userId);
};

export const deleteRobotService = async (id, userId) => {
  return await deleteRobotRepo(id, userId);
};