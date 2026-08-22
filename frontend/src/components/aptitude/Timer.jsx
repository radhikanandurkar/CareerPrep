import { useEffect, useState } from "react";
import { formatClock } from "../../utils/aptitudeFormat.js";

// Purely presentational countdown, driven by an absolute `expiresAt`
// timestamp rather than a decrementing prop, so it stays correct even if
// the tab was backgrounded for a while. Calls `onExpire` once when it
// crosses zero.
const Timer = ({ expiresAt, onExpire }) => {
  const [remaining, setRemaining] = useState(() => Math.max(0, (new Date(expiresAt) - Date.now()) / 1000));

  useEffect(() => {
    const tick = () => {
      const secondsLeft = Math.max(0, (new Date(expiresAt) - Date.now()) / 1000);
      setRemaining(secondsLeft);
      if (secondsLeft <= 0) onExpire?.();
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  const isWarning = remaining <= 60;

  return (
    <span className={`aptitude-timer ${isWarning ? "aptitude-timer--warning" : ""}`}>
      <i className="bi bi-stopwatch"></i>
      {formatClock(remaining)}
    </span>
  );
};

export default Timer;
