import {
  MdConfirmationNumber,
} from "react-icons/md";


export default function EventsSection({ events,eventsLoading }) {
    return(
        <>
        {eventsLoading && (
            <div className="skeleton-card">
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          )}
        
        {!eventsLoading && events.length === 0 && (
          <div className="events-div">
            <span className="events_span">Events during your stay</span>
            <div className="empty_state">
              <MdConfirmationNumber className="empty_icon" />
              <div>No events found for these dates</div>
              <small>Try a larger city or a wider date range</small>
            </div>
          </div>
        )}
        {events.length > 0 && (
        <div className="events-div">
          <span className="events_span">Events during your stay</span>
          <div className="events-list">
            {(() => {
              const groupedEvents = events.reduce((acc, e) => {
                const key = e.name + (e._embedded?.venues?.[0]?.id || "");
                if (!acc[key]) acc[key] = { ...e, dates: [] };
                acc[key].dates.push(e.dates.start);
                return acc;
              }, {});
              const eventList = Object.values(groupedEvents);

              return eventList.map((e) => {
                const img = e.images?.find((i) => i.ratio === "16_9" && i.width > 500)?.url || e.images?.[0]?.url;
                const venue = e._embedded?.venues?.[0];
                const genre = e.classifications?.[0]?.genre?.name;

                let dateText;
                if (e.dates.length === 1) {
                  const d = e.dates[0];
                  dateText = d.localDate + (d.localTime ? " " + d.localTime.slice(0, 5) : "");
                } else {
                  dateText = e.dates.length + " dates available";
                }
                return (
                  <a key={e.id} href={e.url} target="_blank" rel="noopener noreferrer" className="event">
                    {img && <img src={img} alt="" className="event-image" loading="lazy" />}
                    <div className="event-info">
                      <span className="event-name">{e.name}</span>
                      <span className="event-date">{dateText}</span>
                      {e.dates.length > 1 && (
                        <span className="event-dates-list">
                          {e.dates.map(d => d.localDate).join(", ")}
                        </span>
                      )}
                      <span className="event-venue">{venue?.name}, {venue?.city?.name}</span>
                      {genre && <span className="event-genre">{genre}</span>}
                    </div>
                  </a>
                );
              });
            })()}
          </div>
        </div>
      )}
      </>
    );
}