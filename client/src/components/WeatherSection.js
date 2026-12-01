import {weatherText} from "./constants.js";
import { MdWbSunny } from "react-icons/md";

export default function WeatherSection({ weather,weatherLoading }) {
    return (
        <div className="weather-section">
            <h2 className="section_title"><MdWbSunny className="section_icon" />Weather forecast</h2>
            <div className="weather-div">
            
            {weather?.error && <div className="weather-error">{weather.error}</div>}
            {weather?.notice && <div className="weather-notice">{weather.notice}</div>}
            {weatherLoading&& !weather?.error && (
              <div className="skeleton-card">
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            )}
            {weather?.daily?.time?.map((day, i) => (
              <div key={day} className="weather-day">
                <span className="weather-date">{day}</span>
                <span className="weather-cond">{weatherText[weather.daily.weathercode[i]]}</span>
                <span className="weather-temp">
                  {Math.round(weather.daily.temperature_2m_min[i])}{"\u00B0"} / {Math.round(weather.daily.temperature_2m_max[i])}{"\u00B0"}
                </span>
              </div>
          ))}
            </div>
          </div>
    
    );}