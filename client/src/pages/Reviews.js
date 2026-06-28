import Navbar from "../components/Navbar.js";
import { useLocation } from "react-router-dom";
import "../css/Reviews.css";
import { COUNTRIES } from "../components/constants.js";
import { useState, useEffect, useCallback } from "react";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { Rating } from "react-simple-star-rating";
import PageTransition from "../components/PageTransition.js";
import { getMe } from "../api.js";

export default function Reviews() {
  const location = useLocation();
  const username = location.state.username;

  const [country,setCountry] = useState(null);  // { value: "GR", label: "Greece" }
  const [city,setCity] = useState(null);        // { value: "Athens", label: "Athens" }
  const [rating,setRating] = useState(null);
  const [reviewText,setReviewText] = useState("");
  const [error,setError] = useState("");
  const [loaderror,setLoadError] = useState("");
  const [reviews,setReviews] = useState([]);
  const [isAdmin,setIsAdmin] = useState(false);

  // Fetch logged-in user to determine admin status
  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const user = await getMe(token);
        setIsAdmin(user.role === "admin");
      } catch (err) {
        console.log(err.message);
      }
    }
    fetchUser();
  },[]);

  const countryOptions = COUNTRIES.map(c => ({ value: c.code, label: c.name }));

  // Reset city whenever country changes
  useEffect(() => {
    setCity(null);
    setError("");
  },[country]);

  // City autocomplete 
  async function loadCityOptions(input) {
    if (!country || !input || input.length < 2) return [];
    const token = localStorage.getItem("token");
    const res = await fetch(
      `/api/cities/search?q=${encodeURIComponent(input)}&country=${country.value}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.map(c => ({ value: c.city,label: c.city }));
  }

  
  const fetchReviews = useCallback(async () => {
    const token = localStorage.getItem("token");
    try {
      const params = new URLSearchParams();
      if (country)params.set("country", country.label);
      if (city)params.set("city", city.value);
      const qs = params.toString() ? `?${params}` : "";
      const res = await fetch(`/api/reviews${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/";
        return;
      }
      const data = await res.json();
      setReviews(data);
    } catch (err) {
      setLoadError(err.message || "Failed to load reviews");
    }
  },[country,city]);

  useEffect(() => {
    fetchReviews();
  },[fetchReviews]);

  async function deleteReview(id) {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/";
        return;
      }
      if (!res.ok) {
        console.log("Failed to delete review");
        return;
      }
      setReviews(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      console.log(err);
    }
  }

  async function submit_review() {
    setError("");
    if (!country)return setError("Please select a country");
    if (!rating)return setError("Please select a rating");
    if (!reviewText)return setError("Please write a review");

    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          country: country.label,
          city: city ? city.value : null,
          rating,
          text: reviewText,
        })
      });

      if (!res.ok) {
        console.log("Failed to submit review");
        return;
      }
      setRating(null);
      setReviewText("");
      fetchReviews();
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <PageTransition>
      <main className="reviews_page">
        <Navbar username={username} page="reviews" />
        <div className="Main_Panel">
          <div className="upper_panel">
            <span>Reviews</span>

            <div className="filter_group">
                <Select
                classNamePrefix="rs"
                aria-label="Select country"
                options={countryOptions}
                value={country}
                onChange={(opt) => setCountry(opt)}
                placeholder="Select country..."
                isClearable
                />
                {country && (
                <AsyncSelect
                classNamePrefix="rs"
                aria-label="Search a city"
                key={country.value}
                loadOptions={loadCityOptions}
                value={city}
                onChange={setCity}
                placeholder={`Search a city in ${country.label}... (optional)`}
                isClearable
                cacheOptions
                defaultOptions={false}
                noOptionsMessage={({ inputValue }) =>
                inputValue.length < 2 ? "Type at least 2 letters" : "No cities found"
                    }
                />
                )}
            </div>
          </div>

          <div className="middle_panel">
            {loaderror && <div>{String(loaderror)}</div>}
            {reviews.map((review) => (
              <div key={review._id} className="review_card">
                <div className="review_card-top">
                  <span className="review_username">{review.username}</span>
                  <span className="review_country">
                    {review.city ? `${review.city}, ${review.country}` : review.country}
                  </span>
                  <Rating
                    initialValue={review.rating}
                    readonly
                    size={18}
                    SVGstyle={{ display: "inline-block" }}
                  />
                </div>
                <p className="review_text">{review.text}</p>
                {(review.username === username || isAdmin) && (
                  <button
                    className="delete_review_btn"
                    onClick={() => deleteReview(review._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="lower_panel">
            <div className="lower_panel-top">
              <span className="lower-title">WRITE A REVIEW</span>
              <Rating
                initialValue={rating}
                onClick={setRating}
                size={28}
                SVGstyle={{ display: "inline-block" }}
              />
            </div>
            {error && <div className="errorDiv">{error}</div>}
            <div className="review_box">
              <textarea
                aria-label="Write your review" 
                name="myInput"
                className="reviewInput"
                placeholder="Share your experience..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              <button onClick={submit_review}>Submit</button>
            </div>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
