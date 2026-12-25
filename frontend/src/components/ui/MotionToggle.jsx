import { useEffect, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";

/** Stops everything that moves by itself, for the rest of the visit. */
const MotionToggle = () => {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) document.documentElement.dataset.motion = "off";
    else delete document.documentElement.dataset.motion;
  }, [paused]);

  return (
    <button type="button" className="motion-toggle" onClick={() => setPaused((p) => !p)}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" />}
      </svg>
      <span className="vh">{paused ? t.motion.play : t.motion.pause}</span>
    </button>
  );
};

export default MotionToggle;
