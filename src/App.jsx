import { useEffect, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

import Login from "./Login";
import LostFound from "./LostFound";
import Events from "./Events";
import Admin from "./Admin";
import Chatbot from "./ChatBot";

import "./App.css";

/* =========================================================
   MAP SETTINGS
========================================================= */

const defaultCenter = [31.2485, 75.7045];

const mainBounds = [
  [31.244, 75.699],
  [31.263, 75.711],
];

/* =========================================================
   CAMPUS LOCATIONS
========================================================= */

const eventLocations = {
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
   EVENT ICONS
========================================================= */

const eventIcons = {
  Hackathon: "💻",
  Competition: "🏆",
  Workshop: "🛠️",
  Cultural: "🎭",
  Sports: "⚽",
  Seminar: "🎤",
  "Club Activity": "👥",
  Other: "📌",
};

const eventIcon = (type) =>
  L.divIcon({
    className: "event-map-marker",
    html: `<div>${eventIcons[type] || "📌"}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });

/* =========================================================
   LOST & FOUND ICON
========================================================= */

const lostFoundIcon = L.divIcon({
  className: "lost-found-map-marker",
  html: `
    <img
      src="/lost-found-icon.png"
      class="lf-main-map-icon"
      alt="Lost and Found"
    />
  `,
  iconSize: [42, 42],
  iconAnchor: [21, 21],
});

/* =========================================================
   LIVE USER LOCATION
========================================================= */

const userLocationIcon = L.divIcon({
  className: "user-location-marker",
  html: `
    <div class="user-location-dot">
      <div class="user-location-pulse"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function LiveUserLocation() {
  const map = useMap();

  const [position, setPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      return;
    }

    const watchId =
      navigator.geolocation.watchPosition(
        (location) => {
          const newPosition = [
            location.coords.latitude,
            location.coords.longitude,
          ];

          setPosition(newPosition);

          setAccuracy(
            location.coords.accuracy || 30
          );
        },
        () => {
          // Permission/error is handled when
          // the user presses My Location.
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 30000,
        }
      );

    return () => {
      navigator.geolocation.clearWatch(
        watchId
      );
    };
  }, []);

  /* =======================================================
     MY LOCATION BUTTON EVENT
  ======================================================= */

  useEffect(() => {
    const goToMyLocation = () => {
      if (position) {
        map.flyTo(
          position,
          17.6,
          {
            animate: true,
            duration: 0.8,
          }
        );

        return;
      }

      if (!navigator.geolocation) {
        alert(
          "Location is not supported on this device."
        );

        return;
      }

      navigator.geolocation.getCurrentPosition(
        (location) => {
          const newPosition = [
            location.coords.latitude,
            location.coords.longitude,
          ];

          setPosition(newPosition);

          setAccuracy(
            location.coords.accuracy || 30
          );

          map.flyTo(
            newPosition,
            17.6,
            {
              animate: true,
              duration: 0.8,
            }
          );
        },
        (error) => {
          if (error.code === 1) {
            alert(
              "Please allow location access to use My Location."
            );
          } else if (error.code === 2) {
            alert(
              "Unable to get your location."
            );
          } else {
            alert(
              "Unable to get your location right now."
            );
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 30000,
        }
      );
    };

    window.addEventListener(
      "campusconnect-locate-me",
      goToMyLocation
    );

    return () => {
      window.removeEventListener(
        "campusconnect-locate-me",
        goToMyLocation
      );
    };
  }, [map, position]);

  return (
    <>
      {/* =================================================
          ACCURACY CIRCLE
      ================================================= */}

      {position && (
        <Circle
          center={position}
          radius={Math.min(
            accuracy || 20,
            15
          )}
          pathOptions={{
            color: "#2563eb",
            fillColor: "#3b82f6",
            fillOpacity: 0.10,
            weight: 1,
          }}
        />
      )}

      {/* =================================================
          USER LOCATION MARKER
      ================================================= */}

      {position && (
        <Marker
          position={position}
          icon={userLocationIcon}
        >
          <Popup>
            <div className="map-popup user-location-popup">
              <h3>
                📍 Your Live Location
              </h3>

              <p>
                Your location is being
                updated as you move.
              </p>

              {accuracy && (
                <p>
                  <strong>
                    GPS Accuracy:
                  </strong>{" "}
                  approximately{" "}
                  {Math.round(accuracy)} m
                </p>
              )}
            </div>
          </Popup>
        </Marker>
      )}
    </>
  );
}

/* =========================================================
   CAMPUS NAVIGATION
========================================================= */

function NavigationSystem() {
  const map = useMap();

  const [destination, setDestination] =
    useState(null);

  const [navigation, setNavigation] =
    useState(null);

  /* =======================================================
     RECEIVE NAVIGATION REQUEST
  ======================================================= */

  useEffect(() => {
    const handleNavigationRequest =
      (event) => {
        const requestedDestination =
          event.detail;

        if (
          !requestedDestination?.coords
        ) {
          return;
        }

        setDestination(
          requestedDestination
        );

        setNavigation({
          status: "locating",
          distance: null,
          time: null,
        });
      };

    window.addEventListener(
      "campusconnect-navigate-to",
      handleNavigationRequest
    );

    return () => {
      window.removeEventListener(
        "campusconnect-navigate-to",
        handleNavigationRequest
      );
    };
  }, []);

  /* =======================================================
     CALCULATE ROUTE
  ======================================================= */

  useEffect(() => {
    if (!destination) {
      return;
    }

    let cancelled = false;
    let activeControl = null;

    const startRoute = (
      position
    ) => {
      if (cancelled) {
        return;
      }

      const currentPosition = [
        position.coords.latitude,
        position.coords.longitude,
      ];

      setNavigation(
        (previous) => ({
          ...previous,
          status: "routing",
        })
      );

      const control =
        L.Routing.control({
          waypoints: [
            L.latLng(
              currentPosition[0],
              currentPosition[1]
            ),

            L.latLng(
              destination.coords[0],
              destination.coords[1]
            ),
          ],

          router:
            L.Routing.osrmv1({
              serviceUrl:
                "https://router.project-osrm.org/route/v1",
            }),

          addWaypoints: false,
          draggableWaypoints: false,
          routeWhileDragging: false,

          show: false,
          fitSelectedRoutes: false,

          createMarker: () => null,

          lineOptions: {
            styles: [
              {
                color: "#2563eb",
                opacity: 0.85,
                weight: 6,
              },
            ],

            extendToWaypoints: true,
            missingRouteTolerance: 0,
          },
        }).addTo(map);

      activeControl =
        control;

      /* ===================================================
         ROUTE FOUND
      =================================================== */

      control.on(
        "routesfound",
        (event) => {
          if (
            cancelled ||
            !event.routes?.length
          ) {
            return;
          }

          const route =
            event.routes[0];

          setNavigation({
            status:
              "navigating",
            distance:
              route.summary
                .totalDistance,
            time:
              route.summary
                .totalTime,
          });

          if (route.bounds) {
            map.fitBounds(
              route.bounds,
              {
                padding: [50, 50],
                maxZoom: 17.6,
              }
            );
          }
        }
      );

      /* ===================================================
         ROUTING ERROR
      =================================================== */

      control.on(
        "routingerror",
        () => {
          if (cancelled) {
            return;
          }

          setNavigation({
            status: "error",
            distance: null,
            time: null,
          });
        }
      );
    };

    if (!navigator.geolocation) {
      setNavigation({
        status: "error",
        distance: null,
        time: null,
      });

      return;
    }

    navigator.geolocation.getCurrentPosition(
      startRoute,

      () => {
        if (!cancelled) {
          setNavigation({
            status:
              "location-error",
            distance: null,
            time: null,
          });
        }
      },

      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 30000,
      }
    );

    return () => {
      cancelled = true;

      if (activeControl) {
        map.removeControl(
          activeControl
        );
      }
    };
  }, [destination, map]);

  /* =======================================================
     STOP NAVIGATION
  ======================================================= */

  const stopNavigation = () => {
    setDestination(null);
    setNavigation(null);

    window.dispatchEvent(
      new Event(
        "campusconnect-navigation-stopped"
      )
    );
  };

  /* =======================================================
     FORMAT DISTANCE
  ======================================================= */

  const formatDistance = (
    meters
  ) => {
    if (!meters) {
      return "--";
    }

    if (meters < 1000) {
      return `${Math.round(
        meters
      )} m`;
    }

    return `${(
      meters / 1000
    ).toFixed(1)} km`;
  };

  /* =======================================================
     FORMAT TIME
  ======================================================= */

  const formatTime = (
    seconds
  ) => {
    if (!seconds) {
      return "--";
    }

    const minutes =
      Math.round(
        seconds / 60
      );

    if (minutes < 60) {
      return `${minutes} min`;
    }

    return `${Math.floor(
      minutes / 60
    )}h ${
      minutes % 60
    }m`;
  };

  if (
    !destination ||
    !navigation
  ) {
    return null;
  }

  /* =======================================================
     NAVIGATION PANEL
  ======================================================= */

  return (
    <div
      style={{
        position: "absolute",
        top: "20px",
        left: "50%",
        transform:
          "translateX(-50%)",
        zIndex: 1000,
        width:
          "min(380px, calc(100% - 30px))",
        background: "#ffffff",
        borderRadius: "16px",
        padding: "16px",
        boxShadow:
          "0 8px 30px rgba(15, 23, 42, 0.22)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <strong
          style={{
            fontSize: "16px",
          }}
        >
          🧭 Navigation
        </strong>

        <button
          type="button"
          onClick={
            stopNavigation
          }
          style={{
            border: "none",
            background:
              "#f1f5f9",
            borderRadius:
              "8px",
            padding:
              "6px 10px",
            cursor:
              "pointer",
          }}
        >
          ✕
        </button>
      </div>

      <div
        style={{
          fontSize: "14px",
          marginBottom: "12px",
        }}
      >
        📍 Your location
        <br />

        <span
          style={{
            color: "#64748b",
          }}
        >
          ↓
        </span>

        <br />

        📌{" "}
        <strong>
          {destination.name}
        </strong>
      </div>

      {navigation.status ===
        "locating" && (
        <p>
          📍 Getting your
          location...
        </p>
      )}

      {navigation.status ===
        "routing" && (
        <p>
          🛣️ Calculating
          walking route...
        </p>
      )}

      {navigation.status ===
        "navigating" && (
        <div
          style={{
            display: "flex",
            gap: "20px",
          }}
        >
          <div>
            <strong>
              {formatDistance(
                navigation.distance
              )}
            </strong>

            <div
              style={{
                fontSize:
                  "12px",
                color:
                  "#64748b",
              }}
            >
              Distance
            </div>
          </div>

          <div>
            <strong>
              {formatTime(
                navigation.time
              )}
            </strong>

            <div
              style={{
                fontSize:
                  "12px",
                color:
                  "#64748b",
              }}
            >
              Walking time
            </div>
          </div>
        </div>
      )}

      {navigation.status ===
        "location-error" && (
        <p
          style={{
            color:
              "#dc2626",
          }}
        >
          Unable to get
          your current
          location. Please
          allow location
          access.
        </p>
      )}

      {navigation.status ===
        "error" && (
        <p
          style={{
            color:
              "#dc2626",
          }}
        >
          Unable to
          calculate a route
          right now.
        </p>
      )}

      <button
        type="button"
        onClick={
          stopNavigation
        }
        style={{
          width: "100%",
          marginTop: "14px",
          padding: "10px",
          border: "none",
          borderRadius:
            "10px",
          background:
            "#ef4444",
          color:
            "#ffffff",
          fontWeight: 700,
          cursor:
            "pointer",
        }}
      >
        End Navigation
      </button>
    </div>
  );
}

/* =========================================================
   DEMO DATA
========================================================= */

const createDemoData = () => {
  const now = Date.now();

  const demoEvents = [
    {
      id: "demo-event-1",
      name:
        "LPU TechSprint Hackathon",
      description:
        "A 12-hour student hackathon focused on innovative technology solutions.",
      date: "2026-09-20",
      time: "10:00 AM",
      type: "Hackathon",
      location:
        "Block 34",
      coordinates:
        eventLocations[
          "Block 34"
        ],
      organizer:
        "LPU Coding Club",
      contact:
        "9876543210",
      status:
        "Approved",
      createdAt:
        now - 3600000,
      icon: "💻",
    },

    {
      id: "demo-event-2",
      name:
        "AI & Future Technologies Workshop",
      description:
        "Learn about AI, emerging technologies and practical applications.",
      date: "2026-09-22",
      time: "2:00 PM",
      type: "Workshop",
      location:
        "Central Library",
      coordinates:
        eventLocations[
          "Central Library"
        ],
      organizer:
        "School of Computer Science",
      contact:
        "9876501234",
      status:
        "Approved",
      createdAt:
        now - 7200000,
      icon: "🛠️",
    },

    {
      id: "demo-event-3",
      name:
        "Inter-Hostel Football Championship",
      description:
        "Campus football championship featuring teams from different hostels.",
      date: "2026-09-25",
      time: "5:00 PM",
      type: "Sports",
      location:
        "Shri Bal",
      coordinates:
        eventLocations[
          "Shri Bal"
        ],
      organizer:
        "LPU Sports Committee",
      contact:
        "9876512345",
      status:
        "Approved",
      createdAt:
        now - 10800000,
      icon: "⚽",
    },

    {
      id: "demo-event-4",
      name:
        "Freshers Cultural Night",
      description:
        "Music, dance and cultural performances by LPU students.",
      date: "2026-09-27",
      time: "6:30 PM",
      type: "Cultural",
      location:
        "Sh. Baldevraj Mittal Auditorium",
      coordinates:
        eventLocations[
          "Sh. Baldevraj Mittal Auditorium"
        ],
      organizer:
        "Student Welfare Department",
      contact:
        "9876523456",
      status:
        "Approved",
      createdAt:
        now - 14400000,
      icon: "🎭",
    },
  ];

  const demoLostFound = [
    {
      id: "demo-lost-1",
      kind: "Lost",
      name:
        "Black Backpack",
      description:
        "Black backpack containing notebooks and a laptop charger.",
      location:
        "Unipolis",
      locationDescription:
        "Last seen near the main seating area.",
      lat:
        eventLocations[
          "Unipolis"
        ][0],
      lng:
        eventLocations[
          "Unipolis"
        ][1],
      contact:
        "9876543210",
      reporterId:
        "demo-student",
      createdAt:
        now -
        2 *
          60 *
          60 *
          1000,
      date:
        new Date(
          now -
            2 *
              60 *
              60 *
              1000
        ).toLocaleDateString(),
    },

    {
      id: "demo-lost-2",
      kind: "Found",
      name:
        "Student ID Card",
      description:
        "Student ID card found near the food court.",
      location:
        "Food Court",
      locationDescription:
        "Found near the entrance of the food court.",
      lat:
        eventLocations[
          "Food Court"
        ][0],
      lng:
        eventLocations[
          "Food Court"
        ][1],
      contact:
        "9876501234",
      reporterId:
        "demo-student",
      createdAt:
        now -
        5 *
          60 *
          60 *
          1000,
      date:
        new Date(
          now -
            5 *
              60 *
              60 *
              1000
        ).toLocaleDateString(),
    },

    {
      id: "demo-lost-3",
      kind: "Lost",
      name:
        "Blue Water Bottle",
      description:
        "Metal blue water bottle with a black cap.",
      location:
        "Uni Health Centre",
      locationDescription:
        "Possibly left on one of the benches outside.",
      lat:
        eventLocations[
          "Uni Health Centre"
        ][0],
      lng:
        eventLocations[
          "Uni Health Centre"
        ][1],
      contact:
        "9876512345",
      reporterId:
        "another-demo-user",
      createdAt:
        now -
        8 *
          60 *
          60 *
          1000,
      date:
        new Date(
          now -
            8 *
              60 *
              60 *
              1000
        ).toLocaleDateString(),
    },
  ];

  localStorage.setItem(
    "campusconnect_events",
    JSON.stringify(
      demoEvents
    )
  );

  localStorage.setItem(
    "campusconnect_lost_found",
    JSON.stringify(
      demoLostFound
    )
  );

  localStorage.setItem(
    "campusconnect_reporter_id",
    "demo-student"
  );

  window.dispatchEvent(
    new Event(
      "campusconnect-lost-found-updated"
    )
  );

  window.dispatchEvent(
    new Event(
      "campusconnect-events-updated"
    )
  );

  return {
    events:
      demoEvents,
    lostFound:
      demoLostFound,
  };
};

/* =========================================================
   APP
========================================================= */

function App() {
  const [user, setUser] =
    useState(null);

  const [activePage, setActivePage] =
    useState("home");

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [navigateOpen, setNavigateOpen] =
    useState(false);

  const [
    selectedDestination,
    setSelectedDestination,
  ] = useState("");

  const [events, setEvents] =
    useState([]);

  const [
    lostFoundItems,
    setLostFoundItems,
  ] = useState([]);

  /* =======================================================
     LOAD USER
  ======================================================= */

  useEffect(() => {
    const savedUser =
      localStorage.getItem(
        "campusconnect_user"
      );

    if (savedUser) {
      try {
        setUser(
          JSON.parse(
            savedUser
          )
        );
      } catch {
        localStorage.removeItem(
          "campusconnect_user"
        );
      }
    }
  }, []);

  /* =======================================================
     LOAD EVENTS
  ======================================================= */

  const loadEvents = () => {
    const savedEvents =
      localStorage.getItem(
        "campusconnect_events"
      );

    if (!savedEvents) {
      setEvents([]);
      return;
    }

    try {
      setEvents(
        JSON.parse(
          savedEvents
        )
      );
    } catch {
      setEvents([]);
    }
  };

  /* =======================================================
     LOAD LOST & FOUND
  ======================================================= */

  const loadLostFound = () => {
    const savedItems =
      localStorage.getItem(
        "campusconnect_lost_found"
      );

    if (!savedItems) {
      setLostFoundItems([]);
      return;
    }

    try {
      const parsed =
        JSON.parse(
          savedItems
        );

      const sevenDays =
        7 *
        24 *
        60 *
        60 *
        1000;

      const now =
        Date.now();

      const activeItems =
        parsed.filter(
          (item) => {
            if (!item.createdAt) {
              return true;
            }

            return (
              now -
                Number(
                  item.createdAt
                ) <=
              sevenDays
            );
          }
        );

      localStorage.setItem(
        "campusconnect_lost_found",
        JSON.stringify(
          activeItems
        )
      );

      setLostFoundItems(
        activeItems
      );
    } catch {
      setLostFoundItems([]);
    }
  };

  /* =======================================================
     UPDATE LISTENERS
  ======================================================= */

  useEffect(() => {
    loadEvents();
    loadLostFound();

    const handleLostFoundUpdate =
      () => {
        loadLostFound();
      };

    const handleEventsUpdate =
      () => {
        loadEvents();
      };

    window.addEventListener(
      "campusconnect-lost-found-updated",
      handleLostFoundUpdate
    );

    window.addEventListener(
      "campusconnect-events-updated",
      handleEventsUpdate
    );

    window.addEventListener(
      "storage",
      loadEvents
    );

    return () => {
      window.removeEventListener(
        "campusconnect-lost-found-updated",
        handleLostFoundUpdate
      );

      window.removeEventListener(
        "campusconnect-events-updated",
        handleEventsUpdate
      );

      window.removeEventListener(
        "storage",
        loadEvents
      );
    };
  }, []);

  /* =======================================================
     LOGIN
  ======================================================= */

  const handleLogin = (
    loggedInUser
  ) => {
    setUser(
      loggedInUser
    );

    setActivePage(
      "home"
    );

    setMenuOpen(
      false
    );

    loadEvents();
    loadLostFound();
  };

  /* =======================================================
     DEMO MODE
  ======================================================= */

  const handleDemoMode = () => {
    createDemoData();

    const demoStudent = {
      name:
        "Demo Student",
      email:
        "student@demo.com",
      role:
        "student",
      demo: true,
    };

    localStorage.setItem(
      "campusconnect_user",
      JSON.stringify(
        demoStudent
      )
    );

    setUser(
      demoStudent
    );

    setActivePage(
      "home"
    );

    setMenuOpen(
      false
    );

    loadEvents();
    loadLostFound();
  };

  /* =======================================================
     RESET DEMO
  ======================================================= */

  const handleResetDemo = () => {
    createDemoData();

    setActivePage(
      "home"
    );

    setMenuOpen(
      false
    );

    loadEvents();
    loadLostFound();

    alert(
      "Demo data has been reset."
    );
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    localStorage.removeItem(
      "campusconnect_user"
    );

    setUser(null);

    setActivePage(
      "home"
    );

    setMenuOpen(
      false
    );
  };

  /* =======================================================
     PAGE NAVIGATION
  ======================================================= */

  const openPage = (
    page
  ) => {
    if (
      page ===
      "navigate"
    ) {
      setNavigateOpen(
        true
      );

      setSelectedDestination(
        ""
      );

      setMenuOpen(
        false
      );

      return;
    }

    setActivePage(
      page
    );

    setMenuOpen(
      false
    );
  };

  const goHome = () => {
    setActivePage(
      "home"
    );

    setMenuOpen(
      false
    );
  };

  /* =======================================================
     MY LOCATION
  ======================================================= */

  const handleMyLocation = () => {
    window.dispatchEvent(
      new Event(
        "campusconnect-locate-me"
      )
    );
  };

  /* =======================================================
     LOGIN SCREEN
  ======================================================= */

  if (!user) {
    return (
      <Login
        onLogin={
          handleLogin
        }
        onDemoMode={
          handleDemoMode
        }
      />
    );
  }

  /* =======================================================
     APPROVED EVENTS
  ======================================================= */

  const approvedEvents =
    events.filter(
      (event) =>
        event.status ===
        "Approved"
    );

  /* =======================================================
     MENU
  ======================================================= */

  const menuItems = [
    {
      label:
        "🧭 Navigate",
      page:
        "navigate",
    },

    {
      label:
        "📅 Events",
      page:
        "events",
    },

    {
      label:
        "🔎 Lost & Found",
      page:
        "lostfound",
    },

    ...(user.role ===
    "admin"
      ? [
          {
            label:
              "🛡️ Admin",
            page:
              "admin",
          },
        ]
      : []),
  ];

  return (
    <div className="app-container">

      {/* =================================================
          TOP BAR
      ================================================= */}

      <header className="top-bar">

        <div className="top-bar-left">

          <div className="logo">

            <span className="logo-icon">
              🎓
            </span>

            <span className="logo-text">
              CampusConnect
            </span>

            {user.demo && (
              <span className="demo-badge">
                DEMO
              </span>
            )}

          </div>

        </div>

        <div className="top-bar-right">

          <div className="user-info">

            <span className="welcome-text">
              Hi,{" "}
              {user.name ||
                user.email?.split(
                  "@"
                )[0]}
            </span>

            {user.role ===
              "admin" && (
              <span className="admin-badge">
                ADMIN
              </span>
            )}

          </div>

          {user.demo && (
            <button
              className="reset-demo-btn"
              onClick={
                handleResetDemo
              }
              type="button"
            >
              🔄 Reset Demo
            </button>
          )}

          <button
            className="top-logout-btn"
            onClick={
              handleLogout
            }
            type="button"
          >
            🚪 Logout
          </button>

        </div>

      </header>

      {/* =================================================
          HOME MAP
      ================================================= */}

      {activePage ===
        "home" && (

        <main className="main-map-wrapper">

          <MapContainer
            center={
              defaultCenter
            }
            zoom={15}
            minZoom={14.5}
            maxZoom={18.4}
            maxBounds={
              mainBounds
            }
            maxBoundsViscosity={1}
            className="main-map"
          >

            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />

            {/* =============================================
                LIVE USER LOCATION
            ============================================= */}

            <LiveUserLocation />

            {/* =============================================
                NAVIGATION SYSTEM
            ============================================= */}

            <NavigationSystem />

            {/* =============================================
                EVENT MARKERS
            ============================================= */}

            {approvedEvents.map(
              (event) => {

                const coords =
                  event.coordinates ||
                  eventLocations[
                    event.location
                  ];

                if (!coords) {
                  return null;
                }

                return (
                  <Marker
                    key={`event-${event.id}`}
                    position={
                      coords
                    }
                    icon={
                      eventIcon(
                        event.type
                      )
                    }
                  >

                    <Popup>

                      <div className="map-popup">

                        <div className="popup-event-icon">
                          {eventIcons[
                            event.type
                          ] ||
                            "📌"}
                        </div>

                        <h3>
                          {event.name}
                        </h3>

                        <p>
                          <strong>
                            Type:
                          </strong>{" "}
                          {event.type ||
                            "Other"}
                        </p>

                        <p>
                          <strong>
                            Location:
                          </strong>{" "}
                          {event.location}
                        </p>

                        <p>
                          <strong>
                            Date:
                          </strong>{" "}
                          {event.date}
                        </p>

                        <p>
                          <strong>
                            Time:
                          </strong>{" "}
                          {event.time}
                        </p>

                        {event.organizer && (
                          <p>
                            <strong>
                              Organizer:
                            </strong>{" "}
                            {
                              event.organizer
                            }
                          </p>
                        )}

                        {event.description && (
                          <p>
                            {
                              event.description
                            }
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent(
                                "campusconnect-navigate-to",
                                {
                                  detail: {
                                    name:
                                      event.location ||
                                      event.name,
                                    coords,
                                  },
                                }
                              )
                            );
                          }}
                          style={{
                            width:
                              "100%",
                            marginTop:
                              "10px",
                            padding:
                              "10px 12px",
                            border:
                              "none",
                            borderRadius:
                              "10px",
                            background:
                              "#2563eb",
                            color:
                              "#ffffff",
                            fontWeight:
                              700,
                            cursor:
                              "pointer",
                          }}
                        >
                          🧭 Navigate Here
                        </button>

                      </div>

                    </Popup>

                  </Marker>
                );
              }
            )}

            {/* =============================================
                LOST & FOUND MARKERS
            ============================================= */}

            {lostFoundItems
              .filter(
                (item) =>
                  item.lat !==
                    undefined &&
                  item.lng !==
                    undefined &&
                  item.lat !==
                    null &&
                  item.lng !==
                    null
              )
              .map(
                (item) => (

                  <Marker
                    key={`lostfound-${item.id}`}
                    position={[
                      item.lat,
                      item.lng,
                    ]}
                    icon={
                      lostFoundIcon
                    }
                  >

                    <Popup>

                      <div className="map-popup lost-found-popup">

                        <img
                          src="/lost-found-icon.png"
                          className="lf-popup-icon"
                          alt="Lost and Found"
                        />

                        <h3>
                          {item.name}
                        </h3>

                        <p>
                          <strong>
                            Status:
                          </strong>{" "}
                          {item.kind}
                        </p>

                        <p>
                          <strong>
                            Location:
                          </strong>{" "}
                          {item.location ||
                            "Campus"}
                        </p>

                        {item.description && (
                          <p>
                            {
                              item.description
                            }
                          </p>
                        )}

                        {item.locationDescription && (
                          <p>
                            <strong>
                              Details:
                            </strong>{" "}
                            {
                              item.locationDescription
                            }
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            window.dispatchEvent(
                              new CustomEvent(
                                "campusconnect-navigate-to",
                                {
                                  detail: {
                                    name:
                                      item.location ||
                                      item.name,
                                    coords: [
                                      item.lat,
                                      item.lng,
                                    ],
                                  },
                                }
                              )
                            );
                          }}
                          style={{
                            width:
                              "100%",
                            marginTop:
                              "10px",
                            padding:
                              "10px 12px",
                            border:
                              "none",
                            borderRadius:
                              "10px",
                            background:
                              "#2563eb",
                            color:
                              "#ffffff",
                            fontWeight:
                              700,
                            cursor:
                              "pointer",
                          }}
                        >
                          🧭 Navigate Here
                        </button>

                      </div>

                    </Popup>

                  </Marker>

                )
              )}

          </MapContainer>

          {/* =================================================
              MANUAL CAMPUS NAVIGATION
          ================================================= */}

          {navigateOpen && (
            <div
              style={{
                position:
                  "absolute",
                top: "20px",
                left: "50%",
                transform:
                  "translateX(-50%)",
                zIndex: 1001,
                width:
                  "min(390px, calc(100% - 30px))",
                background:
                  "#ffffff",
                borderRadius:
                  "18px",
                padding:
                  "18px",
                boxShadow:
                  "0 10px 35px rgba(15, 23, 42, 0.25)",
              }}
            >

              <div
                style={{
                  display:
                    "flex",
                  justifyContent:
                    "space-between",
                  alignItems:
                    "center",
                  marginBottom:
                    "14px",
                }}
              >

                <strong
                  style={{
                    fontSize:
                      "18px",
                  }}
                >
                  🧭 Campus Navigation
                </strong>

                <button
                  type="button"
                  onClick={() => {
                    setNavigateOpen(
                      false
                    );

                    setSelectedDestination(
                      ""
                    );
                  }}
                  style={{
                    border:
                      "none",
                    background:
                      "#f1f5f9",
                    borderRadius:
                      "8px",
                    padding:
                      "6px 10px",
                    cursor:
                      "pointer",
                  }}
                >
                  ✕
                </button>

              </div>

              <p
                style={{
                  marginTop:
                    0,
                  color:
                    "#64748b",
                  fontSize:
                    "14px",
                }}
              >
                Select a campus destination.
              </p>

              <select
                value={
                  selectedDestination
                }
                onChange={(
                  event
                ) =>
                  setSelectedDestination(
                    event.target.value
                  )
                }
                style={{
                  width:
                    "100%",
                  padding:
                    "12px",
                  border:
                    "1px solid #dbe2ea",
                  borderRadius:
                    "10px",
                  background:
                    "#ffffff",
                  fontSize:
                    "14px",
                  cursor:
                    "pointer",
                }}
              >

                <option value="">
                  Choose a destination...
                </option>

                {Object.keys(
                  eventLocations
                ).map(
                  (location) => (
                    <option
                      key={
                        location
                      }
                      value={
                        location
                      }
                    >
                      {location}
                    </option>
                  )
                )}

              </select>

              <button
                type="button"
                disabled={
                  !selectedDestination
                }
                onClick={() => {
                  const coords =
                    eventLocations[
                      selectedDestination
                    ];

                  if (!coords) {
                    return;
                  }

                  setNavigateOpen(
                    false
                  );

                  window.dispatchEvent(
                    new CustomEvent(
                      "campusconnect-navigate-to",
                      {
                        detail: {
                          name:
                            selectedDestination,
                          coords,
                        },
                      }
                    )
                  );
                }}
                style={{
                  width:
                    "100%",
                  marginTop:
                    "12px",
                  padding:
                    "12px",
                  border:
                    "none",
                  borderRadius:
                    "10px",
                  background:
                    selectedDestination
                      ? "#2563eb"
                      : "#cbd5e1",
                  color:
                    "#ffffff",
                  fontWeight:
                    700,
                  cursor:
                    selectedDestination
                      ? "pointer"
                      : "not-allowed",
                }}
              >
                🧭 Start Navigation
              </button>

            </div>
          )}

          {/* =================================================
              FLOATING CONTROLS
          ================================================= */}

          <div
            className="floating-menu-container"
            style={{
              position:
                "absolute",
              right: "20px",
              bottom: "82px",
              zIndex: 1000,
              display:
                "flex",
              flexDirection:
                "column",
              alignItems:
                "center",
              gap:
                "10px",
            }}
          >

            {/* =================================================
                MENU
            ================================================= */}

            {menuOpen && (
              <div className="floating-menu">

                {menuItems.map(
                  (item) => (

                    <button
                      key={
                        item.page
                      }
                      type="button"
                      className="floating-menu-item"
                      onClick={() =>
                        openPage(
                          item.page
                        )
                      }
                    >
                      {item.label}
                    </button>

                  )
                )}

              </div>
            )}

            {/* =================================================
                MENU BUTTON
            ================================================= */}

            <button
              type="button"
              className="floating-menu-button"
              onClick={() =>
                setMenuOpen(
                  (previous) =>
                    !previous
                )
              }
              aria-label={
                menuOpen
                  ? "Close menu"
                  : "Open menu"
              }
            >
              {menuOpen
                ? "✕"
                : "☰"}
            </button>

            {/* =================================================
                MY LOCATION BUTTON
            ================================================= */}

            <button
              type="button"
              onClick={
                handleMyLocation
              }
              title="Show my live location"
              aria-label="Show my live location"
              style={{
                width:
                  "52px",
                height:
                  "52px",
                borderRadius:
                  "50%",
                border:
                  "1px solid #e5e7eb",
                background:
                  "#ffffff",
                color:
                  "#2563eb",
                fontSize:
                  "22px",
                cursor:
                  "pointer",
                display:
                  "flex",
                alignItems:
                  "center",
                justifyContent:
                  "center",
                boxShadow:
                  "0 4px 14px rgba(15, 23, 42, 0.18)",
                transition:
                  "transform 0.2s ease, box-shadow 0.2s ease",
              }}
              onMouseEnter={(
                event
              ) => {
                event.currentTarget.style.transform =
                  "scale(1.05)";

                event.currentTarget.style.boxShadow =
                  "0 6px 18px rgba(15, 23, 42, 0.22)";
              }}
              onMouseLeave={(
                event
              ) => {
                event.currentTarget.style.transform =
                  "scale(1)";

                event.currentTarget.style.boxShadow =
                  "0 4px 14px rgba(15, 23, 42, 0.18)";
              }}
            >
              📍
            </button>

          </div>

        </main>
      )}

      {/* =================================================
          EVENTS
      ================================================= */}

      {activePage ===
        "events" && (

        <div className="page-panel">

          <Events />

          <button
            type="button"
            className="back-home-btn"
            onClick={
              goHome
            }
          >
            ← Back to Map
          </button>

        </div>
      )}

      {/* =================================================
          LOST & FOUND
      ================================================= */}

      {activePage ===
        "lostfound" && (

        <LostFound
          onClose={
            goHome
          }
        />

      )}

      {/* =================================================
          ADMIN
      ================================================= */}

      {activePage ===
        "admin" &&
        user.role ===
          "admin" && (

        <div className="page-panel">

          <Admin />

          <button
            type="button"
            className="back-home-btn"
            onClick={
              goHome
            }
          >
            ← Back to Map
          </button>

        </div>
      )}

      <Chatbot
        lostFoundItems={lostFoundItems}
        events={events}
      />

    </div>
  );
}

export default App;
