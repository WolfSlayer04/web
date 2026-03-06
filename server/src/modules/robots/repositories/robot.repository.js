import { supabase } from "../../../config/supabaseConfig.js";

/* Crear robot — ahora incluye user_id */
export const createRobotRepo = async (robotData, userId) => {
  const { data, error } = await supabase
    .from("robots")
    .insert([{
      name: robotData.name,
      url: robotData.url,
      cron_expression: robotData.cron_expression || null,
      user_id: userId,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

/* Insertar selectores */
export const insertSelectorsRepo = async (selectors) => {
  const { error } = await supabase
    .from("selectors")
    .insert(selectors);

  if (error) throw error;
};

/* Obtener todos los robots del usuario */
export const getAllRobotsRepo = async (userId) => {
  const { data, error } = await supabase
    .from("robots")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

/* Obtener un robot con sus selectores (verificando que pertenece al usuario) */
export const getRobotByIdRepo = async (id, userId) => {
  const { data, error } = await supabase
    .from("robots")
    .select(`
      *,
      selectors (*)
    `)
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error) throw error;
  return data;
};

/* Eliminar robot (verificando que pertenece al usuario) */
export const deleteRobotRepo = async (id, userId) => {
  const { error } = await supabase
    .from("robots")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
};