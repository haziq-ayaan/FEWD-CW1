import { Link } from "react-router-dom";

// App logo/name, used in the header and on the login/register pages
export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="brand">
      <span className="brand__mark" aria-hidden="true">
        ✓
      </span>
      Study Planner
    </Link>
  );
}
