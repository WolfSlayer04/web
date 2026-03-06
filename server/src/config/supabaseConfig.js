import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Debes definir SUPABASE_URL y SUPABASE_KEY en el archivo .env");
}

// Cliente con service_role (sin RLS) para operaciones admin
export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Crea un cliente Supabase con el JWT del usuario actual.
 * Esto permite que RLS se aplique correctamente —
 * el usuario solo verá sus propios datos.
 */
export const createUserClient = (accessToken) => {
  return createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
};