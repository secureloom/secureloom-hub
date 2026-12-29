import config from '../config.js';
export const ready = Boolean(config.supabaseUrl && config.supabaseKey);
export const db = ready ? window.supabase.createClient(config.supabaseUrl, config.supabaseKey) : null;
// Turn Supabase's {data,error} result into data or a thrown error.
export async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
