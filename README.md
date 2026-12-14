# Weatherly — Weather Dashboard

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. It fetches live weather and a five-day forecast using the free Open-Meteo Geocoding and Forecast APIs. No API key, backend, or build tools are required.

## Features

- Search for a city using Open-Meteo Geocoding.
- Current temperature (°C), feels-like temperature, wind speed (km/h), humidity, and cloud cover.
- Five-day forecast with daily weather conditions, high/low temperatures, precipitation probability, and maximum wind speed.
- Async/await requests with a visible loading state.
- Friendly messages for misspelled/unknown cities, offline/network errors, and API errors.
- The last five successfully searched cities are saved in localStorage and shown as quick-search buttons after refresh.
- Responsive layout for desktop, tablet, and mobile.

## Run locally

No installation is needed.

1. Clone this repository.
2. Open `index.html` in a modern browser, or run a local static server:

   ```bash
   python -m http.server 8000
   ```

3. Visit http://localhost:8000.

The browser needs an internet connection to contact Open-Meteo.

## Deploy with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch **main** and folder **/(root)**, then click **Save**.
4. After deployment, the website will be available at:

   https://ajay202005m-alt.github.io/weather_dashboard/

## APIs used

- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

Documentation: [Open-Meteo API](https://open-meteo.com/en/docs) · [Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

## Project structure

```text
weather_dashboard/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Validation checklist

- [ ] A misspelled city displays a friendly city-not-found message.
- [ ] An internet connection failure displays a helpful error.
- [ ] Temperature is labelled in °C and wind speed in km/h.
- [ ] Recent searches remain available after a page refresh.
- [ ] Forecast cards reflow on narrow/mobile screens.

## License

MIT — feel free to use and modify this project.