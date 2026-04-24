import { useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAcknowledgeAlert,
  useListActiveAlerts,
  getListActiveAlertsQueryKey,
} from "@workspace/api-client-react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { cacheAlerts, readCachedAlerts, type CachedAlert } from "@/lib/geo-cache";
import { EmergencyOverlay } from "@/components/EmergencyOverlay";

/**
 * Wraps authenticated app routes. Polls active alerts (with GPS coords if
 * available) and shows the siren overlay until acknowledged. Caches the most
 * recent payload so the UI still renders if the user goes briefly offline.
 */
export function EmergencyBoundary({ children }: { children: React.ReactNode }) {
  const geo = useGeolocation(true);
  const lat = geo.status === "ready" ? geo.lat : undefined;
  const lng = geo.status === "ready" ? geo.lng : undefined;

  const params = useMemo(() => {
    if (lat == null || lng == null) return undefined;
    return { lat, lng };
  }, [lat, lng]);

  const { data } = useListActiveAlerts(params, {
    query: {
      queryKey: getListActiveAlertsQueryKey(params),
      refetchInterval: 8_000,
    },
  });

  const acknowledge = useAcknowledgeAlert();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (Array.isArray(data) && data.length > 0) {
      cacheAlerts(data as CachedAlert[]);
    }
  }, [data]);

  // Combine live + cached so the overlay survives transient network drops.
  const live = (data as CachedAlert[] | undefined) ?? null;
  const cached = !live ? readCachedAlerts() : null;
  const alerts: CachedAlert[] = live ?? cached ?? [];
  const top = alerts[0];

  function handleAck() {
    if (!top) return;
    acknowledge.mutate(
      { id: top.id },
      {
        onSettled: () => {
          queryClient.invalidateQueries({
            queryKey: getListActiveAlertsQueryKey(params),
          });
        },
      },
    );
  }

  return (
    <>
      {children}
      {top && (
        <EmergencyOverlay
          alert={top}
          onAcknowledge={handleAck}
          acknowledging={acknowledge.isPending}
        />
      )}
    </>
  );
}
