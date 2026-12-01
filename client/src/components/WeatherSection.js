import {
  WiDaySunny, WiDaySunnyOvercast, WiDayCloudy, WiCloudy, WiFog,
  WiSprinkle, WiRain, WiSnow, WiShowers, WiThunderstorm, WiRaindrop,
} from "react-icons/wi";
import { MdWbSunny, MdInfoOutline } from "react-icons/md";
import { weatherText } from "./constants.js";

function iconFor(code) {
  if (code === 0) return WiDaySunny;
  if (code === 1) return WiDaySunnyOvercast;
  if (code === 2) return WiDayCloudy;
  if (code === 3) return WiCloudy;
  if (code === 45 || code === 48) return WiFog;
  if (code >= 51 && code <= 57) return WiSprinkle;
  if (code >= 61 && code <= 67) return WiRain;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return WiSnow;
  if (code >= 80 && code <= 82) return WiShowers;
  if (code >= 95) return WiThunderstorm;
  return WiDayCloudy;
}

// weatherText values start with an emoji ("☀️ Clear"); keep only the words
function labelFor(code) {
  const text = weatherText[code] || "";
  return text.includes(" ") ? text.slice(text.indexOf(" ") + 1) : text;
}

function dayParts(date) {
  const d = new Date(date + "T00:00");
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
    day: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
  };
}

export default function WeatherSection({ weather, weatherLoading, city }) {
  const daily = weather?.daily;

  return (
    <section className="panel weather-panel">
      <header className="panel_head panel_head--row">
        <h2 className="section_title">
          <MdWbSunny className="section_icon" />
          Weather{city ? ` in ${city}` : ""}
        </h2>
        {weather?.notice && (
          <span className="panel_note">
            <MdInfoOutline /> {weather.notice}
          </span>
        )}
      </header>

      <div className="weather_strip">
        {weatherLoading && !weather?.error && [0, 1, 2, 3, 4].map((i) => <div key={i} className="weather_day skeleton-block" />)}

        {weather?.error && <div className="panel_empty panel_empty--inline">{weather.error}</div>}

        {!weatherLoading && daily?.time?.map((date, i) => {
          const Icon = iconFor(daily.weathercode[i]);
          const { weekday, day } = dayParts(date);
          const rain = daily.precipitation_sum?.[i];
          return (
            <div key={date} className="weather_day" title={labelFor(daily.weathercode[i])}>
              <span className="wd_weekday">{weekday}</span>
              <span className="wd_date">{day}</span>
              <Icon className="wd_icon" />
              <span className="wd_temps">
                <strong>{Math.round(daily.temperature_2m_max[i])}°</strong>
                <span>{Math.round(daily.temperature_2m_min[i])}°</span>
              </span>
              <span className={`wd_rain${rain > 0 ? "" : " dry"}`}>
                <WiRaindrop />
                {rain > 0 ? `${rain.toFixed(1)}mm` : "0mm"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
