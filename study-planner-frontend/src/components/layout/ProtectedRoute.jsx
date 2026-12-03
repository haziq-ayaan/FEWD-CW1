import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

// Wraps routes that need a logged-in user. If there's no valid session, redirect
// to /login and remember where the user was trying to go, so we can send them
// back there after they log in.
// Note: this only controls what the UI shows. The real protection is on the server,
// which checks the token on every request.
export function ProtectedRoute() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

// The opposite: logged-in users don't need to see the login/register pages.
// Straight after logging in this also sends the user on to the page they
// originally asked for (saved by ProtectedRoute), or the dashboard by default.
export function GuestRoute() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  if (isLoggedIn) {
    return <Navigate to={location.state?.from?.pathname || "/dashboard"} replace />;
  }
  return <Outlet />;
}
