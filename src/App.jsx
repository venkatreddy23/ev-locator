import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import MapSection from "./components/MapSection";

function App() {
  const [stations, setStations] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [boundingBox, setBoundingBox] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    darkMode
      ? document.documentElement.classList.add("dark")
      : document.documentElement.classList.remove("dark");
  }, [darkMode]);

  function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  const fetchSuggestions = async (query) => {
    if (!query) return setSuggestions([]);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5`
    );
    const data = await res.json();
    setSuggestions(data);
  };

  const handleSearch = async () => {
    if (!searchQuery) return;
    setLoading(true);

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}`
    );
    const data = await res.json();

    if (data.length > 0) {
      setBoundingBox(data[0].boundingbox);
      setUserLocation([
        parseFloat(data[0].lat),
        parseFloat(data[0].lon),
      ]);
    }

    setSuggestions([]);
    setSelectedStation(null);
    setRouteInfo(null);
    setLoading(false);
  };

  const processedStations = stations
    .map((station) => {
      if (!userLocation) return null;
      const distance = getDistance(
        userLocation[0],
        userLocation[1],
        station.lat,
        station.lon
      );
      return { ...station, distance };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition">

      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />

      <div className="flex flex-col md:grid md:grid-cols-3 h-[calc(100vh-80px)]">

        {/* LEFT PANEL */}
        <div className="md:col-span-1 bg-white dark:bg-gray-800 p-5 overflow-y-auto">

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              fetchSuggestions(e.target.value);
            }}
            placeholder="Search city..."
            className="w-full p-3 rounded-lg border dark:bg-gray-700 dark:text-white"
          />

          <button
            onClick={handleSearch}
            className="w-full mt-3 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
          >
            Search
          </button>

          {suggestions.length > 0 && (
            <div className="bg-white dark:bg-gray-700 mt-2 rounded shadow">
              {suggestions.map((item) => (
                <div
                  key={item.place_id}
                  onClick={() => {
                    setSearchQuery(item.display_name);
                    setSuggestions([]);
                  }}
                  className="p-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  {item.display_name}
                </div>
              ))}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="mt-4 text-center">
              <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          )}

          {/* Stations */}
          <div className="mt-5 space-y-3">
            {processedStations.map((station) => (
              <div
                key={station.id}
                onClick={() =>
                  setSelectedStation([station.lat, station.lon])
                }
                className={`p-4 rounded-lg cursor-pointer transition
                ${
                  selectedStation &&
                  selectedStation[0] === station.lat
                    ? "bg-green-300 dark:bg-green-600 scale-105 shadow-lg"
                    : "bg-gray-100 dark:bg-gray-700 hover:bg-green-200 dark:hover:bg-gray-600"
                }`}
              >
                <h3 className="font-semibold dark:text-white">
                  ⚡ {station.tags?.name || "EV Charging Station"}
                </h3>
                <p className="text-sm dark:text-gray-300">
                  📍 {station.distance.toFixed(2)} km
                </p>
              </div>
            ))}
          </div>

          {/* Route Summary */}
          {routeInfo && selectedStation && (
            <div className="mt-6 p-4 bg-green-100 dark:bg-green-700 rounded-lg">
              <p className="dark:text-white">
                📏 {routeInfo.distance} km
              </p>
              <p className="dark:text-white">
                ⏱ {routeInfo.duration} mins
              </p>

              <button
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${selectedStation[0]},${selectedStation[1]}&travelmode=driving`,
                    "_blank"
                  )
                }
                className="mt-3 w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-800 transition"
              >
                🚗 Start Navigation
              </button>
            </div>
          )}
        </div>

        {/* MAP */}
        <div className="md:col-span-2 h-[50vh] md:h-full">
          <MapSection
            stations={stations}
            setStations={setStations}
            userLocation={userLocation}
            setUserLocation={setUserLocation}
            selectedStation={selectedStation}
            boundingBox={boundingBox}
            darkMode={darkMode}
            setRouteInfo={setRouteInfo}
            setLoading={setLoading}
          />
        </div>

      </div>
    </div>
  );
}

export default App;