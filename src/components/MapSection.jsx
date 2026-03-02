import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import { useEffect, useState, useRef } from "react";
import L from "leaflet";

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [30, 30],
});

const evIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3209/3209265.png",
  iconSize: [28, 28],
});

// 🔥 Zoom + Auto Popup Controller
function FocusMap({ selectedStation }) {
  const map = useMap();

  useEffect(() => {
    if (selectedStation) {
      map.flyTo(selectedStation, 18, {
        duration: 1.5,
      });
    }
  }, [selectedStation]);

  return null;
}

export default function MapSection({
  stations,
  setStations,
  userLocation,
  setUserLocation,
  selectedStation,
  boundingBox,
  darkMode,
  setRouteInfo,
  setLoading,
}) {
  const [position, setPosition] = useState([17.385, 78.4867]);
  const [routeCoords, setRouteCoords] = useState([]);

  const markerRefs = useRef({});

  // Auto detect location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      setUserLocation([lat, lon]);
      setPosition([lat, lon]);
      fetchNearbyStations(lat, lon);
    });
  }, []);

  // City search
  useEffect(() => {
    if (boundingBox) fetchCityStations(boundingBox);
  }, [boundingBox]);

  // Route
  useEffect(() => {
    if (!selectedStation || !userLocation) return;
    fetchRoute(userLocation, selectedStation);

    // Open popup automatically
    const key = selectedStation.join(",");
    if (markerRefs.current[key]) {
      markerRefs.current[key].openPopup();
    }
  }, [selectedStation]);

  const fetchNearbyStations = async (lat, lon) => {
    setLoading(true);

    const query = `
      [out:json];
      node["amenity"="charging_station"](around:15000,${lat},${lon});
      out;
    `;

    const res = await fetch(
      "https://overpass-api.de/api/interpreter",
      { method: "POST", body: query }
    );

    const data = await res.json();
    setStations(data.elements);
    setLoading(false);
  };

  const fetchCityStations = async (bbox) => {
    setLoading(true);

    const [south, north, west, east] = bbox;

    const query = `
      [out:json];
      node["amenity"="charging_station"](${south},${west},${north},${east});
      out;
    `;

    const res = await fetch(
      "https://overpass-api.de/api/interpreter",
      { method: "POST", body: query }
    );

    const data = await res.json();
    setStations(data.elements);
    setLoading(false);
  };

  const fetchRoute = async (start, end) => {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`
    );

    const data = await res.json();

    if (data.routes.length > 0) {
      const route = data.routes[0];

      const coords = route.geometry.coordinates.map((c) => [
        c[1],
        c[0],
      ]);

      setRouteCoords(coords);

      setRouteInfo({
        distance: (route.distance / 1000).toFixed(2),
        duration: (route.duration / 60).toFixed(1),
      });
    }
  };

  return (
    <MapContainer
      center={position}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution="© CartoDB"
        url={
          darkMode
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        }
      />

      {/* Focus controller */}
      <FocusMap selectedStation={selectedStation} />

      {/* User Marker */}
      <Marker position={position} icon={userIcon}>
        <Popup>You are here 📍</Popup>
      </Marker>

      {/* EV Stations */}
      {stations.map((station) => {
        const pos = [station.lat, station.lon];
        const key = pos.join(",");

        return (
          <Marker
            key={station.id}
            position={pos}
            icon={evIcon}
            ref={(ref) => (markerRefs.current[key] = ref)}
          >
            <Popup>
              ⚡ {station.tags?.name || "EV Charging Station"}
            </Popup>
          </Marker>
        );
      })}

      {/* Route */}
      {routeCoords.length > 0 && (
        <Polyline
          positions={routeCoords}
          pathOptions={{
            color: darkMode ? "#00FFAA" : "#007bff",
            weight: 5,
          }}
        />
      )}
    </MapContainer>
  );
}