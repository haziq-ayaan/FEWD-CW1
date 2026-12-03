import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Page not found");
  return (
    <main className="auth-page" id="main-content">
      <div className="card auth-card">
        <h1>Page not found</h1>
        <p className="subtitle">We couldn't find the page you were looking for.</p>
        <Link to="/dashboard" className="btn btn-primary">
          Go to the dashboard
        </Link>
      </div>
    </main>
  );
}
