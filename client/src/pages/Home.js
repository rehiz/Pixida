import { useState, useEffect } from "react";
import "../css/Home.css";
import "../css/Widgets.css";
import { useKept } from "../useKept.js";
import { useCurrentUser } from "../ProtectedRoute.js";
import Navbar from "../components/Navbar.js";
import SearchForm from "../components/SearchForm.js";
import FlightsPanel, { cheapestPrice } from "../components/FlightsPanel.js";
import { formatDay } from "../components/constants.js";
import WeatherSection, { tripDays } from "../components/WeatherSection.js";
import SitesSection from "../components/SitesSection.js";
import EventsSection from "../components/EventsSection.js";
import TranslateWidget from "../components/TranslateWidget.js";
import AiWidget from "../components/AiWidget.js";
import PageTransition from "../components/PageTransition.js";
import ChatWidget from "../components/ChatWidget.js";
import {
  MdArrowForward,
  MdErrorOutline,
  MdNightsStay,
  MdThermostat,
  MdSell,
  MdFlight,
  MdPlace,
} from "react-icons/md";
import { WiDaySunny, WiCloudy, WiRain } from "react-icons/wi";

// Destination chat is switched off for now; set to true to bring it back
const SHOW_DESTINATION_CHAT = false;

const VIEWS = [
  { key: "flights", label: "Flights", Icon: MdFlight },
  { key: "destination", label: "Destination", Icon: MdPlace },
];

// The details are made up, for the example trip
const POPULAR = [
  { city: "Rome", code: "FCO", lands: "09:40", duration: "2h 25m", price: 129, temps: [15, 14, 12], sights: ["Colosseum", "Pantheon", "Trevi Fountain"], event: "Jazz concert" },
  { city: "Paris", code: "CDG", lands: "10:40", duration: "3h 25m", price: 148, temps: [9, 8, 7], sights: ["Eiffel Tower", "Louvre", "Notre-Dame"], event: "Ballet night" },
  { city: "London", code: "LHR", lands: "10:15", duration: "4h", price: 156, temps: [10, 9, 8], sights: ["Tower Bridge", "Big Ben", "British Museum"], event: "West End musical" },
  { city: "Barcelona", code: "BCN", lands: "10:25", duration: "3h 10m", price: 134, temps: [16, 15, 13], sights: ["Sagrada Família", "Park Güell", "Casa Batlló"], event: "Flamenco show" },
  { city: "Amsterdam", code: "AMS", lands: "10:50", duration: "3h 35m", price: 162, temps: [8, 7, 6], sights: ["Rijksmuseum", "Anne Frank House", "Vondelpark"], event: "Light festival" },
];

const SEARCH_DOWN = "Flight search isn't working right now. Try again in a minute";

function TripSummary({ trip, outbound, returnFlights, weather }) {
  const airports = outbound?.airports?.[0];
  const fromCity = airports?.departure?.[0]?.city || trip.from;
  const toCity = airports?.arrival?.[0]?.city || trip.to;
  const nights = trip.returndate
    ? Math.round((new Date(trip.returndate) - new Date(trip.date)) / 86400000)
    : null;

  const outPrice = cheapestPrice(outbound);
  const retPrice = cheapestPrice(returnFlights);
  const total = outPrice != null && (!trip.returndate || retPrice != null)
    ? outPrice + (retPrice || 0)
    : null;

  const daily = weather?.daily;
  const lo = daily ? Math.round(Math.min(...daily.temperature_2m_min)) : null;
  const hi = daily ? Math.round(Math.max(...daily.temperature_2m_max)) : null;

  return (
    <div className="trip_summary">
      <div className="trip_route">
        <span className="trip_city">{fromCity}</span>
        <MdArrowForward className="trip_arrow" />
        <span className="trip_city">{toCity}</span>
        <span className="trip_dates">
          {formatDay(trip.date)}
          {trip.returndate ? ` – ${formatDay(trip.returndate)}` : " · One way"}
        </span>
      </div>
      <div className="trip_stats">
        {nights != null && (
          <span className="trip_stat">
            <MdNightsStay /> {nights} night{nights === 1 ? "" : "s"}
          </span>
        )}
        {hi != null && (
          <span className="trip_stat">
            <MdThermostat /> {lo}° – {hi}°
          </span>
        )}
        {total != null && (
          <span className="trip_stat trip_stat--price">
            <MdSell /> {trip.returndate ? "Round trip from" : "From"} <strong>€{total}</strong>
          </span>
        )}
      </div>
    </div>
  );
}

