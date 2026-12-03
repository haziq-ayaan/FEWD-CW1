import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// In a single-page app the browser doesn't load a new page, so screen readers
// don't announce that anything changed. This live region reads out the new page
// title after each navigation (Lecture 8: client-side route announcements).
export default function RouteAnnouncer() {
  const location = useLocation();
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    // Wait a moment so the new page has set its document.title first
    const timer = setTimeout(() => {
      setAnnouncement(`Navigated to ${document.title}`);
    }, 100);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
}
