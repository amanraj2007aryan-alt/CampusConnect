import { useEffect, useState } from "react";

const EVENT_TYPES = [
  { name: "Hackathon", icon: "💻" },
  { name: "Competition", icon: "🏆" },
  { name: "Workshop", icon: "🛠️" },
  { name: "Cultural", icon: "🎭" },
  { name: "Sports", icon: "⚽" },
  { name: "Seminar", icon: "🎤" },
  { name: "Club Activity", icon: "👥" },
  { name: "Other", icon: "📌" },
];

/* =========================================================
   CAMPUS LOCATIONS
========================================================= */

const CAMPUS_LOCATIONS = {
  "Block 32": [31.2525, 75.7042],

  "Block 34": [31.25162, 75.70463],

  "Central Library": [31.2522, 75.705],

  "Food Court": [31.252, 75.7047],

  "Shanti Devi Mittal Auditorium": [
    31.2519,
    75.7051,
  ],

  "Main Gate": [
    31.259885233338053,
    75.7057881141131,
  ],

  "Unipolis": [
    31.25506976360236,
    75.70476096095662,
  ],

  "Uni Health Centre": [
    31.258179019123926,
    75.7065485174855,
  ],

  "Sh. Baldevraj Mittal Auditorium": [
    31.25844215856735,
    75.70753509241634,
  ],

  "LPU Main Gate Parking": [
    31.259885233338053,
    75.7057881141131,
  ],

  "Shri Bal": [
    31.256748032914246,
    75.70753070318587,
  ],
};

/* =========================================================
   EVENTS COMPONENT
========================================================= */

