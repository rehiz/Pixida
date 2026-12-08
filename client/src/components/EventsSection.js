import { MdConfirmationNumber, MdPlace } from "react-icons/md";
import { formatDay } from "./constants.js";

// Ticketmaster returns one entry per date, sorted by relevance; merge repeats of the
// same show at the same venue and list everything by its first date
export function groupEvents(events) {
  const grouped = events.reduce((acc, e) => {
    const key = e.name + (e._embedded?.venues?.[0]?.id || "");
    if (!acc[key]) acc[key] = { ...e, dates: [] };
    acc[key].dates.push(e.dates.start);
    return acc;
  }, {});
  const byDate = (a, b) => (a?.localDate || "").localeCompare(b?.localDate || "");
  Object.values(grouped).forEach((g) => g.dates.sort(byDate));
  return Object.values(grouped).sort((a, b) =>
    (a.dates[0]?.localDate || "").localeCompare(b.dates[0]?.localDate || "")
  );
}

// [[date, [{ event, times }]]]: the events of one day, or every event under its first date
function schedule(list, day) {
  const byDate = new Map();
  for (const event of list) {
    const date = day || event.dates[0]?.localDate || "";
    const times = event.dates.filter((d) => (d?.localDate || "") === date).map((d) => d?.localTime?.slice(0, 5) || "").sort();
    if (times.length === 0) continue;
    byDate.set(date, [...(byDate.get(date) || []), { event, times }]);
  }
  // Events without a time go last
  for (const rows of byDate.values()) rows.sort((a, b) => (a.times[0] || "99").localeCompare(b.times[0] || "99"));
  return [...byDate];
}

export default function EventsSection({ events, eventsLoading, day, setDay }) {
  const list = groupEvents(events);
  const dates = schedule(list, day);
  const count = dates.reduce((n, [, rows]) => n + rows.length, 0);

  return (
    <section className="panel events-panel">
      <header className="panel_head panel_head--row">
        <h2 className="section_title">
          <MdConfirmationNumber className="section_icon" />
          {day ? `Events on ${formatDay(day)}` : "Events during your stay"}
        </h2>
        {count > 0 && <span className="count_pill">{count}</span>}
      </header>

      <div className="panel_body">
        {eventsLoading && [0, 1, 2].map((i) => <div key={i} className="event skeleton-block event--skeleton" />)}

        {!eventsLoading && list.length === 0 && (
          <div className="panel_empty">
            <MdConfirmationNumber className="empty_icon" />
            <div>No events found for these dates</div>
            <small>Try a larger city or a wider date range</small>
          </div>
        )}

        {!eventsLoading && list.length > 0 && count === 0 && (
          <div className="panel_empty">
            <div>No events on {formatDay(day)}</div>
            <button type="button" className="show_more_btn" onClick={() => setDay(null)}>Show all days</button>
          </div>
        )}

        {!eventsLoading && dates.map(([date, rows]) => (
          <section key={date} className="event_day">
            {!day && <h3>{date ? formatDay(date) : "Date to be announced"}</h3>}
            {rows.map(({ event: e, times }) => {
              const img = e.images?.filter((i) => i.ratio === "16_9" && i.width > 500).sort((a, b) => a.width - b.width)[0]?.url || e.images?.[0]?.url;
              const venue = e._embedded?.venues?.[0];
              const genre = e.classifications?.[0]?.genre?.name;
              const otherDates = new Set(e.dates.map((d) => d?.localDate)).size - 1;

              return (
                <a key={e.id} href={e.url} target="_blank" rel="noopener noreferrer" className="event">
                  <span className="event-time">{times[0] || "Time TBA"}</span>
                  <div className="event-info">
                    <span className="event-name">{e.name}</span>
                    <span className="event-venue">
                      <MdPlace />
                      {[venue?.name, venue?.city?.name].filter(Boolean).join(", ")}
                    </span>
                    <span className="event-tags">
                      {times.length > 1 && <span className="event-tag">Also at {times.slice(1).join(", ")}</span>}
                      {genre && genre !== "Undefined" && <span className="event-tag event-tag--genre">{genre}</span>}
                      {otherDates > 0 && (
                        <span className="event-tag" title={e.dates.map((d) => d?.localDate).join(", ")}>
                          +{otherDates} more date{otherDates > 1 ? "s" : ""}
                        </span>
                      )}
                    </span>
                  </div>
                  {img && <img src={img} alt="" className="event-image" decoding="async" loading="lazy" />}
                </a>
              );
            })}
          </section>
        ))}
      </div>
    </section>
  );
}
