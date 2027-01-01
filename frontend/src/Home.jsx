
import { useEffect, useState } from "react";
import "./App.css";

// Backend API
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const SCOOTER_API = `${API_BASE}/api/scooters`;

// Replace with official SR EV contact details
const ADMIN_PHONE = "+91 8019013636";
const ADMIN_EMAIL = "srevelectricscooters@gmail.com";

function App() {
  const [scooters, setScooters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Customer review states
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    customerName: "",
    rating: 5,
    comment: "",
  });

  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  // Selected scooter and popup states
  const [selectedScooter, setSelectedScooter] = useState(null);
  const [showBuyPopup, setShowBuyPopup] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Fetch live scooter inventory
  useEffect(() => {
    async function fetchScooters() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(SCOOTER_API);

        if (!response.ok) {
          throw new Error(
            "Unable to load scooters. Please try again."
          );
        }

        const data = await response.json();

        setScooters(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.message || "Unable to connect to the server."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchScooters();
  }, []);
  // Fetch approved customer reviews
useEffect(() => {
  async function fetchReviews() {
    try {
      const response = await fetch(`${API_BASE}/api/reviews`);

      if (!response.ok) {
        throw new Error("Unable to load reviews.");
      }

      const data = await response.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Review loading error:", error);
    }
  }

  fetchReviews();
}, []);
  // Get all images for a scooter
  function getScooterImages(scooter) {
    if (!scooter) return [];

    if (
      Array.isArray(scooter.imageUrls) &&
      scooter.imageUrls.length > 0
    ) {
      return scooter.imageUrls.filter(
        (url) => typeof url === "string" && url.trim() !== ""
      );
    }

    // Backward compatibility for older scooter records
    if (scooter.imageUrl) {
      return [scooter.imageUrl];
    }

    return [];
  }

  // Current scooter gallery images
  const detailImages = getScooterImages(selectedScooter);

  // Open scooter details
  function openScooterDetails(scooter) {
    setSelectedScooter(scooter);
    setActiveImageIndex(0);
    setShowBuyPopup(false);
  }

  // Close all popups
  function closePopups() {
    setSelectedScooter(null);
    setShowBuyPopup(false);
    setActiveImageIndex(0);
  }

  // Navigate gallery
  function showPreviousImage() {
    setActiveImageIndex((previous) =>
      (previous - 1 + detailImages.length) % detailImages.length
    );
  }

  function showNextImage() {
    setActiveImageIndex((previous) =>
      (previous + 1) % detailImages.length
    );
  }

  // Format price
  function formatPrice(price) {
    if (price == null || price === "") {
      return "Contact for price";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  }
   // Submit customer review
async function submitReview(event) {
  event.preventDefault();

  setReviewLoading(true);
  setReviewMessage("");

  try {
    const response = await fetch(`${API_BASE}/api/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerName: reviewForm.customerName.trim(),
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      throw new Error(
        errorData.detail ||
        errorData.message ||
        "Unable to submit your review. Please try again."
      );
    }

    setReviewForm({
      customerName: "",
      rating: 5,
      comment: "",
    });

    setReviewMessage(
      "Thank you! Your review has been submitted and is awaiting admin approval."
    );

    setShowReviewForm(false);
  } catch (error) {
    setReviewMessage(error.message);
  } finally {
    setReviewLoading(false);
  }
}
  return (
    <div className="website">

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="logo">
          <span>SR</span> EV
          <small>ELECTRIC SCOOTERS</small>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#scooters">Our Scooters</a>
          <a href="#about">About Us</a>
          <a href="#reviews">Reviews</a>
          <a href="#contact" className="nav-contact">
            Contact Us
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">WELCOME TO SR EV</p>

          <h1>
            RIDE THE
            <br />
            <span>FUTURE.</span>
            DRIVE ELECTRIC.
          </h1>

          <p className="hero-description">
            Experience a smarter way to move.
            Discover electric scooters designed
            for your everyday journeys.
          </p>

          <div className="hero-buttons">
            <a href="#scooters" className="primary-btn">
              Explore Scooters →
            </a>

            <a href="#contact" className="secondary-btn">
              Enquire Now
            </a>
          </div>

          <div className="hero-note">
            <span>01</span> ELECTRIC MOBILITY. REDEFINED.
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle">
            <span className="hero-scooter">⚡</span>
          </div>
          <p>YOUR JOURNEY. YOUR ENERGY.</p>
        </div>
      </section>
      

      {/* INTRO STRIP */}
      <section className="intro-strip">
        <div>SMART MOBILITY</div>
        <div>ZERO TAILPIPE EMISSIONS</div>
        <div>MODERN DESIGN</div>
        <div>EVERYDAY COMFORT</div>
      </section>

      {/* SCOOTERS */}
      <section className="scooters section" id="scooters">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR RIDE</p>
            <h2>
              Explore Our Scooters<span>.</span>
            </h2>
          </div>

          <p>
            Discover the electric scooter that matches
            your lifestyle.
          </p>
        </div>

        {loading && (
          <div className="scooter-status">
            <p>Loading our scooters...</p>
          </div>
        )}

        {!loading && error && (
          <div className="scooter-status">
            <p>{error}</p>

            <button
              className="primary-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && scooters.length === 0 && (
          <div className="scooter-status">
            <p>
              No scooters are currently available.
              Please check back soon!
            </p>
          </div>
        )}

        {!loading && !error && scooters.length > 0 && (
          <div className="scooter-grid">
            {scooters.map((scooter) => {
              const images = getScooterImages(scooter);

              return (
                <article
                  className="scooter-card"
                  key={scooter.id}
                >
                  <div className="scooter-image">
                    <span className="scooter-tag">
                      {scooter.category || "SR EV SERIES"}
                    </span>

                    {images.length > 0 ? (
                      <img
                        src={images[0]}
                        alt={scooter.name}
                        className="customer-scooter-image"
                        loading="lazy"
                      />
                    ) : (
                      <div className="scooter-placeholder">
                        🛵
                      </div>
                    )}

                    <span className="image-caption">
                      {images.length > 0
                        ? scooter.model || "SR EV"
                        : "IMAGE COMING SOON"}
                    </span>
                  </div>

                  <div className="scooter-info">
                    <p className="scooter-type">
                      {scooter.category || "Electric Scooter"}
                    </p>

                    <h3>{scooter.name}</h3>

                    <p className="scooter-model">
                      {scooter.model}
                    </p>

                    <div className="specifications">
                      <div>
                        <span>Range</span>
                        <strong>
                          {scooter.rangeKm != null
                            ? `${scooter.rangeKm} km`
                            : "Coming soon"}
                        </strong>
                      </div>

                      <div>
                        <span>Top speed</span>
                        <strong>
                          {scooter.topSpeedKmph != null
                            ? `${scooter.topSpeedKmph} km/h`
                            : "Coming soon"}
                        </strong>
                      </div>

                      <div>
                        <span>Battery</span>
                        <strong>
                          {scooter.batteryCapacityKwh != null
                            ? `${scooter.batteryCapacityKwh} kWh`
                            : "Coming soon"}
                        </strong>
                      </div>
                    </div>

                    <div className="scooter-price">
                      {formatPrice(scooter.price)}
                    </div>

                    <button
                      className="card-link details-button"
                      onClick={() =>
                        openScooterDetails(scooter)
                      }
                    >
                      Enquire About This Model →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ABOUT */}
      <section className="about section" id="about">
        <div className="about-visual">
          <div className="about-symbol">SR EV</div>
          <p>MOVE SMARTER. LIVE BETTER.</p>
        </div>

        <div className="about-content">
          <p className="eyebrow">ABOUT SR EV</p>
          <h2>A New Way To Move<span>.</span></h2>

          <p>
            At SR EV Electric Scooters, we believe the
            future of mobility should be smarter,
            cleaner and more convenient.
          </p>

          <p>
            Explore modern electric mobility solutions
            built around your everyday travel needs.
          </p>

          <a href="#contact" className="primary-btn">
            Get In Touch →
          </a>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why section">
        <div className="section-heading centered">
          <div>
            <p className="eyebrow">THE SR EV DIFFERENCE</p>
            <h2>Why Choose Electric<span>?</span></h2>
          </div>
        </div>

        <div className="benefit-grid">
          <div className="benefit">
            <span>01</span>
            <h3>Smart Mobility</h3>
            <p>
              Discover a modern approach to everyday commuting.
            </p>
          </div>

          <div className="benefit">
            <span>02</span>
            <h3>Modern Design</h3>
            <p>
              Explore stylish electric scooters for today's roads.
            </p>
          </div>

          <div className="benefit">
            <span>03</span>
            <h3>Electric Future</h3>
            <p>
              Choose mobility with zero tailpipe emissions.
            </p>
          </div>

          <div className="benefit">
            <span>04</span>
            <h3>Personal Assistance</h3>
            <p>
              Connect with our team for help choosing your ride.
            </p>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      
{/* CUSTOMER REVIEWS */}
<section className="reviews section" id="reviews">
  <p className="eyebrow">CUSTOMER EXPERIENCES</p>

  <h2>Your Experience Matters<span>.</span></h2>

  <p>
    Have you visited SR EV? We would love to hear
    about your experience.
  </p>

  <button
    type="button"
    className="secondary-btn"
    onClick={() => {
      setShowReviewForm(!showReviewForm);
      setReviewMessage("");
    }}
  >
    {showReviewForm ? "Close Review Form" : "Share Your Experience →"}
  </button>

  {reviewMessage && (
    <p className="review-message" role="status">
      {reviewMessage}
    </p>
  )}

  {/* REVIEW FORM */}
  {showReviewForm && (
    <form className="customer-review-form" onSubmit={submitReview}>
      <h3>Share Your Experience</h3>

      <label htmlFor="reviewName">Your Name</label>

      <input
        id="reviewName"
        type="text"
        placeholder="Enter your name"
        maxLength="80"
        required
        value={reviewForm.customerName}
        onChange={(e) =>
          setReviewForm({
            ...reviewForm,
            customerName: e.target.value,
          })
        }
      />

      <label>Your Rating</label>

      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={
              star <= reviewForm.rating
                ? "review-star selected"
                : "review-star"
            }
            onClick={() =>
              setReviewForm({
                ...reviewForm,
                rating: star,
              })
            }
            aria-label={`Rate ${star} out of 5`}
          >
            ★
          </button>
        ))}
      </div>

      <label htmlFor="reviewComment">Your Experience</label>

      <textarea
        id="reviewComment"
        placeholder="Tell us about your experience with SR EV..."
        rows="5"
        maxLength="1000"
        required
        value={reviewForm.comment}
        onChange={(e) =>
          setReviewForm({
            ...reviewForm,
            comment: e.target.value,
          })
        }
      />

      <button
        type="submit"
        className="primary-btn"
        disabled={reviewLoading}
      >
        {reviewLoading ? "Submitting..." : "Submit Review →"}
      </button>
    </form>
  )}

  {/* APPROVED REVIEWS */}
  <div className="customer-reviews-list">
    <h3>What Our Customers Say</h3>

    {reviews.length === 0 ? (
      <p className="no-reviews">
        Be the first to share your experience with SR EV!
      </p>
    ) : (
      <div className="customer-review-grid">
        {reviews.map((review) => (
          <article className="customer-review-card" key={review.id}>
            <div className="review-card-stars">
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </div>

            <p className="review-card-comment">
              "{review.comment}"
            </p>

            <h4>{review.customerName}</h4>
          </article>
        ))}
      </div>
    )}
  </div>
</section>

      {/* CONTACT */}
      <section className="contact section" id="contact">
        <div>
          <p className="eyebrow">LET'S CONNECT</p>

          <h2>
            Ready For Your
            <br />
            Electric Journey<span>?</span>
          </h2>

          <p>
            Interested in a scooter? Contact our team
            for model details, availability and enquiries.
          </p>
        </div>

        <div className="contact-box">
  <h3>Contact Our Team</h3>

  <p>
    Our team is ready to help you find your ride.
  </p>

  <a
    href={`tel:${ADMIN_PHONE.replace(/\s/g, "")}`}
    className="primary-btn"
  >
    Call Us: {ADMIN_PHONE}
  </a>

  <a
    href={`mailto:${ADMIN_EMAIL}`}
    className="contact-email-link"
  >
    Email Us: {ADMIN_EMAIL}
  </a>
</div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <a href="#home" className="logo">
          <span>SR</span> EV
          <small>ELECTRIC SCOOTERS</small>
        </a>

        <p>
          © {new Date().getFullYear()} SR EV Electric Scooters.
        </p>

        <div className="footer-contact">
          <a href={`tel:${ADMIN_PHONE.replace(/\s/g, "")}`}>
            {ADMIN_PHONE}
          </a>
          <a href={`mailto:${ADMIN_EMAIL}`}>
            {ADMIN_EMAIL}
          </a>
        </div>

        <a href="#home">Back to top ↑</a>
      </footer>

      {/* SCOOTER DETAILS POPUP */}
      {selectedScooter && (
        <div
          className="ev-modal-overlay"
          onClick={closePopups}
        >
          <div
            className="ev-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="ev-modal-close"
              onClick={closePopups}
              aria-label="Close scooter details"
            >
              ×
            </button>

            <div className="ev-details-content">

              {/* MULTIPLE IMAGE GALLERY */}
              <div className="ev-details-image">
                {detailImages.length > 0 ? (
                  <div className="ev-gallery">

                    <div className="ev-gallery-main">
                      <img
                        src={detailImages[activeImageIndex]}
                        alt={`${selectedScooter.name} photo ${
                          activeImageIndex + 1
                        }`}
                      />

                      {detailImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="ev-gallery-arrow ev-gallery-prev"
                            onClick={showPreviousImage}
                            aria-label="Previous image"
                          >
                            ‹
                          </button>

                          <button
                            type="button"
                            className="ev-gallery-arrow ev-gallery-next"
                            onClick={showNextImage}
                            aria-label="Next image"
                          >
                            ›
                          </button>
                        </>
                      )}

                      {detailImages.length > 1 && (
                        <span className="ev-gallery-counter">
                          {activeImageIndex + 1} /{" "}
                          {detailImages.length}
                        </span>
                      )}
                    </div>

                    {detailImages.length > 1 && (
                      <div className="ev-gallery-thumbnails">
                        {detailImages.map((image, index) => (
                          <button
                            type="button"
                            key={`${image}-${index}`}
                            className={
                              activeImageIndex === index
                                ? "ev-gallery-thumbnail active"
                                : "ev-gallery-thumbnail"
                            }
                            onClick={() =>
                              setActiveImageIndex(index)
                            }
                            aria-label={`View photo ${index + 1}`}
                          >
                            <img
                              src={image}
                              alt={`Scooter thumbnail ${index + 1}`}
                            />
                          </button>
                        ))}
                      </div>
                    )}

                  </div>
                ) : (
                  <span>🛵</span>
                )}
              </div>

              {/* SCOOTER DETAILS */}
              <div className="ev-details-info">
                <p className="eyebrow">
                  {selectedScooter.category || "SR EV SERIES"}
                </p>

                <h2>{selectedScooter.name}</h2>

                <p className="ev-details-model">
                  Model: {selectedScooter.model || "Not specified"}
                </p>

                <h3 className="ev-details-price">
                  {formatPrice(selectedScooter.price)}
                </h3>

                <div className="ev-description">
                  <h3>About This Scooter</h3>

                  <p>
                    {selectedScooter.description ||
                      "More information about this scooter will be available soon. Please contact our team."}
                  </p>
                </div>

                <h3 className="ev-spec-heading">
                  Scooter Specifications
                </h3>

                <div className="ev-details-specs">
                  <div>
                    <span>Category</span>
                    <strong>
                      {selectedScooter.category || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Range</span>
                    <strong>
                      {selectedScooter.rangeKm != null
                        ? `${selectedScooter.rangeKm} km`
                        : "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Top Speed</span>
                    <strong>
                      {selectedScooter.topSpeedKmph != null
                        ? `${selectedScooter.topSpeedKmph} km/h`
                        : "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Battery Capacity</span>
                    <strong>
                      {selectedScooter.batteryCapacityKwh != null
                        ? `${selectedScooter.batteryCapacityKwh} kWh`
                        : "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Charging Time</span>
                    <strong>
                      {selectedScooter.chargingTime ||
                        "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Model</span>
                    <strong>
                      {selectedScooter.model || "Not specified"}
                    </strong>
                  </div>
                </div>

                <button
                  className="ev-buy-button"
                  onClick={() => setShowBuyPopup(true)}
                >
                  Buy Now →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BUY / CONTACT POPUP */}
      {showBuyPopup && selectedScooter && (
        <div
          className="ev-modal-overlay ev-buy-overlay"
          onClick={() => setShowBuyPopup(false)}
        >
          <div
            className="ev-buy-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="ev-modal-close"
              onClick={() => setShowBuyPopup(false)}
              aria-label="Close contact popup"
            >
              ×
            </button>

            <div className="ev-buy-icon">⚡</div>

            <p className="eyebrow">
              SR EV ELECTRIC SCOOTERS
            </p>

            <h2>Interested in Buying?</h2>

            <p className="ev-buy-message">
              Thank you for your interest in the{" "}
              <strong>{selectedScooter.name}</strong>!

              <br />
              <br />

              To purchase this scooter, please contact
              our team. We will be happy to assist you.
            </p>

            <div className="ev-contact-details">
              <a
                href={`tel:${ADMIN_PHONE.replace(/\s/g, "")}`}
              >
                <span>☎</span>
                <div>
                  <small>Call Our Team</small>
                  <strong>{ADMIN_PHONE}</strong>
                </div>
              </a>

              <a href={`mailto:${ADMIN_EMAIL}`}>
                <span>✉</span>
                <div>
                  <small>Email Our Team</small>
                  <strong>{ADMIN_EMAIL}</strong>
                </div>
              </a>
            </div>

            <button
              className="ev-buy-button"
              onClick={() => setShowBuyPopup(false)}
            >
              Continue Exploring
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
