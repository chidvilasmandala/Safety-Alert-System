import { useEffect, useState } from "react";

export type GeoState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "denied"; message: string }
  | { status: "ready"; lat: number; lng: number; accuracy: number };

export function useGeolocation(autoStart = true): GeoState & {
  request: () => void;
} {
  const [state, setState] = useState<GeoState>({ status: "idle" });

  const request = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState({ status: "denied", message: "Geolocation not supported" });
      return;
    }
    setState({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          status: "ready",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        setState({
          status: "denied",
          message: err.message || "Location permission denied",
        });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60_000 },
    );
  };

  useEffect(() => {
    if (autoStart) request();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return { ...state, request };
}
