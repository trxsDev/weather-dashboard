'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useTranslation } from '../app/i18n/client';
import {
  Cloud,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  MapPin,
  Search,
  Languages,
  Loader2,
  Eye,
  Gauge,
  Compass,
  TrendingDown,
  TrendingUp,
  Navigation,
} from 'lucide-react';

// Dynamically import WeatherMap with server-side rendering disabled
const WeatherMap = dynamic(() => import('./WeatherMap'), {
  ssr: false,
  loading: () => (
    <div className="map-placeholder">
      <Loader2 className="spinner" />
      <span>Loading interactive map...</span>
    </div>
  ),
});

interface WeatherDashboardProps {
  locale: string;
}

// -----------------------------------------------------------------------------
// INFOGRAPHIC 1: Temperature range slider
// -----------------------------------------------------------------------------
function TemperatureInfographic({
  current,
  feelsLike,
  min,
  max,
  t,
}: {
  current: number;
  feelsLike: number;
  min: number;
  max: number;
  t: any;
}) {
  const cCurrent = current - 273.15;
  const cFeels = feelsLike - 273.15;
  const cMin = min - 273.15;
  const cMax = max - 273.15;

  const lowest = Math.min(cMin, cCurrent, cFeels) - 3;
  const highest = Math.max(cMax, cCurrent, cFeels) + 3;
  const range = highest - lowest || 10;

  const currentPos = ((cCurrent - lowest) / range) * 100;
  const feelsPos = ((cFeels - lowest) / range) * 100;

  return (
    <div className="infographic-temp">
      <div className="temp-range-labels">
        <span>
          <TrendingDown size={12} className="inline-icon" /> {cMin.toFixed(1)}°C
        </span>
        <span>
          {cMax.toFixed(1)}°C <TrendingUp size={12} className="inline-icon" />
        </span>
      </div>
      <div className="temp-bar-track">
        <div className="temp-bar-gradient"></div>
        {/* Feels like indicator */}
        <div
          className="temp-pin pin-feels"
          style={{ left: `${feelsPos}%` }}
          title={`Feels like: ${cFeels.toFixed(1)}°C`}
        >
          <span className="pin-label">{cFeels.toFixed(1)}°C</span>
        </div>
        {/* Current temp indicator */}
        <div
          className="temp-pin pin-current"
          style={{ left: `${currentPos}%` }}
          title={`Current: ${cCurrent.toFixed(1)}°C`}
        >
          <span className="pin-label">{cCurrent.toFixed(1)}°C</span>
        </div>
      </div>
      <div className="temp-meta-info">
        <div className="meta-item">
          <span className="dot dot-current"></span>
          <span>{t('cards.temperature.current')}</span>
        </div>
        <div className="meta-item">
          <span className="dot dot-feels"></span>
          <span>{t('cards.temperature.feelsLike')}</span>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// INFOGRAPHIC 2: Humidity Drop Fill & Atmosphere
// -----------------------------------------------------------------------------
function HumidityInfographic({
  humidity,
  pressure,
  seaLevel,
  groundLevel,
  t,
}: {
  humidity: number;
  pressure: number;
  seaLevel?: number;
  groundLevel?: number;
  t: any;
}) {
  return (
    <div className="infographic-humidity">
      <div className="humidity-display">
        {/* Dynamic Water Droplet Fill */}
        <div className="droplet-container">
          <svg viewBox="0 0 100 100" className="droplet-svg">
            <defs>
              <linearGradient id="drop-fill" x1="0" y1="1" x2="0" y2="0">
                <stop offset={`${humidity}%`} stopColor="#22d3ee" />
                <stop offset={`${humidity}%`} stopColor="rgba(255, 255, 255, 0.05)" />
              </linearGradient>
            </defs>
            <path
              d="M 50 15 C 50 15, 25 50, 25 73 A 25 25 0 0 0 75 73 C 75 50, 50 15, 50 15 Z"
              fill="url(#drop-fill)"
              stroke="#22d3ee"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <div className="droplet-value">{humidity}%</div>
        </div>

        {/* Pressure dial representation */}
        <div className="pressure-gauge-container">
          <Gauge size={28} className="icon-cyan" />
          <div className="gauge-info">
            <span className="gauge-val">{pressure} hPa</span>
            <span className="gauge-lbl">{t('cards.humidityPressure.pressure')}</span>
          </div>
        </div>
      </div>

      {(seaLevel || groundLevel) && (
        <div className="extra-atmos-details">
          {seaLevel && (
            <div className="atmos-row">
              <span>{t('cards.humidityPressure.seaLevel')}:</span>
              <strong>{seaLevel} hPa</strong>
            </div>
          )}
          {groundLevel && (
            <div className="atmos-row">
              <span>{t('cards.humidityPressure.groundLevel')}:</span>
              <strong>{groundLevel} hPa</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// INFOGRAPHIC 3: Wind Direction Compass & speed turbine
// -----------------------------------------------------------------------------
function WindInfographic({
  speed,
  deg,
  clouds,
  visibility,
  t,
}: {
  speed: number;
  deg: number;
  clouds: number;
  visibility: number;
  t: any;
}) {
  const rotationStyle = { transform: `rotate(${deg}deg)` };

  return (
    <div className="infographic-wind">
      <div className="wind-main">
        {/* Animated wind turbine */}
        <div className="turbine-container">
          <svg viewBox="0 0 100 100" className="turbine-svg">
            {/* Tower */}
            <path d="M48 90 L52 90 L51 45 L49 45 Z" fill="rgba(255,255,255,0.2)" />
            {/* Spinning blades group */}
            <g
              className="turbine-blades"
              style={{
                animationDuration: speed > 0 ? `${Math.max(0.5, 12 / speed)}s` : '0s',
                animationPlayState: speed > 0 ? 'running' : 'paused',
              }}
            >
              {/* Blade 1 (pointing North) */}
              <path d="M 48.5 45 L 51.5 45 L 50 13 Z" fill="#2dd4bf" />
              {/* Blade 2 (rotated 120 deg about center 50, 45) */}
              <path d="M 48.5 45 L 51.5 45 L 50 13 Z" fill="#2dd4bf" transform="rotate(120, 50, 45)" />
              {/* Blade 3 (rotated 240 deg about center 50, 45) */}
              <path d="M 48.5 45 L 51.5 45 L 50 13 Z" fill="#2dd4bf" transform="rotate(240, 50, 45)" />
              {/* Hub cover */}
              <circle cx="50" cy="45" r="3.5" fill="#e2e8f0" stroke="#2dd4bf" strokeWidth="1" />
            </g>
          </svg>
          <div className="turbine-info">
            <span className="turbine-val">{speed} m/s</span>
            <span className="turbine-lbl">{t('cards.windVisibility.windSpeed')}</span>
          </div>
        </div>

        {/* Compass Needle */}
        <div className="compass-container">
          <div className="compass-ring">
            <div className="compass-cardinal compass-n">N</div>
            <div className="compass-cardinal compass-e">E</div>
            <div className="compass-cardinal compass-s">S</div>
            <div className="compass-cardinal compass-w">W</div>
            <div className="compass-needle" style={rotationStyle}>
              <div className="needle-north"></div>
              <div className="needle-south"></div>
            </div>
          </div>
          <span className="compass-angle">{deg}°</span>
        </div>
      </div>

      <div className="extra-wind-details">
        <div className="atmos-row">
          <span>{t('cards.windVisibility.clouds')}:</span>
          <strong>{clouds}%</strong>
        </div>
        <div className="atmos-row">
          <span>{t('cards.windVisibility.visibility')}:</span>
          <strong>{(visibility / 1000).toFixed(1)} km</strong>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// INFOGRAPHIC 4: Sun trajectory arc schedule
// -----------------------------------------------------------------------------
function SunInfographic({
  sunrise,
  sunset,
  timezone,
  currentDt,
  t,
  formatUnixTime,
}: {
  sunrise: number;
  sunset: number;
  timezone: number;
  currentDt: number;
  t: any;
  formatUnixTime: (ts: number) => string;
}) {
  let sunX = 50;
  let sunY = 45;
  let isDay = false;
  let dayProgress = 0;

  if (currentDt >= sunrise && currentDt <= sunset) {
    isDay = true;
    dayProgress = (currentDt - sunrise) / (sunset - sunrise);
    const angle = Math.PI - dayProgress * Math.PI; // from 180 (left) to 0 (right)
    sunX = 50 + 40 * Math.cos(angle);
    sunY = 45 - 40 * Math.sin(angle);
  }

  return (
    <div className="infographic-sun">
      <div className="sun-arc-container">
        <svg viewBox="0 0 100 50" className="sun-arc-svg">
          {/* Horizon Line */}
          <line x1="5" y1="45" x2="95" y2="45" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
          {/* Path arc */}
          <path
            d="M 10 45 A 40 40 0 0 1 90 45"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          {/* Daylight elapsed path */}
          {isDay && (
            <path
              d={`M 10 45 A 40 40 0 0 1 ${sunX} ${sunY}`}
              fill="none"
              stroke="#facc15"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Position Indicator */}
          {isDay ? (
            <g transform={`translate(${sunX}, ${sunY})`}>
              <circle cx="0" cy="0" r="4.5" fill="#facc15" className="pulse-sun" />
              <circle cx="0" cy="0" r="7" fill="none" stroke="#facc15" strokeWidth="1" opacity="0.5" />
            </g>
          ) : (
            // Moon resting at horizon
            <g transform="translate(50, 45)">
              <circle cx="0" cy="-2" r="4.5" fill="#94a3b8" />
              <circle cx="2" cy="-3.5" r="4.5" fill="#1e293b" />
            </g>
          )}
        </svg>
      </div>

      <div className="sun-schedule-times">
        <div className="time-marker">
          <span className="marker-label">{t('cards.sunTimes.sunrise')}</span>
          <span className="marker-value">{formatUnixTime(sunrise)}</span>
        </div>
        <div className="time-marker">
          <span className="marker-label">{t('cards.sunTimes.sunset')}</span>
          <span className="marker-value">{formatUnixTime(sunset)}</span>
        </div>
      </div>

      <div className="sun-timezone-info">
        <span>
          Timezone: UTC{timezone / 3600 >= 0 ? '+' : ''}
          {timezone / 3600}
        </span>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// MAIN WeatherDashboard COMPONENT
// -----------------------------------------------------------------------------
export default function WeatherDashboard({ locale }: WeatherDashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation(locale);

  // User input states (string representations for form inputs)
  const [latInput, setLatInput] = useState('13.8374313');
  const [lonInput, setLonInput] = useState('100.6295159');

  // Resolved coordinate states (passed to Map and weather API fetch)
  const [lat, setLat] = useState(13.8374313);
  const [lon, setLon] = useState(100.6295159);

  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Handle coordinates from map marker drags/clicks
  const handleCoordinatesChange = (newLat: number, newLon: number) => {
    setLatInput(newLat.toFixed(7));
    setLonInput(newLon.toFixed(7));
    setLat(newLat);
    setLon(newLon);
    fetchWeather(newLat, newLon);
  };

  // Clock effect
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleString(locale === 'th' ? 'th-TH' : 'en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [locale]);

  // Update URL search parameters to persist coordinates
  const updateUrlParams = (targetLat: number, targetLon: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set('lat', targetLat.toFixed(7));
    params.set('lon', targetLon.toFixed(7));
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
  };

  // Fetch weather data from OpenWeatherMap API
  const fetchWeather = async (targetLat: number, targetLon: number) => {
    updateUrlParams(targetLat, targetLon);
    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY || 'e115c3e3db18f630e6bff0f1b4bb19ab';
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${targetLat}&lon=${targetLon}&appid=${apiKey}&lang=${locale}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch weather data');
      }
      const data = await response.json();
      setWeatherData(data);
    } catch (error) {
      console.error(error);
      alert(t('errorFetch'));
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch on mount (reading coordinates from URL query parameters if present)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryLat = params.get('lat');
    const queryLon = params.get('lon');

    let targetLat = lat;
    let targetLon = lon;

    if (queryLat && queryLon) {
      const parsedLat = parseFloat(queryLat);
      const parsedLon = parseFloat(queryLon);
      if (!isNaN(parsedLat) && !isNaN(parsedLon)) {
        targetLat = parsedLat;
        targetLon = parsedLon;
        setLatInput(queryLat);
        setLonInput(queryLon);
        setLat(targetLat);
        setLon(targetLon);
      }
    }

    fetchWeather(targetLat, targetLon);
  }, []);

  const handleSearchClick = () => {
    const parsedLat = parseFloat(latInput);
    const parsedLon = parseFloat(lonInput);

    if (isNaN(parsedLat) || isNaN(parsedLon)) {
      alert(t('errorEnterCoords'));
      return;
    }

    setLat(parsedLat);
    setLon(parsedLon);
    fetchWeather(parsedLat, parsedLon);
  };

  const handleGpsClick = () => {
    if (!navigator.geolocation) {
      alert(t('errorGeolocation'));
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLatInput(latitude.toFixed(7));
        setLonInput(longitude.toFixed(7));
        setLat(latitude);
        setLon(longitude);
        fetchWeather(latitude, longitude);
        setGpsLoading(false);
      },
      (error) => {
        console.error(error);
        alert(t('errorGeolocation'));
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleLanguageToggle = () => {
    const nextLocale = locale === 'th' ? 'en' : 'th';
    const segments = pathname.split('/');
    segments[1] = nextLocale;
    
    // Preserve URL search parameters (like ?lat=13.8374&lon=100.6295)
    const searchParams = window.location.search;
    router.push(segments.join('/') + searchParams);
  };

  // Format Unix timestamp
  const formatUnixTime = (timestamp: number) => {
    if (!timestamp) return '--:--';
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString(locale === 'th' ? 'th-TH' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  // Dynamic gradient based on weather status
  const getHeroGradientClass = (iconCode: string) => {
    if (!iconCode) return 'gradient-default';
    const prefix = iconCode.substring(0, 2);
    switch (prefix) {
      case '01':
        return 'gradient-clear';
      case '02':
      case '03':
      case '04':
        return 'gradient-clouds';
      case '09':
      case '10':
      case '11':
        return 'gradient-rain';
      case '13':
        return 'gradient-snow';
      case '50':
        return 'gradient-mist';
      default:
        return 'gradient-default';
    }
  };

  return (
    <div className="dashboard-container">
      {/* Premium Header */}
      <header className="glass-header">
        <div className="header-content">
          <div className="brand">
            <Cloud className="header-logo" />
            <h1>{t('title')}</h1>
          </div>
          <div className="header-meta">
            <div className="time-display">{currentTime}</div>
            <button className="language-toggle" onClick={handleLanguageToggle}>
              <Languages size={18} />
              <span>{locale === 'th' ? 'English' : 'ไทย'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="dashboard-content">
        {/* Controls and Input */}
        <section className="glass-card controls-card">
          <div className="inputs-group">
            <div className="input-field">
              <label htmlFor="lat-input">{t('latitude')}</label>
              <input
                id="lat-input"
                type="number"
                step="any"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder={t('latitude')}
              />
            </div>
            <div className="input-field">
              <label htmlFor="lon-input">{t('longitude')}</label>
              <input
                id="lon-input"
                type="number"
                step="any"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
                placeholder={t('longitude')}
              />
            </div>
            <button className="search-btn" onClick={handleSearchClick} disabled={loading || gpsLoading}>
              {loading ? <Loader2 className="spinner" size={20} /> : <Search size={20} />}
              <span>{t('showWeather')}</span>
            </button>
            <button className="gps-btn" onClick={handleGpsClick} disabled={loading || gpsLoading}>
              {gpsLoading ? <Loader2 className="spinner" size={20} /> : <Navigation size={20} />}
              <span>{t('useCurrentLocation')}</span>
            </button>
          </div>
          <p className="drag-info">{t('dragInfo')}</p>
        </section>

        {/* Map and Loading */}
        <section className="map-section">
          <WeatherMap lat={lat} lon={lon} onCoordinatesChange={handleCoordinatesChange} />
          {loading && (
            <div className="map-loading-overlay">
              <Loader2 className="spinner" size={48} />
            </div>
          )}
        </section>

        {/* Weather Forecast Block (Hero Card) */}
        {weatherData && (
          <section className="hero-section">
            <div className={`hero-card ${getHeroGradientClass(weatherData.weather[0].icon)}`}>
              <div className="hero-main-info">
                {/* Visual Forecast illustration */}
                <div className="hero-weather-illustration">
                  <img
                    src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`}
                    alt={weatherData.weather[0].description}
                    className="hero-weather-icon"
                  />
                  <div className="hero-temp-block">
                    <span className="hero-temp">
                      {(weatherData.main.temp - 273.15).toFixed(1)}
                      <span className="temp-unit">°C</span>
                    </span>
                    <span className="hero-desc">{weatherData.weather[0].description}</span>
                  </div>
                </div>

                {/* Location & Time Info */}
                <div className="hero-details-block">
                  <div className="hero-location">
                    <MapPin className="icon-red hero-icon-pin" size={32} />
                    <div className="location-info">
                      <h2>
                        {weatherData.name || '-'}, {weatherData.sys.country}
                      </h2>
                      <p className="hero-coords">
                        {weatherData.coord.lat.toFixed(5)}°N, {weatherData.coord.lon.toFixed(5)}°E
                      </p>
                    </div>
                  </div>
                  <div className="hero-update-time">
                    <span>
                      {t('cards.sunTimes.updateTime')}: {formatUnixTime(weatherData.dt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Weather Infographic Grid */}
        <section className={`data-grid-container ${weatherData ? 'visible' : ''}`}>
          {/* Block 1: Temperature Infographic */}
          {weatherData && (
            <div className="grid-card">
              <div className="card-header-icon">
                <Thermometer size={24} className="icon-orange" />
                <h3>{t('cards.temperature.title')}</h3>
              </div>
              <div className="card-body">
                <TemperatureInfographic
                  current={weatherData.main.temp}
                  feelsLike={weatherData.main.feels_like}
                  min={weatherData.main.temp_min}
                  max={weatherData.main.temp_max}
                  t={t}
                />
              </div>
            </div>
          )}

          {/* Block 2: Humidity & Pressure Infographic */}
          {weatherData && (
            <div className="grid-card">
              <div className="card-header-icon">
                <Droplets size={24} className="icon-cyan" />
                <h3>{t('cards.humidityPressure.title')}</h3>
              </div>
              <div className="card-body">
                <HumidityInfographic
                  humidity={weatherData.main.humidity}
                  pressure={weatherData.main.pressure}
                  seaLevel={weatherData.main.sea_level}
                  groundLevel={weatherData.main.grnd_level}
                  t={t}
                />
              </div>
            </div>
          )}

          {/* Block 3: Wind & Clouds Infographic */}
          {weatherData && (
            <div className="grid-card">
              <div className="card-header-icon">
                <Wind size={24} className="icon-teal" />
                <h3>{t('cards.windVisibility.title')}</h3>
              </div>
              <div className="card-body">
                <WindInfographic
                  speed={weatherData.wind.speed}
                  deg={weatherData.wind.deg}
                  clouds={weatherData.clouds.all}
                  visibility={weatherData.visibility}
                  t={t}
                />
              </div>
            </div>
          )}

          {/* Block 4: Sun Arc Infographic */}
          {weatherData && (
            <div className="grid-card">
              <div className="card-header-icon">
                <Sun size={24} className="icon-yellow" />
                <h3>{t('cards.sunTimes.title')}</h3>
              </div>
              <div className="card-body">
                <SunInfographic
                  sunrise={weatherData.sys.sunrise}
                  sunset={weatherData.sys.sunset}
                  timezone={weatherData.timezone}
                  currentDt={weatherData.dt}
                  t={t}
                  formatUnixTime={formatUnixTime}
                />
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
