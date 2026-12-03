import { useEffect } from "react";

// Sets the browser tab title for each page. Screen readers also read the title,
// so it tells users which page they are on after client-side navigation.
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Study Planner` : "Study Planner";
  }, [title]);
}
