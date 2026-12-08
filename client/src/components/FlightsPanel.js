import { useEffect, useMemo, useState } from "react";
import { useKept } from "../useKept.js";
import Suitcase from "./Suitcase.js";
import { MdFlightTakeoff, MdFlightLand, MdFlight, MdExpandMore, MdOpenInNew, MdSchedule } from "react-icons/md";

const INITIAL_COUNT = 6;

const SORTS = [
  { key: "best", label: "Best" },
  { key: "cheapest", label: "Cheapest" },
  { key: "fastest", label: "Fastest" },
];

export function formatDuration(minutes) {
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

function dayDiff(from, to) {
  return Math.round((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24));
}

export function allFlights(data) {
  return [...(data?.best_flights || []), ...(data?.other_flights || [])];
}

export function cheapestPrice(data) {
  const prices = allFlights(data).map((f) => f.price).filter((p) => p != null);
  return prices.length ? Math.min(...prices) : null;
}

function FlightRow({ flight, bookingUrl, badges }) {
  const [open, setOpen] = useState(false);
  const legs = flight.flights;
  const first = legs[0];
  const last = legs[legs.length - 1];
  const dep = splitTime(first.departure_airport.time);
  const arr = splitTime(last.arrival_airport.time);
  const offset = dayDiff(dep.date, arr.date);
  const airlines = [...new Set(legs.map((l) => l.airline))].join(" · ");
  const stopCodes = legs.slice(0, -1).map((l) => l.arrival_airport.id).join(", ");
  const stops = legs.length === 1 ? "Direct" : `${legs.length - 1} stop${legs.length > 2 ? "s" : ""} · ${stopCodes}`;

  return (
    <article className={`flight-card${open ? " open" : ""}`}>
      <div className="flight-main">
        <div className="flight-airline">
          <img src={first.airline_logo} alt="" className="airline-logo" />
          <span className="airline-name">{airlines}</span>
          {badges.map((b) => (
            <span key={b} className={`flight-badge flight-badge--${b.toLowerCase()}`}>{b}</span>
          ))}
        </div>

        <div className="flight-timeline">
          <div className="tl-point">
            <strong>{dep.time}</strong>
            <span>{first.departure_airport.id}</span>
          </div>
          <div className="tl-track">
            <span className="tl-duration">{formatDuration(flight.total_duration)}</span>
            <div className={`tl-line${legs.length > 1 ? " has-stops" : ""}`}>
              {legs.slice(0, -1).map((_, i) => (
                <span key={i} className="tl-stop" style={{ left: `${((i + 1) / legs.length) * 100}%` }} />
              ))}
              <MdFlight className="tl-plane" />
            </div>
            <span className={`tl-stops${legs.length === 1 ? " direct" : ""}`}>{stops}</span>
          </div>
          <div className="tl-point tl-point--end">
            <strong>
              {arr.time}
              {offset > 0 && <sup className="day-offset">+{offset}</sup>}
            </strong>
            <span>{last.arrival_airport.id}</span>
          </div>
        </div>
      </div>

      <div className="flight-side">
        {flight.price != null ? (
          <div className="price">
            €{flight.price}
            <small>per person</small>
          </div>
        ) : (
          <div className="price price--na">Price n/a</div>
        )}
        <div className="flight-actions">
          <button
            type="button"
            className="details_btn"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            Details <MdExpandMore />
          </button>
          {bookingUrl && (
            <a className="book_btn" href={bookingUrl} target="_blank" rel="noopener noreferrer">
              View deal <MdOpenInNew />
            </a>
          )}
        </div>
      </div>

      {open && (
        <div className="flight-details">
          {legs.map((leg, j) => {
            const ld = splitTime(leg.departure_airport.time);
            const la = splitTime(leg.arrival_airport.time);
            return (
              <div key={j} className="detail-leg">
                <div className="detail-row">
                  <span className="detail-time">{ld.time}</span>
                  <span className="detail-dot" />
                  <span>{leg.departure_airport.id}</span>
                </div>
                <div className="detail-meta">
                  <img src={leg.airline_logo} alt="" className="airline-logo" />
                  {leg.airline}
                  {leg.flight_number && <> · {leg.flight_number}</>}
                  {leg.duration && <> · {formatDuration(leg.duration)}</>}
                </div>
                <div className="detail-row">
                  <span className="detail-time">
                    {la.time}
                    {dayDiff(dep.date, la.date) > 0 && <sup className="day-offset">+{dayDiff(dep.date, la.date)}</sup>}
                  </span>
                  <span className="detail-dot" />
                  <span>{leg.arrival_airport.id}</span>
                </div>
                {flight.layovers?.[j] && (
                  <div className="detail-layover">
                    <MdSchedule />
                    {formatDuration(flight.layovers[j].duration)} layover · {flight.layovers[j].name}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}

const ITEMS = ["email", "password", "username", "confirmPassword"];   // the suitcase's item names
const CLOSE_MS = 600;

// Shown during a search: the suitcase packs itself, then closes when the flights arrive
function Packing({ to, closed }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (closed || count === ITEMS.length) return;
    const timer = setTimeout(() => setCount(count + 1), 700);
    return () => clearTimeout(timer);
  }, [count, closed]);

  return (
    <div className="panel_empty" role="status">
      <Suitcase packed={ITEMS.slice(0, count)} closed={closed} to={to} />
      <div>Looking for flights to {to?.toUpperCase()}</div>
    </div>
  );
}

export default function FlightsPanel({ outbound, returnFlights, returnRequested, loading, error, searchError, searchId, from, to }) {
  // Kept per search, so a new one starts without filters
  const [tab, setTab] = useKept(`tab ${searchId}`, "outbound");
  const [sort, setSort] = useKept(`sort ${searchId}`, "best");
  const [directOnly, setDirectOnly] = useKept(`directOnly ${searchId}`, false);
  const [showAll, setShowAll] = useKept(`showAll ${searchId}`, false);
  const [packing, setPacking] = useState(Boolean(loading));

  // Leave the suitcase up long enough to close
  useEffect(() => {
    if (!outbound) return;
    const timer = setTimeout(() => setPacking(false), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [outbound]);

  const data = tab === "return" ? returnFlights : outbound;

  const { list, cheapestIdx, fastestIdx } = useMemo(() => {
    let rows = allFlights(data).map((f, i) => ({ f, i }));
    if (rows.length === 0) return { list: [], cheapestIdx: -1, fastestIdx: -1 };
    const priced = rows.filter((r) => r.f.price != null);
    const cheapestIdx = priced.length ? priced.reduce((a, b) => (b.f.price < a.f.price ? b : a)).i : -1;
    const fastestIdx = rows.reduce((a, b) => (b.f.total_duration < a.f.total_duration ? b : a)).i;
    if (directOnly) rows = rows.filter((r) => r.f.flights.length === 1);
    if (sort === "cheapest") rows.sort((a, b) => (a.f.price ?? Infinity) - (b.f.price ?? Infinity));
    if (sort === "fastest") rows.sort((a, b) => a.f.total_duration - b.f.total_duration);
    return { list: rows, cheapestIdx, fastestIdx };
  }, [data, sort, directOnly]);

  const visible = showAll ? list : list.slice(0, INITIAL_COUNT);
  const outPrice = cheapestPrice(outbound);
  const retPrice = cheapestPrice(returnFlights);
  const tabLoading = !searchError && (tab === "outbound" ? packing : returnRequested && !returnFlights && !error);

  return (
    <section className="panel flights-panel">
      <header className="panel_head">
        <div className="flight_tabs" role="tablist">
          <button
            type="button" role="tab" aria-selected={tab === "outbound"}
            className={`flight_tab${tab === "outbound" ? " active" : ""}`}
            onClick={() => { setTab("outbound"); setShowAll(false); }}
          >
            <MdFlightTakeoff />
            <span className="tab_label">Outbound</span>
            {outPrice != null && <span className="tab_price">from €{outPrice}</span>}
          </button>
          {returnRequested && <button
            type="button" role="tab" aria-selected={tab === "return"}
            className={`flight_tab${tab === "return" ? " active" : ""}`}
            onClick={() => { setTab("return"); setShowAll(false); }}
          >
            <MdFlightLand />
            <span className="tab_label">Return</span>
            {retPrice != null && <span className="tab_price">from €{retPrice}</span>}
          </button>}
        </div>

        <div className="flight-controls">
          {SORTS.map((s) => (
            <button
              key={s.key} type="button"
              className={`chip${sort === s.key ? " active" : ""}`}
              onClick={() => setSort(s.key)}
            >
              {s.label}
            </button>
          ))}
          <span className="chip_sep" />
          <button
            type="button"
            className={`chip${directOnly ? " active" : ""}`}
            onClick={() => setDirectOnly((v) => !v)}
          >
            Direct only
          </button>
          {list.length > 0 && <span className="result_count">{list.length} flights</span>}
        </div>
      </header>

      <div className="panel_body flight_list">
        {tabLoading && <Packing key={tab} to={tab === "return" ? from : to} closed={Boolean(data)} />}
        {searchError && <div className="panel_empty" role="alert"><div>{searchError}</div></div>}
        {tab === "return" && error && !searchError && <div className="panel_empty">{error}</div>}
        {!tabLoading && data && list.length === 0 && (
          <div className="panel_empty">
            {directOnly ? "No direct flights on this date" : "No flights found for this date"}
          </div>
        )}
        {!tabLoading && visible.map(({ f, i }) => {
          const badges = [];
          if (i === cheapestIdx) badges.push("Cheapest");
          if (i === fastestIdx) badges.push("Fastest");
          return (
            <FlightRow
              key={`${tab}-${i}`}
              flight={f}
              badges={badges}
              bookingUrl={data?.search_metadata?.google_flights_url}
            />
          );
        })}
        {!tabLoading && list.length > INITIAL_COUNT && (
          <button type="button" className="show_more_btn" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer flights" : `Show all ${list.length} flights`}
          </button>
        )}
      </div>
    </section>
  );
}
