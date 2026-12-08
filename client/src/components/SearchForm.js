import { useEffect, useRef, useState } from "react";
import Suitcase from "./Suitcase.js";
import { MdFlightTakeoff, MdFlightLand, MdEvent, MdSwapHoriz, MdSearch } from "react-icons/md";

function AirportField({ id, label, icon: Icon, value, setValue, fetchSuggestions, placeholder }) {
  const [suggestions, setSuggestions] = useState([]);
  const fieldRef = useRef(null);

  // Close the list on any click outside this field
  useEffect(() => {
    if (suggestions.length === 0) return;
    function onDown(e) {
      if (fieldRef.current && !fieldRef.current.contains(e.target)) setSuggestions([]);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [suggestions.length]);

  function pick(code) {
    setValue(code);
    setSuggestions([]);
  }

  return (
    <div className="field field--airport" ref={fieldRef}>
      <label htmlFor={id}>{label}</label>
      <div className="field_control">
        <Icon className="field_icon" />
        <input
          type="text"
          id={id}
          name={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            fetchSuggestions(e.target.value, setSuggestions);
          }}
          onKeyDown={(e) => e.key === "Escape" && setSuggestions([])}
          placeholder={placeholder}
          autoComplete="off"
        />
      </div>
      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((s) => (
            <li key={s.code + s.city} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s.code)}>
              <span className="suggestion-city">
                {s.city}, {s.country === "US" ? "US " + s.state : s.country}
              </span>
              <span className="suggestion-code">{s.code}</span>
              <span className="suggestion-airport">{s.airport}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SearchForm({
  from, setFrom, to, setTo, date, setDate, returndate, setreturnDate, fetchSuggestions, search, compact, loading,
}) {
  const today = new Date().toISOString().slice(0, 10);

  function swap() {
    setFrom(to);
    setTo(from);
  }

  // Once the search is ready, the suitcase shows where it is going
  const sticker = from && date && /^[a-z]{3}$/i.test(to) ? to.toUpperCase() : null;

  return (
    <div className={`search_div${compact ? " search_div--compact" : ""}`}>
      {!compact && <Suitcase packed={[]} closed sticker={sticker} to={to} />}
      <form
        className="search_form"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <div className="route_fields">
          <AirportField
            id="From" label="From" icon={MdFlightTakeoff}
            value={from} setValue={setFrom}
            fetchSuggestions={fetchSuggestions} placeholder="City or airport"
          />
          <button type="button" className="swap_btn" onClick={swap} aria-label="Swap origin and destination">
            <MdSwapHoriz />
          </button>
          <AirportField
            id="To" label="To" icon={MdFlightLand}
            value={to} setValue={setTo}
            fetchSuggestions={fetchSuggestions} placeholder="City or airport"
          />
        </div>

        <div className="date_fields">
          <div className="field">
            <label htmlFor="Date">Depart</label>
            <div className="field_control">
              <MdEvent className="field_icon" />
              <input type="date" id="Date" name="Date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ReturnDate">
              Return <span className="optional">optional</span>
            </label>
            <div className="field_control">
              <MdEvent className="field_icon" />
              <input
                type="date" id="ReturnDate" name="ReturnDate"
                min={date || today} value={returndate}
                onChange={(e) => setreturnDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <button type="submit" className="search_button" disabled={loading}>
          <MdSearch />
          <span>{loading ? "Searching…" : "Search"}</span>
        </button>
      </form>
    </div>
  );
}
