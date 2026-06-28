function format_duration(minutes) {
    const hour = Math.floor(minutes / 60);
    const min = minutes % 60;

    if (hour === 0) return min + "m";
    if (min === 0) return hour + "h";
    return hour + "h " + min + "m";
  }

export default function FlightCard({title,flights}) {
    if (!flights || !flights.best_flights) return null;
    return (
      <div className="flights">
        <span className="outbound-title">{title}</span>
        {flights.best_flights.map((flight, i) => {
          const legs = flight.flights;
          const stops = legs.length === 1
            ? "Direct"
            : `${legs.length - 1} stop${legs.length > 2 ? "s" : ""}`;

          return (
            <div key={i} className="flight-card">
              <div className="flight-left">
                <div className="flight-route">
                  <span className="airport-from">
                    From: {flights.airports?.[0]?.departure?.[0]?.airport?.name}
                  </span>
                  <span className="airport-to">
                    To: {flights.airports?.[0]?.arrival?.[0]?.airport?.name}
                  </span>
                </div>

                {legs.map((leg, j) => (
                  <div key={j} className="leg">
                    <div className="leg-airline">
                      <img src={leg.airline_logo} alt="" className="airline-logo" />
                      <strong>{leg.airline}</strong>
                    </div>
                    <div className="leg-route">
                      <span>
                        <strong>{leg.departure_airport.time.split(" ")[1]}</strong> {leg.departure_airport.id}
                      </span>
                      <hr />
                      <span>
                        <strong>{leg.arrival_airport.time.split(" ")[1]}&middot;{leg.arrival_airport.time.split(" ")[0]}</strong> {leg.arrival_airport.id}
                      </span>
                    </div>
                    {flight.layovers && flight.layovers[j] && (
                      <div className="layover">
                        Layover: {format_duration(flight.layovers[j].duration)} in {flight.layovers[j].name}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flight-summary">
                <span className="price">{flight.price}&euro;</span>
                <span className="duration">{format_duration(flight.total_duration)}</span>
                <span className="stops">{stops}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
}