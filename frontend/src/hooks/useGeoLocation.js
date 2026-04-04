import { useState } from "react";

export default function useGeoLocation() {
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState("");

  const getCurrentLocation = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const msg = "Geolocation not supported";
        setLocError(msg);
        return reject(new Error(msg));
      }

      setLocLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocLoading(false);
          setLocError("");
          resolve({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          setLocLoading(false);
          setLocError(err.message || "Location permission denied");
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });

  return { getCurrentLocation, locLoading, locError };
}