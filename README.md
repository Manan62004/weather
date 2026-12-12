# 🌦️ Weather App

A responsive real-time Weather Dashboard built with **React**, **Vite**, **OpenWeatherMap API**, and **React-Leaflet**.

## ✨ Features

- **Real-Time Weather:** Temperature, feels like, humidity, pressure, visibility, wind speed, and sunrise/sunset timings.
- **5-Day & 3-Hour Forecast:** Switch between Today's hourly slots, individual days, or a 5-day overview.
- **Interactive Weather Map:** Powered by React-Leaflet with Normal, Clouds, and Rain overlay layers.
- **Air Quality Index (AQI):** Live AQI score with status indicators (Good to Very Poor).
- **Smart Weather Advice & Summary:** Dynamic outdoor tips and weather summary based on current conditions.
- **Geolocation Support:** Fetch weather for your current location in one click.
- **Favorites & Recent Searches:** Saved locally using `localStorage` for quick access.
- **Unit Toggle & Dynamic Backgrounds:** Switch between `°C` and `°F` with backgrounds that change according to weather and time of day.

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Bootstrap 5, CSS3
- **API & HTTP:** OpenWeatherMap API, Axios
- **Maps:** Leaflet, React-Leaflet

## 🚀 Run Locally

## 🚀 Run Locally

1. Clone the repository: `git clone https://github.com/Manan62004/weather.git`
2. Go to the project folder: `cd weather`
3. Install dependencies: `npm install`
4. Create a `.env` file in the root folder and add: `VITE_WEATHER_API_KEY=your_api_key_here`
5. Start the app: `npm run dev`