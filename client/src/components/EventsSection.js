import { MdConfirmationNumber, MdPlace } from "react-icons/md";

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

function dateBadge(localDate) {
  const d = new Date(localDate + "T00:00");
  return {
    day: d.getDate(),
    month: d.toLocaleDateString("en-GB", { month: "short" }),
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
  };
}

export default function EventsSection({ events, eventsLoading }) {
  const list = groupEvents(events);

  return (
    <section className="panel events-panel">
      <header className="panel_head panel_head--row">
        <h2 className="section_title">
          <MdConfirmationNumber className="section_icon" />
          Events during your stay
        </h2>
        {list.length > 0 && <span className="count_pill">{list.length}</span>}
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

        {!eventsLoading && list.length > 0 && (
          <div className="events-list">
            {list.map((e, i) => {
              const img = e.images?.filter((i) => i.ratio === "16_9" && i.width > 500).sort((a, b) => a.width - b.width)[0]?.url || e.images?.[0]?.url;
              const venue = e._embedded?.venues?.[0];
              const genre = e.classifications?.[0]?.genre?.name;
              const first = e.dates[0];
              const badge = dateBadge(first.localDate);
              const more = e.dates.length - 1;

              return (
                <a key={e.id} href={e.url} target="_blank" rel="noopener noreferrer" className="event">
                  <div className="event-date-badge">
                    <span className="edb-month">{badge.month}</span>
                    <span className="edb-day">{badge.day}</span>
                    <span className="edb-weekday">{badge.weekday}</span>
                  </div>
                  <div className="event-info">
                    <span className="event-name">{e.name}</span>
                    <span className="event-venue">
                      <MdPlace />
                      {[venue?.name, venue?.city?.name].filter(Boolean).join(", ")}
                    </span>
                    <span className="event-tags">
                      {first.localTime && <span className="event-tag">{first.localTime.slice(0, 5)}</span>}
                      {genre && genre !== "Undefined" && <span className="event-tag event-tag--genre">{genre}</span>}
                      {more > 0 && (
                        <span className="event-tag" title={e.dates.map((d) => d.localDate).join(", ")}>
                          +{more} more date{more > 1 ? "s" : ""}
                        </span>
                      )}
                    </span>
                  </div>
                  {img && <img src={img} alt="" className="event-image" decoding="async" loading={i < 6 ? "eager" : "lazy"} />}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
