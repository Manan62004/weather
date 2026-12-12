import clear from "./assets/clear.jpg";
import clouds from "./assets/cloudy.jpg";
import rain from "./assets/rainy.jpg";
import snow from "./assets/snowy.jpg";
import thunder from "./assets/thunder.jpg";
import mist from "./assets/misty.jpg";
import night from "./assets/night.jpg";

import "./Weather.css";
import { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

function Weather() {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectDay, setSelectDay] = useState("Today");
  const [unit, setUnit] = useState("metric");
  const [airQuality, setAirQuality] = useState(null);
  const [mapLayer, setMapLayer] = useState("normal");

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("history")) || [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites")) || [];
    } catch {
      return [];
    }
  });

  const tempUnit = unit === "metric" ? "°C" : "°F";
  const windUnit = unit === "metric" ? "m/s" : "mph";

  const getAQI = (aqi) => {
    switch (aqi) {
      case 1:
        return "🟢 Good";
      case 2:
        return "🟡 Fair";
      case 3:
        return "🟠 Moderate";
      case 4:
        return "🔴 Poor";
      case 5:
        return "🔵 Very Poor";
      default:
        return "N/A";
    }
  };

  const getWeatherAdvice = () => {
    if (!weatherData) return [];

    const advice = [];
    const rawTemp = weatherData.main.temp;
    const temp = unit === "metric" ? rawTemp : ((rawTemp - 32) * 5) / 9;
    const humidity = weatherData.main.humidity;
    const rawWind = weatherData.wind.speed;
    const wind = unit === "metric" ? rawWind : rawWind * 0.44704;
    const condition = weatherData.weather[0].main;

    if (temp >= 35) {
      advice.push("🥵 Stay hydrated and avoid direct sunlight.");
    } else if (temp <= 10) {
      advice.push("🧥 Wear a warm jacket.");
    }

    if (condition === "Snow") {
      advice.push("❄️ Roads may be slippery.");
    }

    if (condition === "Thunderstorm") {
      advice.push("⚡ Stay indoors.");
    }

    if (condition === "Mist" || condition === "Fog" || condition === "Haze") {
      advice.push("🚗 Drive carefully. Low visibility.");
    }

    if (wind >= 10) {
      advice.push("🌬️ Strong winds outside.");
    }

    if (humidity >= 80) {
      advice.push("💧 Humidity is high.");
    }

    if (temp >= 20 && temp <= 30 && wind < 6 && condition === "Clear") {
      advice.push("🏏 Great weather for playing cricket.");
    }

    if (temp >= 15 && temp <= 28 && condition !== "Rain") {
      advice.push("🏃‍♂️ Perfect weather for a morning walk.");
    }

    if (wind < 8 && condition !== "Rain") {
      advice.push("🚴 Good weather for cycling.");
    }

    if (condition === "Clouds" || condition === "Clear") {
      advice.push("📸 Nice lighting for outdoor photography.");
    }

    if (temp >= 30) {
      advice.push("🧴 Use sunscreen if you are going outside.");
    }

    if (temp >= 32) {
      advice.push("🥤 Drink plenty of water today.");
    }

    if (wind >= 32) {
      advice.push("🌬️ Avoid lightweight umbrellas due to strong winds.");
    }

    if (advice.length === 0) {
      advice.push("✅ Weather looks good. Enjoy your day!");
    }

    return advice;
  };

  const getWeatherSummary = () => {
    if (!weatherData) return "";

    const temp = weatherData.main.temp;
    const condition = weatherData.weather[0].main;
    const humidity = weatherData.main.humidity;
    const wind = weatherData.wind.speed;

    let summary = `Today's weather is ${condition.toLowerCase()} with a temperature of ${temp}${tempUnit}.`;

    if (condition === "Rain") {
      summary += " There is a chance of rain, so carry an umbrella.";
    }
    if (condition === "Clear") {
      summary += " The sky is clear and it's a good day to go outside.";
    }
    if (condition === "Clouds") {
      summary += " The weather is cloudy but comfortable.";
    }
    if (humidity > 80) {
      summary += " Humidity is quite high today.";
    }
    if (wind > 10) {
      summary += " Strong winds are expected.";
    }

    return summary;
  };

  const addFavorite = () => {
    if (!weatherData) return;

    setFavorites((prev) => {
      if (prev.includes(weatherData.name)) return prev;
      const newFavorites = [...prev, weatherData.name];
      localStorage.setItem("favorites", JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const removeFavorite = (cityToRemove) => {
    const updated = favorites.filter((item) => item !== cityToRemove);
    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  const getWeather = async (
    lat = null,
    lon = null,
    searchCity = city,
    selectedUnit = unit,
  ) => {
    if (!lat && !lon && searchCity.trim() === "") {
      alert("Please Enter a City");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const weatherURL =
        lat && lon
          ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${selectedUnit}&appid=${API_KEY}`
          : `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=${selectedUnit}&appid=${API_KEY}`;

      const forecastURL =
        lat && lon
          ? `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${selectedUnit}&appid=${API_KEY}`
          : `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&units=${selectedUnit}&appid=${API_KEY}`;

      const [response, forecastResponse] = await Promise.all([
        axios.get(weatherURL),
        axios.get(forecastURL),
      ]);

      const { lat: latitude, lon: longitude } = response.data.coord;

      const airResponse = await axios.get(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`,
      );

      setAirQuality(airResponse.data.list[0]);
      setCity(response.data.name);
      setWeatherData(response.data);
      setForecast(forecastResponse.data.list);

      setHistory((prev) => {
        if (prev.includes(response.data.name)) return prev;
        const newHistory = [response.data.name, ...prev].slice(0, 5);
        localStorage.setItem("history", JSON.stringify(newHistory));
        return newHistory;
      });
    } catch {
      setWeatherData(null);
      setError("City not found");
    } finally {
      setLoading(false);
    }
  };

  const groupedForecast = {};
  forecast.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    if (!groupedForecast[date]) {
      groupedForecast[date] = [];
    }
    groupedForecast[date].push(item);
  });

  const dates = Object.keys(groupedForecast);
  const todayDate = new Date().toISOString().split("T")[0];
  const dailyForecast = dates.map((date) => groupedForecast[date][0]);

  const selectedForecast =
    selectDay === "Today"
      ? groupedForecast[todayDate] || []
      : selectDay === "All"
        ? dailyForecast
        : groupedForecast[selectDay] || [];

  const getCurrentLocation = () => {
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeather(latitude, longitude);
      },
      () => {
        setLoading(false);
        setError("Unable to get Location");
      },
    );
  };

  const weatherType = weatherData?.weather?.[0]?.main;
  const icon = weatherData?.weather?.[0]?.icon;
  const isNight = icon?.includes("n");

  let backgroundImage = clear;
  if (isNight) {
    backgroundImage = night;
  } else if (weatherType === "Clouds") {
    backgroundImage = clouds;
  } else if (weatherType === "Rain") {
    backgroundImage = rain;
  } else if (weatherType === "Snow") {
    backgroundImage = snow;
  } else if (weatherType === "Thunderstorm") {
    backgroundImage = thunder;
  } else if (
    weatherType === "Mist" ||
    weatherType === "Fog" ||
    weatherType === "Haze"
  ) {
    backgroundImage = mist;
  }

  return (
    <>
      <div
        className="container py-4"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "100vh",
          width: "100%",
        }}
      >
        <h1 className="display-4 fw-bold title text-center text-white">
          Weather App
        </h1>

        <div className="search-row justify-content-center mb-4">
          <input
            className="city col-md-8"
            type="text"
            placeholder="Enter City Name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                getWeather();
              }
            }}
          />
          <button className="search col-4" onClick={() => getWeather()}>
            Search
          </button>
          <button onClick={getCurrentLocation}>📍 Current Location</button>
        </div>

        {loading && <h3 className="text-center mt-3">Loading...</h3>}

        <h3>Favorite Cities</h3>
        {favorites.map((item) => (
          <div key={item}>
            <button
              onClick={() => {
                setCity(item);
                getWeather(null, null, item);
              }}
            >
              {item}
            </button>
            <button onClick={() => removeFavorite(item)}>❌</button>
          </div>
        ))}

        {weatherData && (
          <div className="row">
            <div className="weather-card col-lg-6">
              <h3>Recent Searches</h3>
              {history.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setCity(item);
                    getWeather(null, null, item);
                  }}
                >
                  {item}
                </button>
              ))}

              <h3>City: {weatherData?.name}</h3>
              <button className="btn btn-outline-warning" onClick={addFavorite}>
                💖
              </button>
              <img
                src={`https://openweathermap.org/img/wn/${weatherData?.weather?.[0]?.icon}@2x.png`}
                alt={weatherData?.weather?.[0]?.description || "weather icon"}
              />
              <h3>
                Temperature: {weatherData?.main?.temp}
                {tempUnit}
              </h3>
              <h3>
                Feels Like: {weatherData.main.feels_like}
                {tempUnit}
              </h3>
              <h3>Pressure: {weatherData.main.pressure} hPa</h3>
              <h3>
                Visibility: {(weatherData.visibility / 1000).toFixed(1)} km
              </h3>
              <h3>
                Sunrise:{" "}
                {new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString()}
              </h3>
              <h3>
                Sunset:{" "}
                {new Date(weatherData.sys.sunset * 1000).toLocaleTimeString()}
              </h3>
              <h3>Air Quality Index: {airQuality?.main?.aqi}</h3>
              <h3>Air Quality: {getAQI(airQuality?.main?.aqi)}</h3>
              <h3>Description: {weatherData?.weather?.[0]?.description}</h3>
              <h3>Humidity: {weatherData?.main?.humidity}%</h3>
              <h3>
                Wind: {weatherData?.wind?.speed} {windUnit}
              </h3>

              <div className="ai-advice">
                <h3>🤖 AI Weather Advice</h3>
                <ul>
                  {getWeatherAdvice().map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>

                <div className="summary-card">
                  <h3>AI Weather Summary</h3>
                  <p>{getWeatherSummary()}</p>
                </div>

                <button
                  onClick={() => {
                    const newUnit = unit === "metric" ? "imperial" : "metric";
                    setUnit(newUnit);
                    getWeather(null, null, weatherData.name, newUnit);
                  }}
                >
                  {tempUnit}
                </button>

                {/* <button
                  onClick={() => setSelectDay("Today")}
                  className={selectDay === "Today" ? "active-day col-2" : "col-2"}
                >
                  Today
                </button> */}
                <button
                  onClick={() => setSelectDay("Today")}
                  className={selectDay === "Today" ? "active-day" : ""}
                >
                  Today
                </button>
                <button
                  onClick={() => setSelectDay("All")}
                  className={selectDay === "All" ? "active-day" : ""}
                >
                  All
                </button>
                {dates.map((date) => {
                  const dayName = new Date(date).toLocaleDateString("en-US", {
                    weekday: "short",
                  });
                  return (
                    <button
                      key={date}
                      className={selectDay === date ? "active-day" : ""}
                      onClick={() => setSelectDay(date)}
                    >
                      {dayName}
                    </button>
                  );
                })}
              </div>

              <div className="col-lg-6">
                <button onClick={() => setMapLayer("normal")}>Normal</button>
                <button onClick={() => setMapLayer("clouds")}>Clouds</button>
                <button onClick={() => setMapLayer("rain")}>Rain</button>

                <MapContainer
                  key={`${weatherData.coord.lat}-${weatherData.coord.lon}`}
                  center={[weatherData.coord.lat, weatherData.coord.lon]}
                  zoom={10}
                  style={{
                    height: "400px",
                    width: "100%",
                    borderRadius: "15px",
                  }}
                >
                  {mapLayer === "normal" && (
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  )}
                  {mapLayer === "clouds" && (
                    <TileLayer
                      url={`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${API_KEY}`}
                    />
                  )}
                  {mapLayer === "rain" && (
                    <TileLayer
                      url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${API_KEY}`}
                    />
                  )}

                  <Marker
                    position={[weatherData.coord.lat, weatherData.coord.lon]}
                  >
                    <Popup>{weatherData.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>

            {selectDay === "All" && (
              <div className="all-forecast">
                <h3>5 Day Forecast</h3>
                {dailyForecast.map((item) => {
                  const day = new Date(item.dt_txt).toLocaleDateString(
                    "en-US",
                    { weekday: "short" },
                  );
                  return (
                    <div key={item.dt}>
                      <h4>{day}</h4>
                      <p>
                        {item.main.temp}
                        {tempUnit}
                      </p>
                      <img
                        src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                        alt={item.weather[0].main}
                      />
                      <p>{item.weather[0].main}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {selectDay !== "All" &&
              selectedForecast.map((item) => {
                const time = item.dt_txt.split(" ")[1].slice(0, 5);
                return (
                  <div className="forecast-card" key={item.dt}>
                    <h5>{time}</h5>
                    <img
                      src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                      alt={item.weather[0].main}
                    />
                    <p>
                      {item.main.temp}
                      {tempUnit}
                    </p>
                    <p>{item.weather[0].main}</p>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {error && <h4 className="text-danger text-center mt-5">{error}</h4>}
    </>
  );
}

export default Weather;
