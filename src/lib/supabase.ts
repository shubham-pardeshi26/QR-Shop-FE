import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL ?? "";
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

// Used only for staff/admin authentication (email/password). All data access
// goes through the FastAPI backend, not this client.
export const supabase = createClient(url, anonKey);
