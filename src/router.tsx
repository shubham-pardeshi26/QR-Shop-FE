import { createBrowserRouter, Navigate } from "react-router-dom";
import CustomerHome from "./portals/customer/CustomerHome";
import StaffHome from "./portals/staff/StaffHome";
import AdminHome from "./portals/admin/AdminHome";
import PlatformHome from "./portals/platform/PlatformHome";

// Route groups map to the three portals plus the customer entry point.
//   /s/:slug   -> customer (mobile, scanned from the QR)
//   /staff/*   -> counter staff
//   /admin/*   -> shop owner
//   /platform/* -> platform super-admin
export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/platform" replace /> },
  { path: "/s/:slug", element: <CustomerHome /> },
  { path: "/staff/*", element: <StaffHome /> },
  { path: "/admin/*", element: <AdminHome /> },
  { path: "/platform/*", element: <PlatformHome /> },
]);
