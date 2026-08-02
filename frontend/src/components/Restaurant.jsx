import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteRestaurant, analyzeReviews } from "../redux/actions/restaurantAction";

const Restaurant = ({ restaurant }) => {
  const dispatch = useDispatch();
  const [showAI, setShowAI] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  const { isAuthenticated, user } = useSelector(
    (state) => state.user || {}
  );

  //DELETE
  const handleDelete = () => {
    if (!window.confirm("Delete this restaurant?")) return;

    dispatch(deleteRestaurant(restaurant._id)).catch(() => {
      alert("Unable to delete");
    });
  };

  const handleToggleSummary = async () => {
    if (showAI) {
      setShowAI(false);
      return;
    }

    const hasSummaryData =
      restaurant.reviewSentiment ||
      restaurant.reviewSummaryBullets?.length ||
      restaurant.reviewTopMentions?.length;

    if (hasSummaryData) {
      setShowAI(true);
      return;
    }

    setLoadingSummary(true);
    setSummaryError("");

    try {
      const resultAction = await dispatch(analyzeReviews(restaurant._id));

      if (analyzeReviews.fulfilled.match(resultAction)) {
        setShowAI(true);
      } else {
        setSummaryError(resultAction.payload || "Unable to load review summary");
      }
    } catch (error) {
      setSummaryError(error.message || "Unable to load review summary");
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="col-12 my-3">
    <div className="card restaurant-card p-3">

  <Link to={`/eats/stores/${restaurant._id}/menus`}>
    <img
      className="restaurant-image"
      src={restaurant.images?.[0]?.url}
      alt={restaurant.name}
    />
  </Link>

  <div className="restaurant-info">

    <h4>{restaurant.name}</h4>

    <p className="rest_address">
      {restaurant.address}
    </p>

    <div className="ratings">
      <div className="rating-outer">
        <div
          className="rating-inner"
          style={{
            width: `${(restaurant.ratings / 5) * 100}%`,
          }}
        ></div>
      </div>

      <span>
        ({restaurant.numOfReviews} Reviews)
      </span>
    </div>

    <button
      className="ai-btn"
      onClick={handleToggleSummary}
      disabled={loadingSummary}
    >
      {loadingSummary
        ? "Analyzing..."
        : showAI
        ? "➖ Hide Summary"
        : "💬 View Review Summary"}
    </button>

  </div>

    {showAI && (
      <div className="ai-insights-box">
        {summaryError ? (
          <div className="ai-status">{summaryError}</div>
        ) : (
          <>
            <div className="ai-status">
              Review Summary : 😊 <strong>{restaurant.reviewSentiment || "Available soon"}</strong>
            </div>

            <ul>
              {(restaurant.reviewSummaryBullets || []).map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>

            <div className="mentions">
              {(restaurant.reviewTopMentions || []).map((item, index) => (
                <span key={index} className="mention-tag">
                  #{item}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    )}

</div>

 {isAuthenticated && user && user.role === "admin" && (
            <button
              className="btn btn-danger btn-sm mt-2"
              onClick={handleDelete}
            >
              Delete
            </button>
          )}
    </div>
  );
};

export default Restaurant;