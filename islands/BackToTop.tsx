import { useEffect, useState } from "preact/hooks";

// A floating button that appears once the page is scrolled down, and returns
// to the top.
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(scrollY > 400);
    update(); // the browser may restore a scrolled position on Back
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  function goToTop() {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    // The button is about to hide, so keyboard users continue from the header.
    document.querySelector<HTMLElement>(".site-name")?.focus({
      preventScroll: true,
    });
  }

  return (
    <button
      type="button"
      class={`chunky-button chunky-button-yellow back-to-top ${visible ? "back-to-top-visible" : ""}`}
      aria-label="Back to top"
      title="Back to top"
      onClick={goToTop}
    >
      <svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">
        <path d="M4 1h2v1h1v1h1v1h1v2H7V5H6v4H4V5H3v1H1V4h1V3h1V2h1z" />
      </svg>
    </button>
  );
}
