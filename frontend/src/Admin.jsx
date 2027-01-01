
import { useState, useEffect } from "react";
import "./Admin.css";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const API = `${API_BASE}/api/scooters`;
const LOGIN_API = `${API_BASE}/api/auth/login`;
const REVIEW_API = `${API_BASE}/api/reviews/admin`;

const emptyScooter = {
  name: "",
  model: "",
  category: "",
  description: "",
  price: "",
  rangeKm: "",
  topSpeedKmph: "",
  batteryCapacityKwh: "",
  chargingTime: "",
  imageUrl: "",
  imageUrls: [],
  active: true,
};

function Admin() {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [token, setToken] = useState(
    () => sessionStorage.getItem("adminToken") || ""
  );

  const [loggedIn, setLoggedIn] = useState(
    () => Boolean(sessionStorage.getItem("adminToken"))
  );

  const [scooters, setScooters] = useState([]);
  const [form, setForm] = useState({ ...emptyScooter });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [restoring, setRestoring] = useState(
    () => Boolean(sessionStorage.getItem("adminToken"))
  );

  // Gallery states
  const [imageFiles, setImageFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // Customer review management
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewActionId, setReviewActionId] = useState(null);
  const [reviewMessage, setReviewMessage] = useState("");

  // Create temporary image previews
  useEffect(() => {
    const urls = imageFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imageFiles]);

  const authHeader = () => `Bearer ${token}`;

  async function getErrorMessage(response, fallback) {
    try {
      const data = await response.json();
      return data.message || data.error || fallback;
    } catch {
      return fallback;
    }
  }

  // Load scooters
  async function loadScooters(authToken = token) {
    const response = await fetch(API, {
      headers: authToken
        ? { Authorization: `Bearer ${authToken}` }
        : {},
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to load scooters.")
      );
    }

    const data = await response.json();
    setScooters(data);
    return data;
  }

  // Load customer reviews
  async function loadReviews(authToken = token) {
    const response = await fetch(REVIEW_API, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(
          response,
          "Unable to load customer reviews."
        )
      );
    }

    const data = await response.json();
    setReviews(data);
    return data;
  }

  // Restore admin session
  useEffect(() => {
    const savedToken = sessionStorage.getItem("adminToken");

    if (!savedToken) {
      setRestoring(false);
      return;
    }

    let cancelled = false;

    async function restoreSession() {
      try {
        const response = await fetch(API, {
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (!response.ok) {
          throw new Error("Session expired or invalid.");
        }

        const scooterData = await response.json();

        if (cancelled) return;

        setToken(savedToken);
        setScooters(scooterData);
        setLoggedIn(true);

        // Load reviews only after successful session restoration
        try {
          const reviewResponse = await fetch(REVIEW_API, {
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          });

          if (!reviewResponse.ok) {
            throw new Error(
              await getErrorMessage(
                reviewResponse,
                "Unable to load customer reviews."
              )
            );
          }

          const reviewData = await reviewResponse.json();

          if (!cancelled) {
            setReviews(reviewData);
            setReviewMessage("");
          }
        } catch (error) {
          if (!cancelled) {
            setReviewMessage(error.message);
          }
        }
      } catch {
        if (cancelled) return;

        sessionStorage.removeItem("adminToken");
        setToken("");
        setLoggedIn(false);
        setScooters([]);
        setReviews([]);

        setMessage(
          "Your session has expired. Please log in again."
        );
      } finally {
        if (!cancelled) {
          setRestoring(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  // Admin login
  async function login(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setReviewMessage("");

    try {
      const response = await fetch(LOGIN_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: credentials.username.trim(),
          password: credentials.password,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Invalid admin username or password."
          )
        );
      }

      const data = await response.json();

      if (!data.token) {
        throw new Error(
          "Login response did not contain a JWT token."
        );
      }

      const scooterResponse = await fetch(API, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      if (!scooterResponse.ok) {
        throw new Error(
          "Login succeeded, but inventory could not be loaded."
        );
      }

      const scooterData = await scooterResponse.json();

      // Save session
      sessionStorage.setItem("adminToken", data.token);

      setToken(data.token);
      setScooters(scooterData);
      setLoggedIn(true);

      setCredentials((previous) => ({
        ...previous,
        password: "",
      }));

      setMessage("Welcome to SR EV Admin Dashboard!");

      // Load reviews using the newly received token
      try {
        const reviewResponse = await fetch(REVIEW_API, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        });

        if (!reviewResponse.ok) {
          throw new Error(
            await getErrorMessage(
              reviewResponse,
              "Unable to load customer reviews."
            )
          );
        }

        const reviewData = await reviewResponse.json();
        setReviews(reviewData);
      } catch (error) {
        setReviewMessage(error.message);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Reset gallery and form
  function resetForm() {
    setForm({ ...emptyScooter });
    setImageFiles([]);
    setEditingId(null);
  }

  // Add scooter
  function openAddForm() {
    resetForm();
    setShowForm(true);
    setMessage("");
  }

  // Edit scooter
  function openEditForm(scooter) {
    setEditingId(scooter.id);

    setForm({
      ...scooter,
      price: scooter.price ?? "",
      rangeKm: scooter.rangeKm ?? "",
      topSpeedKmph: scooter.topSpeedKmph ?? "",
      batteryCapacityKwh: scooter.batteryCapacityKwh ?? "",
      imageUrls: scooter.imageUrls || [],
    });

    setImageFiles([]);
    setShowForm(true);
    setMessage("");
  }

  // Update normal form fields
  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  // Select images
  function handleImageSelection(event) {
    const selected = Array.from(event.target.files || []);

    if (selected.length > 6) {
      setMessage("You can select a maximum of 6 images.");
      event.target.value = "";
      return;
    }

    const invalidFile = selected.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setMessage("Please select valid image files only.");
      event.target.value = "";
      return;
    }

    const tooLarge = selected.find(
      (file) => file.size > 10 * 1024 * 1024
    );

    if (tooLarge) {
      setMessage("Each image must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setImageFiles(selected);
    setMessage("");

    event.target.value = "";
  }

  // Remove selected image
  function removeSelectedImage(index) {
    setImageFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  // Remove all newly selected images
  function clearSelectedImages() {
    setImageFiles([]);
  }

  // Upload gallery to backend
  async function uploadGallery(scooterId) {
    const formData = new FormData();

    imageFiles.forEach((file) => {
      formData.append("images", file);
    });

    const response = await fetch(
      `${API}/${scooterId}/images`,
      {
        method: "PUT",
        headers: {
          Authorization: authHeader(),
        },
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(
          response,
          "Scooter saved, but image upload failed."
        )
      );
    }

    return await response.json();
  }

  // Save scooter and upload images
  async function saveScooter(event) {
    event.preventDefault();

    if (!token) {
      setMessage("Your session has expired. Please log in again.");
      logout();
      return;
    }

    if (imageFiles.length > 6) {
      setMessage("You can upload a maximum of 6 images.");
      return;
    }

    setLoading(true);
    setMessage("");

    const { imageUrls, ...formFields } = form;

    const payload = {
      ...formFields,
      price: Number(form.price),
      rangeKm: Number(form.rangeKm),
      topSpeedKmph: Number(form.topSpeedKmph),
      batteryCapacityKwh: Number(form.batteryCapacityKwh),
    };

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: authHeader(),
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        if (
          response.status === 401 ||
          response.status === 403
        ) {
          throw new Error(
            "Your session is invalid or does not have admin permission."
          );
        }

        throw new Error(
          await getErrorMessage(response, "Unable to save scooter.")
        );
      }

      let savedScooter = await response.json();

      setEditingId(savedScooter.id);

      if (imageFiles.length > 0) {
        savedScooter = await uploadGallery(savedScooter.id);
      }

      await loadScooters();

      setShowForm(false);
      resetForm();

      setMessage(
        imageFiles.length > 0
          ? "Scooter and gallery saved successfully!"
          : "Scooter saved successfully!"
      );
    } catch (error) {
      setMessage(error.message);

      if (
        error.message.includes("session is invalid") ||
        error.message.includes("session has expired")
      ) {
        logout();
      } else if (editingId === null) {
        try {
          const latest = await loadScooters();
          const newest = latest[latest.length - 1];

          if (newest && newest.id) {
            setEditingId(newest.id);
          }
        } catch {
          // Keep the original error message.
        }
      }
    } finally {
      setLoading(false);
    }
  }

  // Delete scooter
  async function deleteScooter(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this scooter?"
    );

    if (!confirmed) return;

    if (!token) {
      setMessage("Your session has expired. Please log in again.");
      logout();
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: authHeader(),
        },
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, "Unable to delete scooter.")
        );
      }

      await loadScooters();
      setMessage("Scooter deactivated successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Approve or reject a customer review
  async function updateReviewStatus(id, action) {
    if (!token) {
      setReviewMessage("Please log in again.");
      logout();
      return;
    }

    setReviewActionId(id);
    setReviewMessage("");

    try {
      const response = await fetch(
        `${REVIEW_API}/${id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: authHeader(),
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            `Unable to ${action} review.`
          )
        );
      }

      await loadReviews();

      setReviewMessage(
        action === "approve"
          ? "Review approved successfully!"
          : "Review rejected successfully!"
      );
    } catch (error) {
      setReviewMessage(error.message);
    } finally {
      setReviewActionId(null);
    }
  }

  // Delete a customer review permanently
  async function deleteReview(id) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    setReviewActionId(id);
    setReviewMessage("");

    try {
      const response = await fetch(`${REVIEW_API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: authHeader(),
        },
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Unable to delete review."
          )
        );
      }

      await loadReviews();
      setReviewMessage("Review deleted successfully!");
    } catch (error) {
      setReviewMessage(error.message);
    } finally {
      setReviewActionId(null);
    }
  }

  // Logout
  function logout() {
    sessionStorage.removeItem("adminToken");

    setToken("");
    setCredentials({
      username: "",
      password: "",
    });

    setLoggedIn(false);
    setScooters([]);
    setReviews([]);
    setReviewMessage("");

    resetForm();
    setMessage("");
    setShowForm(false);
  }

  if (restoring) {
    return (
      <div className="admin-login-page">
        <div className="login-card">
          <div className="admin-logo">SR EV</div>
          <p className="admin-label">ADMINISTRATION</p>
          <h2>Restoring your session...</h2>
          <p className="login-description">
            Please wait while we load your showroom inventory.
          </p>
        </div>
      </div>
    );
  }

  // LOGIN PAGE
  if (!loggedIn) {
    return (
      <div className="admin-login-page">
        <form className="login-card" onSubmit={login}>
          <div className="admin-logo">SR EV</div>

          <p className="admin-label">ADMINISTRATION</p>

          <h1>Welcome Back</h1>

          <p className="login-description">
            Sign in to manage your showroom inventory.
          </p>

          <label>Username</label>

          <input
            required
            type="text"
            autoComplete="username"
            value={credentials.username}
            onChange={(e) =>
              setCredentials((previous) => ({
                ...previous,
                username: e.target.value,
              }))
            }
            placeholder="Admin username"
          />

          <label>Password</label>

          <input
            required
            type="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={(e) =>
              setCredentials((previous) => ({
                ...previous,
                password: e.target.value,
              }))
            }
            placeholder="Admin password"
          />

          {message && (
            <p className="admin-message" role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="admin-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <a href="/" className="back-home">
            ← Back to website
          </a>
        </form>
      </div>
    );
  }

  // ADMIN DASHBOARD
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">SR EV</div>

        <p className="admin-label">SHOWROOM ADMIN</p>

        <a href="#overview">Overview</a>
        <a href="#inventory">Scooter Inventory</a>
        <a href="#customer-reviews">Customer Reviews</a>

        <button
          type="button"
          onClick={logout}
          className="logout-button"
        >
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-label">MANAGEMENT PANEL</p>
            <h1>Dashboard</h1>
          </div>

          <span className="admin-status">Admin</span>
        </header>

        {message && (
          <p className="dashboard-message" role="status">
            {message}
          </p>
        )}

        {/* STATISTICS */}
        <section className="admin-stats" id="overview">
          <div className="stat-card">
            <span>Total Active Scooters</span>
            <strong>{scooters.length}</strong>
          </div>

          <div className="stat-card">
            <span>Inventory Status</span>
            <strong>Live</strong>
          </div>
        </section>

        {/* INVENTORY */}
        <section className="inventory-section" id="inventory">
          <div className="inventory-heading">
            <div>
              <p className="admin-label">YOUR SHOWROOM</p>
              <h2>Scooter Inventory</h2>
            </div>

            <button
              type="button"
              className="admin-button"
              onClick={openAddForm}
              disabled={loading}
            >
              + Add Scooter
            </button>
          </div>

          {/* ADD / EDIT FORM */}
          {showForm && (
            <form
              className="scooter-form"
              onSubmit={saveScooter}
            >
              <h3>
                {editingId ? "Edit Scooter" : "Add New Scooter"}
              </h3>

              <div className="admin-form-grid">
                {[
                  ["name", "Scooter Name"],
                  ["model", "Model"],
                  ["category", "Category"],
                  ["price", "Price (₹)"],
                  ["rangeKm", "Range (KM)"],
                  ["topSpeedKmph", "Top Speed (KM/H)"],
                  ["batteryCapacityKwh", "Battery Capacity (kWh)"],
                  ["chargingTime", "Charging Time"],
                ].map(([name, label]) => {
                  const numericFields = [
                    "price",
                    "rangeKm",
                    "topSpeedKmph",
                    "batteryCapacityKwh",
                  ];

                  return (
                    <label key={name}>
                      {label}

                      <input
                        name={name}
                        value={form[name] ?? ""}
                        onChange={updateField}
                        required
                        type={
                          numericFields.includes(name)
                            ? "number"
                            : "text"
                        }
                        step={
                          name === "batteryCapacityKwh"
                            ? "0.01"
                            : "any"
                        }
                        min={
                          numericFields.includes(name)
                            ? "0"
                            : undefined
                        }
                      />
                    </label>
                  );
                })}
              </div>

              {/* IMAGE GALLERY PICKER */}
              <div className="admin-gallery-section">
                <h3>Scooter Photo Gallery</h3>

                <p>
                  Select up to 6 photos from your phone or computer.
                  Supported image formats include JPG, PNG and WebP.
                </p>

                {editingId &&
                  (form.imageUrls?.length > 0 || form.imageUrl) && (
                    <div className="admin-existing-gallery">
                      <h4>Currently Saved Photos</h4>

                      <div className="admin-image-grid">
                        {(form.imageUrls?.length > 0
                          ? form.imageUrls
                          : [form.imageUrl]
                        ).map((url, index) => (
                          <div
                            className="admin-image-preview"
                            key={`${url}-${index}`}
                          >
                            <img
                              src={url}
                              alt={`Saved scooter ${index + 1}`}
                            />

                            <span>Saved</span>
                          </div>
                        ))}
                      </div>

                      <p className="gallery-note">
                        Selecting new photos below will replace
                        this entire gallery. Leave the picker empty
                        to keep the saved photos.
                      </p>
                    </div>
                  )}

                <label className="gallery-upload-label">
                  <span className="gallery-upload-icon">＋</span>
                  <strong>Select Scooter Photos</strong>
                  <small>
                    Choose 1 to 6 images · Maximum 10 MB each
                  </small>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelection}
                  />
                </label>

                {previewUrls.length > 0 && (
                  <div className="admin-new-gallery">
                    <div className="gallery-preview-heading">
                      <h4>Selected Photos</h4>

                      <button
                        type="button"
                        onClick={clearSelectedImages}
                        className="clear-gallery-button"
                      >
                        Clear all
                      </button>
                    </div>

                    <div className="admin-image-grid">
                      {previewUrls.map((url, index) => (
                        <div
                          className="admin-image-preview"
                          key={`${url}-${index}`}
                        >
                          <img
                            src={url}
                            alt={`Selected scooter ${index + 1}`}
                          />

                          <button
                            type="button"
                            className="remove-image-button"
                            onClick={() =>
                              removeSelectedImage(index)
                            }
                            aria-label={`Remove image ${index + 1}`}
                          >
                            ×
                          </button>

                          <span>Photo {index + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="gallery-count">
                  {imageFiles.length} / 6 new photos selected
                </p>
              </div>

              <label>
                Description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  required
                  rows="4"
                />
              </label>

              <label className="active-check">
                <input
                  type="checkbox"
                  name="active"
                  checked={Boolean(form.active)}
                  onChange={updateField}
                />

                Active and visible to customers
              </label>

              <div className="form-actions">
                <button
                  type="submit"
                  className="admin-button"
                  disabled={loading}
                >
                  {loading
                    ? "Saving and uploading..."
                    : editingId
                    ? "Update Scooter"
                    : "Save Scooter"}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  disabled={loading}
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* INVENTORY TABLE */}
          <div className="inventory-table">
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Range</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {scooters.map((scooter) => (
                  <tr key={scooter.id}>
                    <td>
                      <strong>{scooter.name}</strong>
                      <small>{scooter.model}</small>
                    </td>

                    <td>{scooter.category}</td>

                    <td>
                      ₹
                      {Number(scooter.price).toLocaleString("en-IN")}
                    </td>

                    <td>{scooter.rangeKm} km</td>

                    <td>
                      <button
                        type="button"
                        className="edit-button"
                        onClick={() => openEditForm(scooter)}
                        disabled={loading}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => deleteScooter(scooter.id)}
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {scooters.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No active scooters found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <section
          className="inventory-section"
          id="customer-reviews"
        >
          <div className="inventory-heading">
            <div>
              <p className="admin-label">CUSTOMER FEEDBACK</p>
              <h2>Customer Reviews</h2>
              <p>
                Review customer feedback before publishing it on the website.
              </p>
            </div>

            <button
              type="button"
              className="admin-button"
              onClick={async () => {
                setReviewLoading(true);
                setReviewMessage("");

                try {
                  await loadReviews();
                } catch (error) {
                  setReviewMessage(error.message);
                } finally {
                  setReviewLoading(false);
                }
              }}
              disabled={reviewLoading}
            >
              {reviewLoading ? "Refreshing..." : "Refresh Reviews"}
            </button>
          </div>

          {reviewMessage && (
            <p className="dashboard-message" role="status">
              {reviewMessage}
            </p>
          )}

          <div className="admin-stats">
            <div className="stat-card">
              <span>Total Reviews</span>
              <strong>{reviews.length}</strong>
            </div>

            <div className="stat-card">
              <span>Pending Reviews</span>
              <strong>
                {reviews.filter(
                  (review) => review.status === "PENDING"
                ).length}
              </strong>
            </div>

            <div className="stat-card">
              <span>Approved Reviews</span>
              <strong>
                {reviews.filter(
                  (review) => review.status === "APPROVED"
                ).length}
              </strong>
            </div>
          </div>

          {reviews.length === 0 ? (
            <p className="empty-reviews">
              No customer reviews have been submitted yet.
            </p>
          ) : (
            <div className="admin-review-list">
              {reviews.map((review) => (
                <div
                  className="admin-review-card"
                  key={review.id}
                >
                  <div className="admin-review-top">
                    <div>
                      <h3>{review.customerName}</h3>

                      <div className="admin-review-stars">
                        {"★".repeat(
                          Math.max(0, Math.min(5, Number(review.rating) || 0))
                        )}
                        {"☆".repeat(
                          5 - Math.max(0, Math.min(5, Number(review.rating) || 0))
                        )}
                      </div>
                    </div>

                    <span
                      className={`review-status ${review.status?.toLowerCase()}`}
                    >
                      {review.status}
                    </span>
                  </div>

                  <p className="admin-review-comment">
                    {review.comment}
                  </p>

                  <small>
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleString()
                      : ""}
                  </small>

                  <div className="admin-review-actions">
                    {review.status !== "APPROVED" && (
                      <button
                        type="button"
                        className="approve-review-button"
                        onClick={() =>
                          updateReviewStatus(review.id, "approve")
                        }
                        disabled={reviewActionId === review.id}
                      >
                        {reviewActionId === review.id
                          ? "Please wait..."
                          : "Accept"}
                      </button>
                    )}

                    {review.status !== "REJECTED" && (
                      <button
                        type="button"
                        className="reject-review-button"
                        onClick={() =>
                          updateReviewStatus(review.id, "reject")
                        }
                        disabled={reviewActionId === review.id}
                      >
                        Reject
                      </button>
                    )}

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deleteReview(review.id)}
                      disabled={reviewActionId === review.id}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Admin;
