import Navbar from "../components/Navbar.js";
import "../css/Reviews.css";
import { COUNTRIES } from "../components/constants.js";
import { useState, useEffect, useCallback } from "react";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { Rating } from "react-simple-star-rating";
import PageTransition from "../components/PageTransition.js";
import { useCurrentUser } from "../ProtectedRoute.js";

const PAGE_SIZE = 50;   // same as the server

export default function Reviews() {
  const user = useCurrentUser();
  const username = user.username;
  const isAdmin = user.role === "admin";

  const [country,setCountry] = useState(null);  // { value: "GR", label: "Greece" }
  const [city,setCity] = useState(null);        // { value: "Athens", label: "Athens" }
  const [rating,setRating] = useState(null);
  const [reviewText,setReviewText] = useState("");
  const [error,setError] = useState("");
  const [loaderror,setLoadError] = useState("");
  const [hasMore,setHasMore] = useState(false);
  const [reviews,setReviews] = useState(null);      // null until loaded

  const countryOptions = COUNTRIES.map(c => ({ value: c.code, label: c.name }));

  // Reset city whenever country changes
  useEffect(() => {
    setCity(null);
    setError("");
  },[country]);

  // City autocomplete 
  async function loadCityOptions(input) {
    if (!country || !input || input.length < 2) return [];
    const res = await fetch(
      `/api/cities/search?q=${encodeURIComponent(input)}&country=${country.value}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.map(c => ({ value: c.city,label: c.city }));
  }

  
  // With `before` (a review id), loads the page of older reviews after it
  const fetchReviews = useCallback(async (before) => {
    try {
      const params = new URLSearchParams();
      if (country)params.set("country", country.label);
      if (city)params.set("city", city.value);
      if (before)params.set("before", before);
      const qs = params.toString() ? `?${params}` : "";
      const res = await fetch(`/api/reviews${qs}`);

      if (res.status === 401) {
        window.location.href = "/";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setReviews(prev => before ? [...prev,...data] : data);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      setLoadError(err.message || "Failed to load reviews");
    }
  },[country,city]);

  useEffect(() => {
    fetchReviews();
  },[fetchReviews]);

  async function deleteReview(id) {
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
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

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: country.label,
          city: city ? city.value : null,
          rating,
          text: reviewText,
        })
      });

      if (!res.ok) {
        const data = await res.json();
        return setError(data.message || "Failed to submit review");
      }
      setRating(null);
      setReviewText("");
      fetchReviews();
    } catch (err) {
      console.log(err);
    }
  }

  const place = city?.value || country?.label;

  return (
    <>
      <Navbar username={username} page="reviews" />
      <div className="home_backdrop dim" aria-hidden="true" />
      <PageTransition>
        <main className="reviews_page">
          <div className="reviews panel">
            <div className="panel_head panel_head--row">
              <h1 className="reviews_title">Reviews</h1>
              <div className="filter_group">
                <Select
                classNamePrefix="rs"
                aria-label="Select country"
                options={countryOptions}
                value={country}
                onChange={(opt) => setCountry(opt)}
                placeholder="Country"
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
            </div>

            <div className="panel_body review_list">
              {loaderror && <div className="panel_empty" role="alert">{String(loaderror)}</div>}
              {reviews?.length === 0 && (
                <div className="panel_empty">
                  <div>{place ? `No reviews for ${place} yet` : "No reviews yet"}</div>
                  Been there? Write the first one below
                </div>
              )}
              {reviews?.map((review) => (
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
                      type="button"
                      className="delete_review_btn"
                      onClick={() => deleteReview(review._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
              {hasMore && (
                <button type="button" className="delete_review_btn" onClick={() => fetchReviews(reviews[reviews.length - 1]._id)}>
                  Load older reviews
                </button>
              )}
            </div>

            <div className="review_form">
              <div className="review_form-top">
                <h2>{place ? `Write a review of ${place}` : "Write a review"}</h2>
                <Rating
                  initialValue={rating}
                  onClick={setRating}
                  size={24}
                  emptyColor="#9dbdd1"
                  SVGstyle={{ display: "inline-block" }}
                />
                {error && <span className="review_error" role="alert">{error}</span>}
              </div>
              <div className="review_box">
                <textarea
                  aria-label="Write your review"
                  name="myInput"
                  className="reviewInput"
                  placeholder="What was it like?"
                  maxLength={2000}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
                <button type="button" className="review_submit" onClick={submit_review}>Submit</button>
              </div>
            </div>
          </div>
        </main>
      </PageTransition>
    </>
  );
}
