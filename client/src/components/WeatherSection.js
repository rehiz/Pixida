import {
  WiDaySunny, WiDaySunnyOvercast, WiDayCloudy, WiCloudy, WiFog,
  WiSprinkle, WiRain, WiSnow, WiShowers, WiThunderstorm, WiRaindrop,
} from "react-icons/wi";
import { MdInfoOutline } from "react-icons/md";
import { weatherText } from "./constants.js";
import { groupEvents } from "./EventsSection.js";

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

// weatherText values start with an emoji, keep only the words
function labelFor(code) {
  const text = weatherText[code] || "";
  return text.includes(" ") ? text.slice(text.indexOf(" ") + 1) : text;
}

function dayParts(date) {
  const d = new Date(date + "T00:00");
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
    date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
  };
}

// The first week of the trip as ["2026-12-12", ...]; a one-way trip counts as a week
export function tripDays(from, to) {
  const days = [];
  for (const d = new Date(from); days.length < 7; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    if (to && date > to) break;
    days.push(date);
  }
  return days;
}

const countText = (n) => `${n} event${n === 1 ? "" : "s"}`;

// The days of the trip with their weather; picking one filters the events
export default function WeatherSection({ weather, weatherLoading, days, events, day, setDay }) {
  const daily = weather?.daily;
  const groups = groupEvents(events);
  const note = weather?.error || weather?.notice;

  return (
    <section className="panel weather-panel">
      <h2 className="sr_only">Weather and events by day</h2>

      <div className="weather_strip">
        <button type="button" className="weather_day weather_day--all" aria-pressed={!day} onClick={() => setDay(null)}>
          <span className="wd_weekday">All days</span>
          {groups.length > 0 && <span className="wd_events">{countText(groups.length)}</span>}
        </button>

        {days.map((date) => {
          const { weekday, date: shortDate } = dayParts(date);
          const i = daily?.time?.indexOf(date) ?? -1;
          const Icon = i >= 0 && iconFor(daily.weathercode[i]);
          const rain = daily?.precipitation_sum?.[i];
          const count = groups.filter((g) => g.dates.some((d) => d?.localDate === date)).length;
          return (
            <button
              key={date} type="button" className="weather_day"
              aria-pressed={day === date}
              title={i >= 0 ? labelFor(daily.weathercode[i]) : undefined}
              onClick={() => setDay(day === date ? null : date)}
            >
              <span className="wd_weekday">{weekday}</span>
              <span className="wd_date">{shortDate}</span>
              {weatherLoading && i < 0 && <span className="wd_icon wd_icon--loading skeleton-block" />}
              {Icon && (
                <>
                  <Icon className="wd_icon" />
                  <span className="wd_temps">
                    <strong>{Math.round(daily.temperature_2m_max[i])}°</strong>
                    <span>{Math.round(daily.temperature_2m_min[i])}°</span>
                  </span>
                  <span className={`wd_rain${rain > 0 ? "" : " dry"}`}>
                    <WiRaindrop />
                    {rain > 0 ? `${rain.toFixed(1)}mm` : "0mm"}
                  </span>
                </>
              )}
              {count > 0 && <span className="wd_events">{countText(count)}</span>}
            </button>
          );
        })}
      </div>

      {note && <p className="weather_note"><MdInfoOutline /> {note}</p>}
    </section>
  );
}
