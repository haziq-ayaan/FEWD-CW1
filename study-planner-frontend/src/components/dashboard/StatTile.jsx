import { Link } from "react-router-dom";

// One headline number with a label. A single number reads faster as a big
// figure than as a chart. Each tile links to the task list with a matching filter.
export default function StatTile({ value, label, detail, tone = "default", to, onClick }) {
  const content = (
    <>
      <span className="stat-tile__value">{value}</span>
      <span className="stat-tile__label">{label}</span>
      {detail && <span className="stat-tile__detail">{detail}</span>}
    </>
  );

  return (
    <li className={`stat-tile stat-tile--${tone}`}>
      {to ? (
        <Link to={to} className="stat-tile__link" onClick={onClick}>
          {content}
        </Link>
      ) : (
        <div className="stat-tile__link">{content}</div>
      )}
    </li>
  );
}
