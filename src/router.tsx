import { createBrowserRouter } from "react-router-dom";
import Landing from "./portals/Landing";
import NotFound from "./components/NotFound";
import CustomerHome from "./portals/customer/CustomerHome";
import StaffHome from "./portals/staff/StaffHome";
import AdminHome from "./portals/admin/AdminHome";
import PlatformHome from "./portals/platform/PlatformHome";

// Route groups map to the landing page, the customer entry point, and the
// three portals (each gates on the correct role internally).
//   /          -> landing (portal chooser)
//   /s/:slug   -> customer (mobile, scanned from the QR)
//   /staff/*   -> counter staff
//   /admin/*   -> shop owner
//   /platform/* -> platform super-admin
export const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "/s/:slug", element: <CustomerHome /> },
  { path: "/staff/*", element: <StaffHome /> },
  { path: "/admin/*", element: <AdminHome /> },
  { path: "/platform/*", element: <PlatformHome /> },
  { path: "*", element: <NotFound /> },
]);
