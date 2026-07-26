import { useCallback, useState } from 'react';

interface GeoState {
  lat: number | null;
  lng: number | null;
  loading: boolean;
  error: string | null;
  permissionDenied: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    lat: null,
    lng: null,
    loading: false,
    error: null,
    permissionDenied: false,
  });

  const requestLocation = useCallback((): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        setState((s) => ({ ...s, error: 'Geolocation is not supported on this device.' }));
        resolve(null);
        return;
      }

      setState((s) => ({ ...s, loading: true, error: null }));
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setState({ lat: latitude, lng: longitude, loading: false, error: null, permissionDenied: false });
          resolve({ lat: latitude, lng: longitude });
        },
        (err) => {
          const denied = err.code === err.PERMISSION_DENIED;
          setState((s) => ({
            ...s,
            loading: false,
            error: denied ? 'Location access was denied.' : 'Could not determine your location.',
            permissionDenied: denied,
          }));
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
      );
    });
  }, []);

  return { ...state, requestLocation };
}
