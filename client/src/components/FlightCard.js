import { useState } from "react";
import { MdFlightTakeoff, MdFlightLand } from "react-icons/md";

const INITIAL_COUNT = 4;

const SORTS = [
  { key: "best", label: "Best" },
  { key: "cheapest", label: "Cheapest" },
  { key: "fastest", label: "Fastest" },
];

function format_duration(minutes) {
  const hour = Math.floor(minutes / 60);
  const min = minutes % 60;

  if (hour === 0) return min + "m";
  if (min === 0) return hour + "h";
  return hour + "h " + min + "m";
}

// "2026-12-12 08:15" -> { date: "2026-12-12", time: "08:15" }
function splitTime(value = "") {
  const [date, time] = value.split(" ");
  return { date, time };
}

// Whole days between two "YYYY-MM-DD" strings
function dayDiff(from, to) {
  return Math.round((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24));
}

// "2026-12-12" -> "Fri 12 Dec"
function formatDay(date) {
  return new Date(date + "T00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatPlace(airport) {
  if (!airport) return "";
  const name = airport.city || airport.airport?.name;
  const code = airport.airport?.id;
  return code ? `${name} (${code})` : name;
}

function TimeStop({ time, code, offset }) {
  return (
    <span className="leg-stop">
      <strong>{time}</strong>
      {offset > 0 && <sup className="day-offset">+{offset}</sup>} {code}
    </span>
  );
}

export default function FlightCard({ title, flights, direction = "outbound" }) {
  const [sort, setSort] = useState("best");
  const [directOnly, setDirectOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const best = flights?.best_flights || [];
  const other = flights?.other_flights || [];
  if (best.length === 0 && other.length === 0) return null;

  let list = [...best, ...other];
  if (directOnly) list = list.filter((f) => f.flights.length === 1);
  if (sort === "cheapest") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sort === "fastest") list.sort((a, b) => a.total_duration - b.total_duration);

  const visible = showAll ? list : list.slice(0, INITIAL_COUNT);

  const airports = flights.airports?.[0];
  const firstDeparture = (best[0] || other[0]).flights[0].departure_airport.time;
  const tripDate = splitTime(firstDeparture).date;
  const bookingUrl = flights.search_metadata?.google_flights_url;
  const Icon = direction === "return" ? MdFlightLand : MdFlightTakeoff;

  return (
    <section className="flights">
      <div className="flights-head">
        <div className="section_header">
          <h2 className="section_title">
            <Icon className="section_icon" />
            {title}
          </h2>
          <div className="flights-route">
            {formatPlace(airports?.departure?.[0])} &rarr; {formatPlace(airports?.arrival?.[0])}
            {tripDate && <span className="flights-date"> &middot; {formatDay(tripDate)}</span>}
          </div>
        </div>

        <div className="flight-controls">
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`chip${sort === s.key ? " active" : ""}`}
              onClick={() => setSort(s.key)}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            className={`chip${directOnly ? " active" : ""}`}
            onClick={() => setDirectOnly((v) => !v)}
          >
            Direct only
          </button>
        </div>
      </div>

      {visible.length === 0 && (
        <div className="flights-empty">No direct flights on this date</div>
      )}

      {visible.map((flight, i) => {
        const legs = flight.flights;
        const stops = legs.length === 1
          ? "Direct"
          : `${legs.length - 1} stop${legs.length > 2 ? "s" : ""}`;
        const startDate = splitTime(legs[0].departure_airport.time).date;

        return (
          <div key={i} className="flight-card">
            <div className="flight-left">
              {legs.map((leg, j) => {
                const dep = splitTime(leg.departure_airport.time);
                const arr = splitTime(leg.arrival_airport.time);
                return (
                  <div key={j} className="leg">
                    <div className="leg-airline">
                      <img src={leg.airline_logo} alt="" className="airline-logo" />
                      <strong>{leg.airline}</strong>
                      {leg.flight_number && <span className="leg-number">{leg.flight_number}</span>}
                    </div>
                    <div className="leg-route">
                      <TimeStop time={dep.time} code={leg.departure_airport.id} offset={dayDiff(startDate, dep.date)} />
                      <hr />
                      <span className="leg-duration">{format_duration(leg.duration)}</span>
                      <hr />
                      <TimeStop time={arr.time} code={leg.arrival_airport.id} offset={dayDiff(startDate, arr.date)} />
                    </div>
                    {flight.layovers && flight.layovers[j] && (
                      <div className="layover">
                        Layover: {format_duration(flight.layovers[j].duration)} in {flight.layovers[j].name}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flight-summary">
              {flight.price != null ? (
                <span className="price">
                  &euro;{flight.price}
                  <small>per person</small>
                </span>
              ) : (
                <span className="price price--na">Price n/a</span>
              )}
              <span className="duration">{format_duration(flight.total_duration)}</span>
              <span className="stops">{stops}</span>
              {bookingUrl && (
                <a className="book_btn" href={bookingUrl} target="_blank" rel="noopener noreferrer">
                  View deal
                </a>
              )}
            </div>
          </div>
        );
      })}

      {list.length > INITIAL_COUNT && (
        <button type="button" className="show_more_btn" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "Show fewer flights" : `Show all ${list.length} flights`}
        </button>
      )}
    </section>
  );
}
