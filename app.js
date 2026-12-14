const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const STORAGE_KEY = 'weatherly.recentCities';
const MAX_RECENT = 5;

const form = document.querySelector('#search-form');
const input = document.querySelector('#city-input');
const searchButton = document.querySelector('#search-button');
const statusBox = document.querySelector('#status');
const weatherContent = document.querySelector('#weather-content');
const recentSection = document.querySelector('#recent-section');
const recentList = document.querySelector('#recent-list');

const weatherDescriptions = {
  0: ['Clear sky', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'], 3: ['Overcast', '☁️'],
  45: ['Foggy', '🌫️'], 48: ['Rime fog', '🌫️'], 51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Heavy drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Freezing drizzle', '🌧️'], 61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'], 71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌧️'], 82: ['Heavy showers', '⛈️'],
  85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'], 95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm + hail', '⛈️'], 99: ['Thunderstorm + hail', '⛈️']
};

function getWeather(code) {
  return weatherDescriptions[code] || ['Weather unavailable', '🌡️'];
}

function showStatus(message, type = '') {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`.trim();
  statusBox.hidden = false;
}

function hideStatus() {
  statusBox.hidden = true;
  statusBox.textContent = '';
}

function getRecentCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(item => item && typeof item.name === 'string' && Number.isFinite(item.latitude) && Number.isFinite(item.longitude)).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function saveRecentCity(city) {
  const recent = getRecentCities().filter(item => item.name.toLowerCase() !== city.name.toLowerCase());
  recent.unshift({ name: city.name, admin1: city.admin1 || '', country: city.country || '', latitude: city.latitude, longitude: city.longitude, timezone: city.timezone || 'auto' });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
  } catch {
    // The dashboard remains usable when browser storage is disabled or full.
  }
  renderRecentCities();
}

function renderRecentCities() {
  const cities = getRecentCities();
  recentList.replaceChildren();
  recentSection.hidden = cities.length === 0;
  cities.forEach(city => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'recent-chip';
    button.textContent = city.name;
    button.addEventListener('click', () => loadWeather(city));
    recentList.append(button);
  });
}

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Unable to connect. Please check your internet connection and try again.');
  }
  if (!response.ok) throw new Error(`Weather service error (${response.status}). Please try again in a moment.`);
  try {
    return await response.json();
  } catch {
    throw new Error('The weather service returned an unreadable response. Please try again.');
  }
}

async function findCity(query) {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({ name: query, count: '1', language: 'en', format: 'json' });
  const data = await fetchJson(url);
  if (!data.results || data.results.length === 0) {
    throw new Error(`We couldn't find “${query}”. Check the spelling or try a nearby city.`);
  }
  return data.results[0];
}

async function loadWeather(city) {
  setLoading(true);
  hideStatus();
  try {
    const params = new URLSearchParams({
      latitude: String(city.latitude), longitude: String(city.longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
      timezone: city.timezone || 'auto', forecast_days: '5', wind_speed_unit: 'kmh', temperature_unit: 'celsius'
    });
    const data = await fetchJson(`${FORECAST_URL}?${params}`);
    if (!data.current || !data.daily || !Array.isArray(data.daily.time)) throw new Error('Weather data is temporarily unavailable for this city. Please try again.');
    renderWeather(city, data);
    saveRecentCity(city);
  } catch (error) {
    showStatus(error.message || 'Something went wrong. Please try again.', 'error');
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  input.disabled = isLoading;
  searchButton.innerHTML = isLoading ? '<span>Loading…</span><span aria-hidden="true">◌</span>' : '<span>Search</span><span aria-hidden="true">→</span>';
  if (isLoading) showStatus('Finding your forecast…', 'loading');
}

function formatPlace(city) {
  return [city.name, city.admin1, city.country].filter(Boolean).filter((part, index, arr) => arr.indexOf(part) === index).join(', ');
}

function renderWeather(city, data) {
  const current = data.current;
  const [description, icon] = getWeather(current.weather_code);
  document.querySelector('#location-name').textContent = formatPlace(city);
  document.querySelector('#local-date').textContent = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${current.time.slice(0, 10)}T12:00:00Z`));
  document.querySelector('#current-icon').textContent = icon;
  document.querySelector('#current-condition').textContent = description;
  document.querySelector('#current-temp').textContent = Math.round(current.temperature_2m);
  document.querySelector('#current-range').textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  document.querySelector('#current-wind').textContent = Math.round(current.wind_speed_10m);
  document.querySelector('#current-humidity').textContent = Math.round(current.relative_humidity_2m);
  document.querySelector('#current-cloud').textContent = Math.round(current.cloud_cover);
  renderForecast(data.daily, data.timezone);
  weatherContent.hidden = false;
  hideStatus();
}

function renderForecast(daily) {
  const grid = document.querySelector('#forecast-grid');
  grid.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = getWeather(daily.weather_code[index]);
    const dateObj = new Date(`${date}T12:00:00Z`);
    const day = index === 0 ? 'Today' : new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(dateObj);
    const dateLabel = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(dateObj);
    const card = document.createElement('article');
    card.className = 'forecast-card';
    card.innerHTML = `
      <div class="forecast-day">${day}</div>
      <div class="forecast-date">${dateLabel}</div>
      <div class="forecast-icon" aria-hidden="true">${icon}</div>
      <div class="forecast-condition">${description}</div>
      <div class="forecast-temps"><span>${Math.round(daily.temperature_2m_max[index])}°</span><span class="low">${Math.round(daily.temperature_2m_min[index])}°</span></div>
      <div class="forecast-extra">💧 ${daily.precipitation_probability_max?.[index] ?? '—'}% rain chance<br>🌬 ${Math.round(daily.wind_speed_10m_max[index])} km/h max wind</div>`;
    grid.append(card);
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) {
    showStatus('Please enter a city name to search.', 'error');
    input.focus();
    return;
  }
  setLoading(true);
  try {
    const city = await findCity(query);
    await loadWeather(city);
  } catch (error) {
    setLoading(false);
    showStatus(error.message || 'Something went wrong. Please try again.', 'error');
  }
});

renderRecentCities();