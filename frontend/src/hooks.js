import { useCallback, useEffect, useState } from "react";

// loading, error and data for one request; reload() runs it again.
export function useLoad(fn, deps) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: "" }));
    fn().then(
      (data) => live && setState({ data, error: "", loading: false }),
      (e) => live && setState({ data: null, error: e.message, loading: false }),
    );
    return () => {
      live = false;
    };
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((up) => setState((s) => ({ ...s, data: up(s.data) })), []);
  return { ...state, reload, setData };
}
