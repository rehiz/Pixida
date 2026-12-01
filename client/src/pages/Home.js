import { useState,useEffect,useRef } from "react";
import "../css/Home.css";
import { getMe } from "../api.js";
import Navbar from "../components/Navbar.js"
import  SearchForm  from "../components/SearchForm.js";
import FlightCard from "../components/FlightCard.js";
import WeatherSection from "../components/WeatherSection.js";
import SitesSection from "../components/SitesSection.js"
import EventsSection from "../components/EventsSection.js";
import TranslateWidget from "../components/TranslateWidget.js";
import AiWidget from "../components/AiWidget.js";
import PageTransition from "../components/PageTransition.js";
import ChatWidget from "../components/ChatWidget.js"
import {
  MdFlightTakeoff,
  MdWbSunny,
  MdLocationCity,
  MdConfirmationNumber,
} from "react-icons/md";



export default function Home() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [returndate, setreturnDate] = useState("");
  const [outboundFlights, setOutboundFlights] = useState(null);
  const [returnFlights, setReturnFlights] = useState(null);
  const [flightError, setFlightError] = useState("");
  const [loading, setLoading] = useState(false);
  const [weather,setWeather] = useState("");
  const [username, setUsername] = useState("");
  const [sites,setSites] = useState([]);
  const [sitesLoading, setSitesLoading] = useState(false);
  const [weatherLoading,setWeatherLoading] = useState(false);
  const [events,SetEvents] = useState([]);
  const [eventsLoading,SetEventLoading] = useState(false);
  const resultsRef = useRef(null);


  // scroll down slightly
  useEffect(() => {
    if (outboundFlights) {
      window.scrollBy({top: 300,behavior: "smooth" });
    }
  },[outboundFlights]);


  // Fetch user once when loading page
  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const user = await getMe(token);
        setUsername(user.username);
      } catch (err) {
        console.log(err.message);
      }
    }
    fetchUser();
  },[]);

  // Handle expired token
  function handleUnauthorized() {
    localStorage.removeItem("token");
    window.location.href = "/";
  }

  // Fetch country suggestions based on written text
  async function fetchSuggestions(query,setter) {
    if (!query) return setter([]);
    const token = localStorage.getItem("token");
    const res = await fetch(`/api/flights/search?q=${encodeURIComponent(query)}`,
    {headers:{Authorization:`Bearer ${token}`}});
    if (res.status === 401) return handleUnauthorized();

    if (!res.ok) return setter([]);
    setter(await res.json());
  }

  // Fetch Events,given a country and a range of Dates
  async function fetchEvent(){
    
    SetEventLoading(true);
    const token = localStorage.getItem("token");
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
      const res = await fetch(`/api/event/${to}/${date}/${DateofReturn}`,{
        headers:{Authorization:`Bearer ${token}`}});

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
    const token = localStorage.getItem("token");
  
    if (daysAway > 14) {
      setWeather({ error: "Cannot predict weather more than 14 days away" });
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
      const res = await fetch(
        `/api/weather/searchweather/${encodeURIComponent(to)}/${encodeURIComponent(date)}/${encodeURIComponent(return_date)}`,{
        headers:{Authorization:`Bearer ${token}`}});

      if (res.status === 401) return handleUnauthorized();
      if (!res.ok) {
        setWeather({ error: "Weather forecast is unavailable right now" });
        return;
      }

      const data = await res.json();
      if(desiredEnd > maxForecast ){
        data.notice = "Forecast clamped to 14 days from today";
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
    const token = localStorage.getItem("token");
    setSitesLoading(true);
    
    try {
      const res = await fetch(`/api/siteseeing/${encodeURIComponent(to)}`,
      {headers:{Authorization:`Bearer ${token}`}});

      if (res.status === 401) return handleUnauthorized();
      if (res.ok) setSites(await res.json());
    } catch (err) {
      console.log(err);
    } finally {
      setSitesLoading(false);
    }
  }




  // Searches the available outbound/return flights.
  async function search() {
    try {
      setOutboundFlights(null);
      setReturnFlights(null);
      setFlightError("");
      setWeather(null);
      setSites([]);
      SetEvents([]);
      const token = localStorage.getItem("token");

      if (!from || !to || !date) {
        setFlightError("Please fill in From, To, and Date");
        return;
      }

      if (returndate && date >= returndate) {
        setFlightError("Returning flight must be after the outbound flight");
        return;
      }

      setLoading(true);

      // Outbound
      const outRes = await fetch(`/api/flights?from=${from}&to=${to}&date=${date}`,{
        headers:{Authorization:`Bearer ${token}`}});
      const outData = await outRes.json();
      if (outRes.status === 401) return handleUnauthorized();
      if (!outRes.ok) {
        setFlightError((outData.message).replace("flights","results"));
        return;
      }
      setOutboundFlights(outData);
      setLoading(false);  
      fetchWeather();
      fetchSiteseeing();

      // Return
      if (returndate) {
        const retRes = await fetch(`/api/flights?from=${to}&to=${from}&date=${returndate}`,{
          headers:{Authorization:`Bearer ${token}`}});
        const retData = await retRes.json();
        if (!retRes.ok) {
          setFlightError(retData.message);
          return;
        }
        setReturnFlights(retData);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }



  return (
    <>
    <Navbar username={username} page="home" />
      <PageTransition>
        <main className={`home${outboundFlights || loading ? " home--results" : ""}`}>
        <div className="hero">
          <h1 className="hero_title">Plan your next trip in one place</h1>
          <p className="hero_subtitle">
            Flights, weather, sights, and events,all from a single search.
          </p>
        </div>
  
          <SearchForm
            from={from} setFrom={setFrom}
            to={to} setTo={setTo}
            date={date} setDate={setDate}
            returndate={returndate} setreturnDate={setreturnDate}
            fetchSuggestions={fetchSuggestions}
            search={search}
          />
          {!outboundFlights && !loading && (
            <div className="features_grid">
              <div className="feature">
                <MdFlightTakeoff className="feature_icon" />
                <div className="feature_title">Flights</div>
                <div className="feature_desc">Compare across airlines</div>
              </div>
              <div className="feature">
                <MdWbSunny className="feature_icon" />
                <div className="feature_title">Weather</div>
                <div className="feature_desc">14-day forecast</div>
              </div>
              <div className="feature">
                <MdLocationCity className="feature_icon" />
                <div className="feature_title">Sights</div>
                <div className="feature_desc">Must-visit places</div>
              </div>
              <div className="feature">
                <MdConfirmationNumber className="feature_icon" />
                <div className="feature_title">Events</div>
                <div className="feature_desc">Events at your destination </div>
              </div>
            </div>
          )}
          {flightError && <div className="flight_error">{flightError}</div>}

          <div className={`results_layout${outboundFlights ? " has_info" : ""}`}>
            <div className="flight_results" ref={resultsRef}>
              {loading && !outboundFlights && (
                <div className="skeleton-card">
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              )}
              <FlightCard title="Outbound flights" flights={outboundFlights} direction="outbound" />
              <FlightCard title="Return flights" flights={returnFlights} direction="return" />
            </div>

            {outboundFlights && (
              <div className="info_panel">
                <div className="upper_row">
                  <WeatherSection weather={weather} weatherLoading={weatherLoading} />
                  <SitesSection sites={sites} sitesLoading={sitesLoading} />
                </div>
                <EventsSection events={events} eventsLoading={eventsLoading} />
              </div>
            )}
          </div>
        </main>
      </PageTransition>
            
      <ChatWidget username={username}/>
      <TranslateWidget />
      <AiWidget />
    </>
  );
}
