import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const NARROW_VIEW = "(max-width: 800px)";

function fullscreenApiAvailable() {
  return typeof document.documentElement.requestFullscreen === "function";
}

function isDocumentFullscreen() {
  return document.fullscreenElement === document.documentElement;
}

function fullscreenButtonFits() {
  return fullscreenApiAvailable() && !window.matchMedia(NARROW_VIEW).matches;
}

export default function Header() {
  const [offered, setOffered] = useState(() => fullscreenButtonFits());
  const [fullscreen, setFullscreen] = useState(() => isDocumentFullscreen());

  useEffect(() => {
    if (!fullscreenApiAvailable()) return undefined;

    const media = window.matchMedia(NARROW_VIEW);
    const syncOffer = () => setOffered(!media.matches);
    const syncMode = () => setFullscreen(isDocumentFullscreen());

    syncOffer();
    syncMode();
    media.addEventListener("change", syncOffer);
    document.addEventListener("fullscreenchange", syncMode);
    return () => {
      media.removeEventListener("change", syncOffer);
      document.removeEventListener("fullscreenchange", syncMode);
    };
  }, []);

  async function toggleFullscreen() {
    try {
      if (isDocumentFullscreen()) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* A rejected request leaves the ordinary layout in place. */
    }
    setFullscreen(isDocumentFullscreen());
  }

  return (
    <header className="site-header">
      <div className="brand-bar">
        <Link to="/2" className="brand">
          <span className="mark-frame">
            <img className="mark" src={`${import.meta.env.BASE_URL}bobrazavr.png`} alt="Бобр" width="88" height="88" />
          </span>
          <span className="wordmark">
            <span className="wordmark-kicker">Математика · 1–4 класс</span>
            <span className="wordmark-name">Бобразавр</span>
          </span>
        </Link>
        {offered ? (
          <button type="button" className="text-btn fullscreen-toggle" aria-pressed={fullscreen} onClick={toggleFullscreen}>
            {fullscreen ? "Обычный режим" : "Полноэкранный режим"}
          </button>
        ) : null}
      </div>
      <svg className="header-wave" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 28c80 22 160 22 240 0s160-22 240 0 160 22 240 0 160-22 240 0 160 22 240 0 160-22 240 0v28H0Z" />
      </svg>
    </header>
  );
}