function Events({ onClose }) {
  const [tab, setTab] =
    useState("browse");

  const [events, setEvents] =
    useState([]);

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [eventName, setEventName] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [date, setDate] =
    useState("");

  const [time, setTime] =
    useState("");

  const [location, setLocation] =
    useState("Block 32");

  const [eventType, setEventType] =
    useState("Workshop");

  const [organizer, setOrganizer] =
    useState("");

  const [contact, setContact] =
    useState("");

  /* =======================================================
     LOAD EVENTS
  ======================================================= */

  useEffect(() => {
    try {
      const savedEvents =
        JSON.parse(
          localStorage.getItem(
            "campusconnect_events"
          ) || "[]"
        );

      setEvents(
        Array.isArray(savedEvents)
          ? savedEvents
          : []
      );
    } catch (error) {
      console.error(
        "Unable to load events:",
        error
      );

      setEvents([]);
    }
  }, []);

  /* =======================================================
     LISTEN FOR EVENT UPDATES
  ======================================================= */

  useEffect(() => {
    const handleEventsUpdated =
      () => {
        try {
          const savedEvents =
            JSON.parse(
              localStorage.getItem(
                "campusconnect_events"
              ) || "[]"
            );

          setEvents(
            Array.isArray(
              savedEvents
            )
              ? savedEvents
              : []
          );
        } catch {
          setEvents([]);
        }
      };

    window.addEventListener(
      "campusconnect-events-updated",
      handleEventsUpdated
    );

    window.addEventListener(
      "storage",
      handleEventsUpdated
    );

    return () => {
      window.removeEventListener(
        "campusconnect-events-updated",
        handleEventsUpdated
      );

      window.removeEventListener(
        "storage",
        handleEventsUpdated
      );
    };
  }, []);

  /* =======================================================
     GET EVENT ICON
  ======================================================= */

  const getEventIcon = (
    type
  ) => {
    const found =
      EVENT_TYPES.find(
        (item) =>
          item.name === type
      );

    return found
      ? found.icon
      : "📌";
  };

  /* =======================================================
     SUBMIT EVENT
  ======================================================= */

  const submitEvent = () => {
    if (
      !eventName.trim() ||
      !description.trim() ||
      !date ||
      !time ||
      !location ||
      !organizer.trim() ||
      !contact.trim()
    ) {
      alert(
        "Please fill in all required fields."
      );

      return;
    }

    /* =====================================================
       GET SELECTED CAMPUS COORDINATES
    ===================================================== */

    const coordinates =
      CAMPUS_LOCATIONS[
        location
      ];

    if (
      !coordinates ||
      coordinates.length !== 2
    ) {
      alert(
        "Please select a valid campus location."
      );

      return;
    }

    const [
      lat,
      lng,
    ] = coordinates;

    /* =====================================================
       CREATE EVENT
    ===================================================== */

    const newEvent = {
      id: Date.now(),

      name:
        eventName.trim(),

      description:
        description.trim(),

      date,

      time,

      location,

      coordinates: [
        lat,
        lng,
      ],

      lat,

      lng,

      type:
        eventType,

      icon:
        getEventIcon(
          eventType
        ),

      organizer:
        organizer.trim(),

      contact:
        contact.trim(),

      status:
        "Pending",

      createdAt:
        Date.now(),
    };

    /* =====================================================
       UPDATE EVENTS
    ===================================================== */

    const updatedEvents = [
      newEvent,
      ...events,
    ];

    setEvents(
      updatedEvents
    );

    try {
      localStorage.setItem(
        "campusconnect_events",
        JSON.stringify(
          updatedEvents
        )
      );
    } catch (error) {
      console.error(
        "Unable to save event:",
        error
      );

      alert(
        "Unable to save the event. Please try again."
      );

      return;
    }

    /* =====================================================
       NOTIFY OTHER COMPONENTS
    ===================================================== */

    window.dispatchEvent(
      new Event(
        "campusconnect-events-updated"
      )
    );

    /* =====================================================
       RESET FORM
    ===================================================== */

    setEventName("");
    setDescription("");
    setDate("");
    setTime("");
    setLocation(
      "Block 32"
    );
    setEventType(
      "Workshop"
    );
    setOrganizer("");
    setContact("");

    setTab(
      "browse"
    );

    alert(
      "Event submitted for verification."
    );
  };

  /* =======================================================
     APPROVED EVENTS
  ======================================================= */

  const approvedEvents =
    events.filter(
      (event) =>
        event.status ===
        "Approved"
    );

  return (
    <div className="events-overlay">

      <div className="events-panel">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="events-header">

          <div>
            <h2>
              Campus Events
            </h2>

            <p>
              Discover verified events happening around LPU.
            </p>
          </div>

          <button
            className="events-close"
            onClick={
              onClose
            }
            type="button"
          >
            ✕
          </button>

        </div>

        {/* =================================================
            TABS
        ================================================= */}

        <div className="events-tabs">

          <button
            type="button"
            className={
              tab ===
              "browse"
                ? "events-tab active"
                : "events-tab"
            }
            onClick={() =>
              setTab(
                "browse"
              )
            }
          >
            Browse Events
          </button>

          <button
            type="button"
            className={
              tab ===
              "submit"
                ? "events-tab active"
                : "events-tab"
            }
            onClick={() =>
              setTab(
                "submit"
              )
            }
          >
            Host an Event
          </button>

        </div>

        {/* =================================================
            BROWSE EVENTS
        ================================================= */}

        {tab ===
          "browse" && (

          <div className="events-list">

            {approvedEvents.length ===
            0 ? (

              <div className="events-empty">

                <div className="events-empty-icon">
                  📅
                </div>

                <h3>
                  No verified events yet
                </h3>

                <p>
                  Approved events will appear here and on the campus map.
                </p>

              </div>

            ) : (

              approvedEvents.map(
                (event) => (

                  <div
                    className="event-card"
                    key={
                      event.id
                    }
                  >

                    <div className="event-icon">
                      {event.icon ||
                        getEventIcon(
                          event.type
                        )}
                    </div>

                    <div className="event-info">

                      <h3>
                        {event.name}
                      </h3>

                      <p className="event-description">
                        {
                          event.description
                        }
                      </p>

                      <div className="event-details">

                        <span>
                          📅{" "}
                          {event.date}
                        </span>

                        <span>
                          🕐{" "}
                          {event.time}
                        </span>

                        <span>
                          📍{" "}
                          {event.location}
                        </span>

                      </div>

                      <div className="event-bottom">

                        <span className="event-category">
                          {event.type ||
                            "Other"}
                        </span>

                        <span className="event-organizer">
                          By{" "}
                          {event.organizer}
                        </span>

                      </div>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        )}

        {/* =================================================
            HOST EVENT FORM
        ================================================= */}

        {tab ===
          "submit" && (

          <div className="event-form">

            {/* =============================================
                VERIFICATION INFO
            ============================================= */}

            <div className="event-info-box">

              <strong>
                Event verification
              </strong>

              <p>
                Students and hostel residents can submit events.
                Events are reviewed before appearing publicly.
              </p>

            </div>

            {/* =============================================
                EVENT NAME
            ============================================= */}

            <div className="event-field">

              <label>
                Event name
              </label>

              <input
                type="text"
                placeholder="e.g. LPU Coding Challenge"
                value={
                  eventName
                }
                onChange={(
                  e
                ) =>
                  setEventName(
                    e.target
                      .value
                  )
                }
              />

            </div>

            {/* =============================================
                DESCRIPTION
            ============================================= */}

            <div className="event-field">

              <label>
                Event description
              </label>

              <textarea
                placeholder="Tell students about the event..."
                value={
                  description
                }
                onChange={(
                  e
                ) =>
                  setDescription(
                    e.target
                      .value
                  )
                }
              />

            </div>

            {/* =============================================
                EVENT TYPE
            ============================================= */}

            <div className="event-field">

              <label>
                Type of event
              </label>

              <select
                value={
                  eventType
                }
                onChange={(
                  e
                ) =>
                  setEventType(
                    e.target
                      .value
                  )
                }
              >

                {EVENT_TYPES.map(
                  (type) => (

                    <option
                      key={
                        type.name
                      }
                      value={
                        type.name
                      }
                    >
                      {
                        type.icon
                      }{" "}
                      {
                        type.name
                      }
                    </option>

                  )
                )}

              </select>

            </div>

            {/* =============================================
                DATE + TIME
            ============================================= */}

            <div className="event-two-column">

              <div className="event-field">

                <label>
                  Date
                </label>

                <input
                  type="date"
                  value={
                    date
                  }
                  onChange={(
                    e
                  ) =>
                    setDate(
                      e.target
                        .value
                    )
                  }
                />

              </div>

              <div className="event-field">

                <label>
                  Time
                </label>

                <input
                  type="time"
                  value={
                    time
                  }
                  onChange={(
                    e
                  ) =>
                    setTime(
                      e.target
                        .value
                    )
                  }
                />

              </div>

            </div>

            {/* =============================================
                CAMPUS LOCATION
            ============================================= */}

            <div className="event-field">

              <label>
                Campus location
              </label>

              <select
                value={
                  location
                }
                onChange={(
                  e
                ) =>
                  setLocation(
                    e.target
                      .value
                  )
                }
              >

                {Object.keys(
                  CAMPUS_LOCATIONS
                ).map(
                  (place) => (

                    <option
                      key={
                        place
                      }
                      value={
                        place
                      }
                    >
                      {
                        place
                      }
                    </option>

                  )
                )}

              </select>

            </div>

            {/* =============================================
                ORGANIZER
            ============================================= */}

            <div className="event-field">

              <label>
                Organizer
              </label>

              <input
                type="text"
                placeholder="Your name / club / hostel"
                value={
                  organizer
                }
                onChange={(
                  e
                ) =>
                  setOrganizer(
                    e.target
                      .value
                  )
                }
              />

            </div>

            {/* =============================================
                CONTACT
            ============================================= */}

            <div className="event-field">

              <label>
                Contact
              </label>

              <input
                type="text"
                placeholder="Email or phone number"
                value={
                  contact
                }
                onChange={(
                  e
                ) =>
                  setContact(
                    e.target
                      .value
                  )
                }
              />

            </div>

            {/* =============================================
                SUBMIT
            ============================================= */}

            <button
              type="button"
              className="event-submit"
              onClick={
                submitEvent
              }
            >
              Submit for Verification
            </button>

          </div>

        )}

      </div>

    </div>
  );
}

export default Events;