// Sample of what a search returns, shown before the first search
function ExampleTrip({ to }) {
  const place = POPULAR.find((p) => p.code === to.toUpperCase()) || POPULAR[0];

  return (
    <section className="example" aria-label="Example trip">
      <p className="example_label">Example: Athens → {place.city}</p>
      <div className="example_grid">
        <div className="example_cell">
          <h2 className="example_title">Flights</h2>
          <div className="flight-timeline">
            <div className="tl-point"><strong>08:15</strong><span>ATH</span></div>
            <div className="tl-track">
              <span className="tl-duration">{place.duration}</span>
              <div className="tl-line"><MdFlight className="tl-plane" /></div>
              <span className="tl-stops direct">Direct</span>
            </div>
            <div className="tl-point tl-point--end"><strong>{place.lands}</strong><span>{place.code}</span></div>
          </div>
          <div className="price">€{place.price}<small>per person</small></div>
        </div>

        <div className="example_cell">
          <h2 className="example_title">Weather</h2>
          <div className="example_days">
            <div><span className="wd_weekday">Fri</span><WiDaySunny className="wd_icon" /><strong>{place.temps[0]}°</strong></div>
            <div><span className="wd_weekday">Sat</span><WiCloudy className="wd_icon" /><strong>{place.temps[1]}°</strong></div>
            <div><span className="wd_weekday">Sun</span><WiRain className="wd_icon" /><strong>{place.temps[2]}°</strong></div>
          </div>
        </div>

        <div className="example_cell">
          <h2 className="example_title">Sights</h2>
          <ul className="example_sights">
            {place.sights.map((s) => <li key={s} className="site-name">{s}</li>)}
          </ul>
        </div>

        <div className="example_cell">
          <h2 className="example_title">Events</h2>
          <div className="example_event">
            <div className="event-date-badge">
              <span className="edb-month">Dec</span>
              <span className="edb-day">12</span>
              <span className="edb-weekday">Sat</span>
            </div>
            <div className="event-info">
              <span className="event-name">{place.event}</span>
              <span className="event-venue">City centre</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  // Kept while visiting other pages, so coming back shows the same search
  const [from, setFrom] = useKept("from", "");
  const [to, setTo] = useKept("to", "");
  const [date, setDate] = useKept("date", "");
  const [returndate, setreturnDate] = useKept("returndate", "");
  const [outboundFlights, setOutboundFlights] = useKept("outboundFlights", null);
  const [returnFlights, setReturnFlights] = useKept("returnFlights", null);
  const [flightError, setFlightError] = useState("");   // the form needs fixing
  const [searchError, setSearchError] = useKept("searchError", "");   // the search ran but has no flights to show
  const [loading, setLoading] = useKept("loading", false);
  const [weather, setWeather] = useKept("weather", "");
  const { username } = useCurrentUser();
  const [sites, setSites] = useKept("sites", []);
  const [sitesLoading, setSitesLoading] = useKept("sitesLoading", false);
  const [weatherLoading, setWeatherLoading] = useKept("weatherLoading", false);
  const [events, SetEvents] = useKept("events", []);
  const [eventsLoading, SetEventLoading] = useKept("eventsLoading", false);
  const [returnError, setReturnError] = useKept("returnError", "");
  // The search that produced the current results (the form can change afterwards)
  const [trip, setTrip] = useKept("trip", null);
  const [searchId, setSearchId] = useKept("searchId", 0);
  const [view, setView] = useKept("view", "flights");
  const [day, setDay] = useKept("day", null);   // the day picked on the Destination tab; null is all of them

  const hasResults = Boolean(trip);

  // Results are laid out to fit the screen, so bring the dashboard into view
  useEffect(() => {
    if (hasResults) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [hasResults]);


  // Handle expired token
  function handleUnauthorized() {
    window.location.href = "/";
  }

  // Fetch country suggestions based on written text
  async function fetchSuggestions(query,setter) {
    if (!query) return setter([]);
    const res = await fetch(`/api/flights/search?q=${encodeURIComponent(query)}`);
    if (res.status === 401) return handleUnauthorized();

    if (!res.ok) return setter([]);
    setter(await res.json());
  }

  // Fetch Events,given a country and a range of Dates
  async function fetchEvent(){
    
    SetEventLoading(true);
    let DateofReturn = new Date(date);
    // Return date wasnt picked,7 day worth info 
    if (!returndate) {
      const d = new Date(date);
      d.setDate(d.getDate() + 7);
      DateofReturn = d.toISOString().split("T")[0];
    } else {
      DateofReturn = returndate;
    }
    
    try {
      const res = await fetch(`/api/event/${to}/${date}/${DateofReturn}`);

      if (res.status === 401) return handleUnauthorized();
      if (!res.ok) return SetEvents([]);
      SetEvents(await res.json());
    } catch (err) {
      console.log(err);
      SetEvents([]);
    } finally {
      SetEventLoading(false);
    }
  }

  // Fetch the weather given a country
  //Cannot show more than 14 days away
  // Shows at most 7 days
  async function fetchWeather() {
    fetchEvent();
    setWeather("");
    setWeatherLoading(true);
    const today = new Date();
    const d = new Date(date);
    const daysAway = (d - today) / (1000 * 60 * 60 * 24);
  
    if (daysAway > 14) {
      setWeather({ error: "The forecast only covers the next 14 days" });
      setWeatherLoading(false);
      return;
    }
  
    // Hard ceiling: 14 days from today
    const maxForecast = new Date(today);
    maxForecast.setDate(today.getDate() + 14);
  
    // Soft ceiling: 7 days from outbound 
    const cutoff = new Date(d);
    cutoff.setDate(d.getDate() + 6);
  
    // Pick the desired end date
    let desiredEnd;
    if (!returndate || new Date(returndate) > cutoff) {
      desiredEnd = cutoff;
    } else {
      desiredEnd = new Date(returndate);
    }
  
    const endDate = desiredEnd > maxForecast ? maxForecast : desiredEnd;
    const return_date = endDate.toISOString().slice(0, 10);
    
    try {
      const place = await fetch(`/api/weather/${encodeURIComponent(to)}`);
      if (place.status === 401) return handleUnauthorized();
      if (!place.ok) {
        setWeather({ error: "Weather forecast is unavailable right now" });
        return;
      }
      const { lat, lon } = await place.json();

      const params = new URLSearchParams({
        latitude: lat,
        longitude: lon,
        daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode",
        start_date: date,
        end_date: return_date,
        timezone: "auto",
      });
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) {
        setWeather({ error: "Weather forecast is unavailable right now" });
        return;
      }

      const data = await res.json();
      if(desiredEnd > maxForecast ){
        data.notice = "The forecast only covers the next 14 days";
      }
      setWeather(data);
    } catch (err) {
      console.log(err);
      setWeather({ error: "Weather forecast is unavailable right now" });
    } finally {
      setWeatherLoading(false);
    }

  }

  // Fetch the sites given a country
  async function fetchSiteseeing(){
    setSitesLoading(true);
    
    try {
      const res = await fetch(`/api/siteseeing/${encodeURIComponent(to)}`);

      if (res.status === 401) return handleUnauthorized();
      if (res.ok) setSites(await res.json());
    } catch (err) {
      console.log(err);
    } finally {
      setSitesLoading(false);
    }
  }




  // What to tell the user when the server has no flights for this search
  function explain(message) {
    if (message?.startsWith("No flights found")) {
      return `No flights from ${from.toUpperCase()} to ${to.toUpperCase()} on ${formatDay(date)}. Try another date`;
    }
    return !message || message === "Server Error" ? SEARCH_DOWN : message;
  }

  // Searches the available outbound/return flights.
  async function search() {
    let gotOutbound = false;
    try {
      setFlightError("");

      // Checked before clearing anything, so a mistake in the form keeps the current results
      if (!from || !to || !date) {
        setFlightError("Please fill in From, To, and Date");
        return;
      }

      if (returndate && date >= returndate) {
        setFlightError("Returning flight must be after the outbound flight");
        return;
      }

      setOutboundFlights(null);
      setReturnFlights(null);
      setSearchError("");
      setWeather(null);
      setSites([]);
      SetEvents([]);
      setReturnError("");
      setTrip({ from, to, date, returndate });
      setSearchId((n) => n + 1);
      setView("flights");
      setDay(null);
      setLoading(true);

      // Destination info doesn't depend on the flights, so load it alongside them
      fetchWeather();
      fetchSiteseeing();

      // Outbound
      const outRes = await fetch(`/api/flights?from=${from}&to=${to}&date=${date}`);
      const outData = await outRes.json();
      if (outRes.status === 401) return handleUnauthorized();
      if (!outRes.ok) {
        setSearchError(explain(outData.message));
        return;
      }
      setOutboundFlights(outData);
      gotOutbound = true;
      setLoading(false);  

      // Return
      if (returndate) {
        const retRes = await fetch(`/api/flights?from=${to}&to=${from}&date=${returndate}`);
        const retData = await retRes.json();
        if (!retRes.ok) {
          setReturnError(retData.message || "No return flights found");
          return;
        }
        setReturnFlights(retData);
      }
    } catch (err) {
      console.log(err);
      if (gotOutbound) setReturnError(SEARCH_DOWN);
      else setSearchError(SEARCH_DOWN);
    } finally {
      setLoading(false);
    }
  }



  const arrivalCity = outboundFlights?.airports?.[0]?.arrival?.[0]?.city;

  return (
    <>
      <Navbar username={username} page="home" />
      <div className={`home_backdrop${hasResults ? " dim" : ""}`} aria-hidden="true" />
      <PageTransition>
        <main className={`home ${hasResults ? "home--results" : "home--landing"}`}>
          {!hasResults && (
            <div className="hero">
              <h1 className="hero_title">Where to next, {username}?</h1>
              <p className="hero_subtitle">
                Flights, weather, sights and events, all from a single search.
              </p>
            </div>
          )}

          <SearchForm
            from={from} setFrom={setFrom}
            to={to} setTo={setTo}
            date={date} setDate={setDate}
            returndate={returndate} setreturnDate={setreturnDate}
            fetchSuggestions={fetchSuggestions}
            search={search}
            compact={hasResults}
            loading={loading}
          />

          {flightError && (
            <div className="flight_error" role="alert">
              <MdErrorOutline /> {flightError}
            </div>
          )}

          {!hasResults && (
            <>
              <div className="popular">
                <span className="popular_label">Popular:</span>
                {POPULAR.map((p) => (
                  <button key={p.code} type="button" className="popular_chip" aria-pressed={to.toUpperCase() === p.code} onClick={() => setTo(p.code)}>
                    {p.city} <span>{p.code}</span>
                  </button>
                ))}
              </div>

              <ExampleTrip to={to} />
            </>
          )}

          {hasResults && trip && (
            <section className="dashboard">
              <TripSummary
                trip={trip}
                outbound={outboundFlights}
                returnFlights={returnFlights}
                weather={weather}
              />

              <div className="view_tabs" role="tablist" aria-label="Trip results">
                {VIEWS.map(({ key, label, Icon }) => (
                  <button
                    key={key} type="button" role="tab"
                    id={`tab-${key}`} aria-controls={`view-${key}`} aria-selected={view === key}
                    className={`view_tab${view === key ? " active" : ""}`}
                    onClick={() => setView(key)}
                  >
                    <Icon /> {label}
                  </button>
                ))}
              </div>

              {/* Both views stay mounted, so switching keeps the flight filters */}
              <div className="dash_view" id="view-flights" role="tabpanel" aria-labelledby="tab-flights" hidden={view !== "flights"}>
                <FlightsPanel
                  key={searchId}
                  searchId={searchId}
                  outbound={outboundFlights}
                  returnFlights={returnFlights}
                  returnRequested={Boolean(trip.returndate)}
                  loading={loading}
                  error={returnError}
                  searchError={searchError}
                  from={trip.from}
                  to={trip.to}
                />
              </div>

              <div className="dash_view dash_view--destination" id="view-destination" role="tabpanel" aria-labelledby="tab-destination" hidden={view !== "destination"}>
                <WeatherSection
                  weather={weather}
                  weatherLoading={weatherLoading || (loading && !outboundFlights)}
                  days={tripDays(trip.date, trip.returndate)}
                  events={events}
                  day={day}
                  setDay={setDay}
                />
                <div className="dash_row">
                  <EventsSection
                    events={events}
                    eventsLoading={eventsLoading || (loading && !outboundFlights)}
                    day={day}
                    setDay={setDay}
                  />
                  <SitesSection
                    sites={sites}
                    sitesLoading={sitesLoading || (loading && !outboundFlights)}
                    city={arrivalCity}
                  />
                </div>
              </div>
            </section>
          )}
        </main>
      </PageTransition>

      {SHOW_DESTINATION_CHAT && <ChatWidget username={username} />}
      <TranslateWidget />
      <AiWidget />
    </>
  );
}
