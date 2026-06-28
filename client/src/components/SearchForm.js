import { useState } from "react";
export default function SearchForm({
    from, setFrom, to, setTo, date, setDate, returndate, setreturnDate,fetchSuggestions, search,
  }) {
    const [fromSuggestions, setFromSuggestions] = useState([]);
    const [toSuggestions, setToSuggestions] = useState([]);

    function pick(setter, suggestionSetter, code) {
      setter(code);
      suggestionSetter([]);
    }
    return(
        <div className="search_div">
      
        <div className="search_form">
          <div className="field">
            <label htmlFor="From">From</label>
            <input
              type="text"
              id="From"
              name="From"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                fetchSuggestions(e.target.value,setFromSuggestions);
              }}
              placeholder="city or code "
              autoComplete="off"
            />
            {fromSuggestions.length > 0 && (
              <ul className="suggestions">
                {fromSuggestions.map((s) => (
                  <li key={s.code + s.city} onClick={() => pick(setFrom,setFromSuggestions,s.code)}>
                    <span className="suggestion-city">{s.city},{s.country === "US" ? "US "+s.state : s.country}</span>
                    <span className="suggestion-code">{s.code}</span>
                    <span className="suggestion-airport">{s.airport}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="field">
            <label htmlFor="To">To</label>
            <input
              type="text"
              id="To"
              name="To"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                fetchSuggestions(e.target.value, setToSuggestions);
              }}
              placeholder="city or code"
              autoComplete="off"
            />
            {toSuggestions.length > 0 && (
              <ul className="suggestions">
                {toSuggestions.map((s) => (
                  <li key={s.code + s.city} onClick={() => pick(setTo,setToSuggestions,s.code)}>
                    <span className="suggestion-city">{s.city},{s.country === "US" ? "US "+s.state : s.country}</span>
                    <span className="suggestion-code">{s.code}</span>
                    <span className="suggestion-airport">{s.airport}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="field">
            <label htmlFor="Date">Date</label>
            <input type="date" id="Date" name="Date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ReturnDate">Return Date (Optional)</label>
            <input type="date" id="ReturnDate" name="ReturnDate" value={returndate} onChange={(e) => setreturnDate(e.target.value)} />
          </div>
          <button className="search_button" onClick={() => search()}>Search</button>
        </div>
      </div>
    );
}