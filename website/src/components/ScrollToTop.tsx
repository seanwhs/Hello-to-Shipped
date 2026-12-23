import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Scroll to top on route change (anchor hashes still work within a page). */
export function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, search, hash]);
  return null;
}
