import axios from "axios";
import { supabase } from "./supabase";

// Central HTTP client. `withCredentials` lets the customer session cookie ride
// along (Phase 4). For staff/admin, the request interceptor attaches the
// current Supabase access token as a Bearer header.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
