import { useEffect, useState } from "react";

// Returns [notice, notify, clear]. notice is { type: "success"|"error", message } | null
export const useNotification = (autoDismissMs = 4000) => {
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), autoDismissMs);
    return () => clearTimeout(timer);
  }, [notice, autoDismissMs]);

  const notify = (type, message) => setNotice({ type, message });
  const clear = () => setNotice(null);

  return [notice, notify, clear];
};
