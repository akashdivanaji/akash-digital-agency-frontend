
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import API from "../api";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestController = useRef(null);
  const requestId = useRef(0);
  const mounted = useRef(false);

  // Load website settings from the backend.
  const loadSettings = useCallback(async () => {
    // Cancel any previous settings request.
    if (requestController.current) {
      requestController.current.abort();
    }

    const controller = new AbortController();
    requestController.current = controller;

    const currentRequestId = ++requestId.current;

    setLoading(true);
    setError(null);

    try {
      const { data } = await API.get("/api/settings", {
        signal: controller.signal,
      });

      // Ignore outdated requests.
      if (
        !mounted.current ||
        currentRequestId !== requestId.current
      ) {
        return;
      }

      setSettings(data);
      setError(null);

    } catch (err) {
      // Ignore cancelled requests.
      if (
        err.code === "ERR_CANCELED" ||
        err.name === "CanceledError"
      ) {
        return;
      }

      if (
        !mounted.current ||
        currentRequestId !== requestId.current
      ) {
        return;
      }

      console.error("Settings load failed:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load website settings."
      );

    } finally {
      if (
        mounted.current &&
        currentRequestId === requestId.current
      ) {
        setLoading(false);
      }
    }
  }, []);

  // Initial settings load and cleanup.
  useEffect(() => {
    mounted.current = true;

    loadSettings();

    return () => {
      mounted.current = false;

      if (requestController.current) {
        requestController.current.abort();
        requestController.current = null;
      }
    };
  }, [loadSettings]);

  // Shared context values.
  const contextValue = {
    settings,
    loading,
    error,
    reloadSettings: loadSettings,
  };

  return (
    <SiteContext.Provider value={contextValue}>
      {children}
    </SiteContext.Provider>
  );
}

// Custom hook to access website settings.
export function useSite() {
  const context = useContext(SiteContext);

  if (!context) {
    throw new Error(
      "useSite must be used inside a SiteProvider."
    );
  }

  return context;
}

export default SiteContext;
