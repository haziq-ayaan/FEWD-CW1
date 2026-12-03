import { Outlet } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import RouteAnnouncer from "./RouteAnnouncer";
import { TasksProvider } from "../../context/TasksProvider";
import { ToastProvider } from "../../context/ToastProvider";

// Layout for every logged-in page: skip link, header/nav, then the current page
// is rendered where <Outlet /> sits (nested routes, Lecture 4).
// TasksProvider sits here so tasks are only loaded once the user is logged in,
// and are shared by every page inside the layout. ToastProvider lets any page
// show a short confirmation message.
export default function AppLayout() {
  return (
    <TasksProvider>
      <ToastProvider>
        <div className="app-shell">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" className="page" tabIndex={-1}>
            <Outlet />
          </main>
          <footer className="site-footer">
            Study Planner - Front-End Web Development coursework
          </footer>
          <RouteAnnouncer />
        </div>
      </ToastProvider>
    </TasksProvider>
  );
}
