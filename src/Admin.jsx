import { useEffect, useState } from "react";

function Admin({ onClose }) {
  const [events, setEvents] = useState([]);

  const loadEvents = () => {
    const savedEvents = JSON.parse(
      localStorage.getItem("campusconnect_events") || "[]"
    );

    setEvents(savedEvents);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const updateEventStatus = (id, status) => {
    const updatedEvents = events.map((event) =>
      event.id === id
        ? { ...event, status }
        : event
    );

    setEvents(updatedEvents);

    localStorage.setItem(
      "campusconnect_events",
      JSON.stringify(updatedEvents)
    );
  };

  const pendingEvents = events.filter(
    (event) => event.status === "Pending"
  );

  const approvedEvents = events.filter(
    (event) => event.status === "Approved"
  );

  return (
    <div className="admin-overlay">
      <div className="admin-panel">

        <div className="admin-header">
          <div>
            <h2>Event Verification</h2>
            <p>Review events submitted by students and hosts.</p>
          </div>

          <button
            className="admin-close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="admin-stats">
          <div className="admin-stat">
            <strong>{pendingEvents.length}</strong>
            <span>Pending</span>
          </div>

          <div className="admin-stat">
            <strong>{approvedEvents.length}</strong>
            <span>Approved</span>
          </div>
        </div>

        <h3 className="admin-section-title">
          Pending Events
        </h3>

        {pendingEvents.length === 0 ? (
          <div className="admin-empty">
            ✅ No events waiting for verification.
          </div>
        ) : (
          <div className="admin-event-list">

            {pendingEvents.map((event) => (
              <div
                className="admin-event-card"
                key={event.id}
              >
                <div className="admin-event-icon">
                  {event.icon}
                </div>

                <div className="admin-event-content">
                  <h3>{event.name}</h3>

                  <p>{event.description}</p>

                  <div className="admin-event-meta">
                    <span>
                      🏷️ {event.type}
                    </span>

                    <span>
                      📅 {event.date}
                    </span>

                    <span>
                      🕐 {event.time}
                    </span>

                    <span>
                      📍 {event.location}
                    </span>

                    <span>
                      👤 {event.organizer}
                    </span>
                  </div>

                  <div className="admin-actions">

                    <button
                      className="admin-approve"
                      onClick={() =>
                        updateEventStatus(
                          event.id,
                          "Approved"
                        )
                      }
                    >
                      ✓ Approve
                    </button>

                    <button
                      className="admin-reject"
                      onClick={() =>
                        updateEventStatus(
                          event.id,
                          "Rejected"
                        )
                      }
                    >
                      ✕ Reject
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <h3 className="admin-section-title">
          Recently Approved
        </h3>

        {approvedEvents.length === 0 ? (
          <div className="admin-empty">
            No approved events yet.
          </div>
        ) : (
          <div className="admin-approved-list">
            {approvedEvents.map((event) => (
              <div
                className="admin-approved-item"
                key={event.id}
              >
                <span className="admin-approved-icon">
                  {event.icon}
                </span>

                <div>
                  <strong>{event.name}</strong>
                  <p>
                    {event.location} · {event.date}
                  </p>
                </div>

                <span className="approved-badge">
                  Approved
                </span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Admin;