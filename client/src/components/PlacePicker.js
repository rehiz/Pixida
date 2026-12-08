import Select from "react-select";
import AsyncSelect from "react-select/async";
import { COUNTRIES } from "./constants.js";

const countryOptions = COUNTRIES.map(c => ({ value: c.code, label: c.name }));

// Country, then a city in it. country: { value: "GR", label: "Greece" }, city: { value: "Athens", label: "Athens" }
export default function PlacePicker({ country, city, onChange, placeholder }) {
  async function loadCityOptions(input) {
    if (!input || input.length < 2) return [];
    try {
      const res = await fetch(`/api/cities/search?q=${encodeURIComponent(input)}&country=${country.value}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.map(c => ({ value: c.city, label: c.city }));
    } catch {
      return [];
    }
  }

  return (
    <div className="place_picker">
      <Select
        classNamePrefix="rs"
        aria-label={placeholder}
        options={countryOptions}
        value={country}
        onChange={(opt) => onChange(opt, null)}
        placeholder={placeholder}
        isClearable
      />
      {country && (
        <AsyncSelect
          classNamePrefix="rs"
          aria-label="City (optional)"
          key={country.value}
          loadOptions={loadCityOptions}
          value={city}
          onChange={(opt) => onChange(country, opt)}
          placeholder="City (optional)"
          isClearable
          cacheOptions
          defaultOptions={false}
          noOptionsMessage={({ inputValue }) =>
            inputValue.length < 2 ? "Type at least 2 letters" : "No cities found"
          }
        />
      )}
    </div>
  );
}
