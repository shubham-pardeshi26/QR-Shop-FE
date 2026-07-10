import axios from "axios";
import { getCustomerToken } from "./customerSession";
import { supabase } from "./supabase";

// Central HTTP client. `withCredentials` keeps the customer cookie working
// same-origin as a fallback.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  withCredentials: true,
});

// Auth header selection:
//   • /public/* (customer)  → the password-less customer token (localStorage)
//   • everything else       → the Supabase access token (staff/admin)
api.interceptors.request.use(async (config) => {
  const url = config.url ?? "";
  if (url.startsWith("/public/")) {
    const customerToken = getCustomerToken();
    if (customerToken) config.headers.Authorization = `Bearer ${customerToken}`;
    return config;
  }
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
