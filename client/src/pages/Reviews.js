import Navbar from "../components/Navbar.js";
import "../css/Reviews.css";
import { useState, useEffect, useCallback } from "react";
import { Rating } from "react-simple-star-rating";
import { MdEdit } from "react-icons/md";
import { request } from "../api.js";
import ConfirmDelete from "../components/ConfirmDelete.js";
import PageTransition from "../components/PageTransition.js";
import PlacePicker from "../components/PlacePicker.js";
import ReviewDialog from "../components/ReviewDialog.js";
import { useCurrentUser } from "../ProtectedRoute.js";

const PAGE_SIZE = 50;   // same as the server

export default function Reviews() {
  const user = useCurrentUser();
  const username = user.username;
  const isAdmin = user.role === "admin";

  const [filter,setFilter] = useState({ country: null, city: null });
  const [writing,setWriting] = useState(false);
  const [loadError,setLoadError] = useState(null);  // { message, before }
  const [hasMore,setHasMore] = useState(false);
  const [reviews,setReviews] = useState(null);      // null until loaded

  const { country, city } = filter;

  // With `before` (a review id), loads the page of older reviews after it
  const fetchReviews = useCallback(async (before) => {
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (country)params.set("country", country.label);
      if (city)params.set("city", city.value);
      if (before)params.set("before", before);
      const qs = params.toString() ? `?${params}` : "";
      const data = await request(`/api/reviews${qs}`);
      setReviews(prev => before ? [...prev,...data] : data);
      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      if (!before) {
        setReviews(null);   // they belong to the previous filter
        setHasMore(false);
      }
      setLoadError({ message: err.message, before });
    }
  },[country,city]);

  useEffect(() => {
    fetchReviews();
  },[fetchReviews]);

  async function deleteReview(id) {
    await request(`/api/reviews/${id}`, "DELETE");
    setReviews(prev => prev.filter(r => r._id !== id));
  }

  function showPosted(review) {
    setWriting(false);
    const hidden = (country && country.label !== review.country) || (city && city.value !== review.city);
    if (hidden) setFilter({ country: null, city: null });   // reloads the list
    else if (reviews) setReviews([review, ...reviews]);
    else fetchReviews();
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
              <PlacePicker
                country={country}
                city={city}
                onChange={(country, city) => setFilter({ country, city })}
                placeholder="All countries"
              />
              <button type="button" className="write_review" onClick={() => setWriting(true)}>
                <MdEdit /> Write a review
              </button>
            </div>

            <div className="panel_body review_list">
              {reviews?.length === 0 && (
                <div className="panel_empty">
                  <div>{place ? `No reviews for ${place} yet` : "No reviews yet"}</div>
                  Been there? Write the first one
                </div>
              )}
              {reviews?.map((review) => (
                <article key={review._id} className="review">
                  <div className="review-top">
                    <h2>{review.city ? `${review.city}, ${review.country}` : review.country}</h2>
                    <span className="sr_only">{review.rating} out of 5 stars</span>
                    <span aria-hidden="true">
                      <Rating
                        initialValue={review.rating}
                        readonly
                        size={20}
                        SVGstyle={{ display: "inline-block" }}
                      />
                    </span>
                  </div>
                  <p className="review_text">{review.text}</p>
                  <div className="review-bottom">
                    <span>
                      <strong>{review.username}</strong>
                      {review.createdAt && ", " + new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                    {(review.username === username || isAdmin) && (
                      <ConfirmDelete question="Delete this review?" onDelete={() => deleteReview(review._id)} />
                    )}
                  </div>
                </article>
              ))}
              {loadError && (
                <div className="load_error" role="alert">
                  {loadError.message}
                  <button type="button" className="show_more_btn" onClick={() => fetchReviews(loadError.before)}>Try again</button>
                </div>
              )}
              {hasMore && !loadError && (
                <button type="button" className="show_more_btn" onClick={() => fetchReviews(reviews[reviews.length - 1]._id)}>
                  Load older reviews
                </button>
              )}
            </div>
          </div>
        </main>
      </PageTransition>
      <ReviewDialog open={writing} place={filter} onClose={() => setWriting(false)} onPosted={showPosted} />
    </>
  );
}
