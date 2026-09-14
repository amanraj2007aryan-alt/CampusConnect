import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./LostFound.css";

const CAMPUS_LOCATIONS = {
  "Block 32": [31.2525, 75.7042],
  "Block 34": [31.25162, 75.70463],
  "Central Library": [31.2522, 75.705],
  "Food Court": [31.252, 75.7047],
  "Shanti Devi Mittal Auditorium": [31.2519, 75.7051],
  "Main Gate": [31.2559, 75.7051],
};

const STORAGE_KEY = "campusconnect_lost_found";
const REPORTER_ID_KEY = "campusconnect_reporter_id";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

const PICKER_CENTER = [31.2505, 75.7045];

const PICKER_BOUNDS = [
  [31.244, 75.690],
  [31.263, 75.719],
];

const pickerIcon = L.divIcon({
  className: "lf-picker-marker",
  html: `
    <div class="lf-picker-pin">
      📍
    </div>
  `,
  iconSize: [48, 48],
  iconAnchor: [24, 48],
});

function getReporterId() {
  let id =
    localStorage.getItem(REPORTER_ID_KEY);

  if (!id) {
    id = `reporter-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;

    localStorage.setItem(
      REPORTER_ID_KEY,
      id
    );
  }

  return id;
}

function cleanExpiredItems(items) {
  const now = Date.now();

  return items.filter((item) => {
    const createdAt =
      item.createdAt || 0;

    return now - createdAt < SEVEN_DAYS;
  });
}

function saveItems(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items)
  );

  window.dispatchEvent(
    new CustomEvent(
      "campusconnect-lost-found-updated"
    )
  );
}

function LocationPicker({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect([
        event.latlng.lat,
        event.latlng.lng,
      ]);
    },
  });

  return null;
}

function LostFound({ onClose }) {
  const [tab, setTab] = useState("browse");

  const [kind, setKind] =
    useState("Lost");

  const [itemName, setItemName] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [location, setLocation] =
    useState("Block 32");

  const [
    locationDescription,
    setLocationDescription,
  ] = useState("");

  const [contact, setContact] =
    useState("");

  const [
    useMapLocation,
    setUseMapLocation,
  ] = useState(false);

  const [
    selectedCoordinates,
    setSelectedCoordinates,
  ] = useState(null);

  const [items, setItems] =
    useState([]);

  const [expandedId, setExpandedId] =
    useState(null);

  const [
    locationMapId,
    setLocationMapId,
  ] = useState(null);

  const reporterId =
    getReporterId();

  const loadItems = () => {
    const savedItems =
      JSON.parse(
        localStorage.getItem(
          STORAGE_KEY
        ) || "[]"
      );

    const activeItems =
      cleanExpiredItems(
        savedItems
      );

    if (
      activeItems.length !==
      savedItems.length
    ) {
      saveItems(
        activeItems
      );
    }

    setItems(
      activeItems
    );
  };

  useEffect(() => {
    loadItems();

    const handleUpdate =
      () => loadItems();

    window.addEventListener(
      "campusconnect-lost-found-updated",
      handleUpdate
    );

    return () => {
      window.removeEventListener(
        "campusconnect-lost-found-updated",
        handleUpdate
      );
    };
  }, []);

  const handlePresetLocation =
    (value) => {
      if (
        value ===
        "Choose on Map"
      ) {
        setUseMapLocation(
          true
        );

        setLocation("");

        return;
      }

      setUseMapLocation(
        false
      );

      setSelectedCoordinates(
        null
      );

      setLocation(
        value
      );
    };

  const handleMapLocation =
    (coordinates) => {
      setSelectedCoordinates(
        coordinates
      );

      setLocation(
        "Custom Map Location"
      );
    };

  const handleContactChange =
    (value) => {
      const digitsOnly =
        value
          .replace(/\D/g, "")
          .slice(0, 10);

      setContact(
        digitsOnly
      );
    };

  const submitItem = () => {
    if (
      !itemName.trim() ||
      !description.trim() ||
      !locationDescription.trim()
    ) {
      alert(
        "Please complete all required fields."
      );
      return;
    }

    if (
      !/^\d{10}$/.test(
        contact
      )
    ) {
      alert(
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    let lat;
    let lng;
    let finalLocation;

    if (useMapLocation) {
      if (
        !selectedCoordinates
      ) {
        alert(
          "Please choose a location on the map."
        );
        return;
      }

      [lat, lng] =
        selectedCoordinates;

      finalLocation =
        "Custom Map Location";
    } else {
      [lat, lng] =
        CAMPUS_LOCATIONS[
          location
        ];

      finalLocation =
        location;
    }

    const newItem = {
      id: Date.now(),
      kind,
      name:
        itemName.trim(),
      description:
        description.trim(),
      location:
        finalLocation,
      locationDescription:
        locationDescription.trim(),
      lat,
      lng,
      contact,
      reporterId,
      createdAt:
        Date.now(),
      date:
        new Date()
          .toLocaleDateString(),
    };

    const updatedItems =
      cleanExpiredItems([
        newItem,
        ...items,
      ]);

    setItems(
      updatedItems
    );

    saveItems(
      updatedItems
    );

    setItemName("");
    setDescription("");
    setLocation(
      "Block 32"
    );
    setLocationDescription(
      ""
    );
    setContact("");
    setUseMapLocation(
      false
    );
    setSelectedCoordinates(
      null
    );
    setExpandedId(
      newItem.id
    );
    setLocationMapId(
      null
    );

    setTab(
      "reported"
    );
  };

  const markAsFound =
    (itemId) => {
      const item =
        items.find(
          (currentItem) =>
            currentItem.id ===
            itemId
        );

      if (!item) return;

      if (
        item.reporterId !==
        reporterId
      ) {
        alert(
          "Only the person who reported this item can mark it as found."
        );
        return;
      }

      if (
        !window.confirm(
          "Mark this item as found and remove the report?"
        )
      ) {
        return;
      }

      const updatedItems =
        items.filter(
          (currentItem) =>
            currentItem.id !==
            itemId
        );

      setItems(
        updatedItems
      );

      setExpandedId(
        null
      );

      setLocationMapId(
        null
      );

      saveItems(
        updatedItems
      );
    };

  const getDaysRemaining =
    (createdAt) => {
      const remaining =
        createdAt +
        SEVEN_DAYS -
        Date.now();

      if (
        remaining <= 0
      ) {
        return "Expires soon";
      }

      const days =
        Math.ceil(
          remaining /
            (24 *
              60 *
              60 *
              1000)
        );

      return `${days} day${
        days === 1
          ? ""
          : "s"
      } left`;
    };

  const toggleLocationMap =
    (itemId) => {
      setLocationMapId(
        (currentId) =>
          currentId ===
          itemId
            ? null
            : itemId
      );
    };

  const renderItem =
    (
      item,
      showOwnerActions = false
    ) => {
      const expanded =
        expandedId ===
        item.id;

      const showingLocationMap =
        locationMapId ===
        item.id;

      return (
        <div
          className={`lf-item ${
            expanded
              ? "lf-item-expanded"
              : ""
          }`}
          key={item.id}
        >

          <button
            className="lf-item-main"
            onClick={() =>
              setExpandedId(
                expanded
                  ? null
                  : item.id
              )
            }
          >

            <img
              className="lf-list-icon"
              src="/lost-found-icon.png"
              alt=""
            />

            <div className="lf-info">

              <div className="lf-title-row">

                <h3>
                  {item.name}
                </h3>

                <span className="lf-arrow">
                  {expanded
                    ? "⌃"
                    : "⌄"}
                </span>

              </div>

              <p>
                📍{" "}
                {item.location}
              </p>

              <p className="lf-location-description">
                {
                  item.locationDescription
                }
              </p>

              <div className="lf-meta">

                <span
                  className={
                    item.kind ===
                    "Lost"
                      ? "lf-tag lost"
                      : "lf-tag found"
                  }
                >
                  {item.kind}
                </span>

                <span>
                  {
                    getDaysRemaining(
                      item.createdAt
                    )
                  }
                </span>

              </div>

            </div>

          </button>

          {expanded && (
            <div className="lf-expanded-content">

              <div className="lf-detail">

                <span>
                  Item Description
                </span>

                <p>
                  {
                    item.description
                  }
                </p>

              </div>

              <div className="lf-detail">

                <span>
                  Location
                </span>

                <p>
                  📍{" "}
                  {item.location}
                </p>

                <p>
                  {
                    item.locationDescription
                  }
                </p>

              </div>

              <button
                className="lf-view-location-button"
                onClick={() =>
                  toggleLocationMap(
                    item.id
                  )
                }
              >
                {showingLocationMap
                  ? "✕ Hide Location Map"
                  : "📍 View Location on Map"}
              </button>

              {showingLocationMap && (
                <div className="lf-browse-map">

                  <MapContainer
                    center={[
                      item.lat,
                      item.lng,
                    ]}
                    zoom={17}
                    minZoom={15.5}
                    maxZoom={17.5}
                    maxBounds={
                      PICKER_BOUNDS
                    }
                    maxBoundsViscosity={
                      1
                    }
                    className="lf-browse-map-container"
                  >

                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker
                      position={[
                        item.lat,
                        item.lng,
                      ]}
                      icon={
                        pickerIcon
                      }
                    />

                  </MapContainer>

                </div>
              )}

              <div className="lf-detail">

                <span>
                  Contact
                </span>

                <p>
                  {
                    item.contact
                  }
                </p>

              </div>

              <div className="lf-detail">

                <span>
                  Reported
                </span>

                <p>
                  {item.date}
                </p>

              </div>

              {showOwnerActions && (
                <button
                  className="lf-found-button"
                  onClick={() =>
                    markAsFound(
                      item.id
                    )
                  }
                >
                  ✓ Mark Item as Found
                </button>
              )}

            </div>
          )}

        </div>
      );
    };

  const myReports =
    items.filter(
      (item) =>
        item.reporterId ===
        reporterId
    );

  return (
    <div className="lf-overlay">

      <div className="lf-panel">

        <div className="lf-header">

          <div>

            <h2>
              Lost & Found
            </h2>

            <p>
              Report or find belongings
              around campus.
            </p>

          </div>

          <button
            className="lf-close"
            onClick={onClose}
          >
            ✕
          </button>

        </div>

        <div className="lf-tabs">

          <button
            className={
              tab === "browse"
                ? "lf-tab active"
                : "lf-tab"
            }
            onClick={() => {
              loadItems();
              setExpandedId(
                null
              );
              setLocationMapId(
                null
              );
              setTab(
                "browse"
              );
            }}
          >
            Browse
          </button>

          <button
            className={
              tab === "reported"
                ? "lf-tab active"
                : "lf-tab"
            }
            onClick={() => {
              loadItems();
              setExpandedId(
                null
              );
              setLocationMapId(
                null
              );
              setTab(
                "reported"
              );
            }}
          >
            Reported
          </button>

          <button
            className={
              tab === "report"
                ? "lf-tab active"
                : "lf-tab"
            }
            onClick={() => {
              setExpandedId(
                null
              );
              setLocationMapId(
                null
              );
              setTab(
                "report"
              );
            }}
          >
            Report Item
          </button>

        </div>

        {tab === "browse" && (
          <div className="lf-list">

            {items.length ===
            0 ? (
              <div className="lf-empty">

                <img
                  src="/lost-found-icon.png"
                  alt=""
                  className="lf-empty-icon"
                />

                <h3>
                  No active reports
                </h3>

                <p>
                  Lost & Found reports
                  automatically disappear
                  after 7 days.
                </p>

              </div>
            ) : (
              items.map(
                (item) =>
                  renderItem(
                    item,
                    false
                  )
              )
            )}

          </div>
        )}

        {tab === "reported" && (
          <div className="lf-list">

            <div className="lf-my-reports-info">

              <strong>
                Your Reports
              </strong>

              <span>
                Only you can mark your
                reported items as found.
              </span>

            </div>

            {myReports.length ===
            0 ? (
              <div className="lf-empty">

                <img
                  src="/lost-found-icon.png"
                  alt=""
                  className="lf-empty-icon"
                />

                <h3>
                  No reports from you
                </h3>

                <p>
                  Items that you report
                  will appear here.
                </p>

              </div>
            ) : (
              myReports.map(
                (item) =>
                  renderItem(
                    item,
                    true
                  )
              )
            )}

          </div>
        )}

        {tab === "report" && (
          <div className="lf-form">

            <div className="lf-info-box">

              <strong>
                Reports stay active for 7 days
              </strong>

              <p>
                Once your item is found,
                open the Reported tab and
                mark it as found.
              </p>

            </div>

            <div className="lf-field">

              <label>
                This item is
              </label>

              <div className="lf-choice-row">

                <button
                  className={
                    kind === "Lost"
                      ? "lf-choice selected lost-choice"
                      : "lf-choice"
                  }
                  onClick={() =>
                    setKind(
                      "Lost"
                    )
                  }
                >
                  Lost
                </button>

                <button
                  className={
                    kind === "Found"
                      ? "lf-choice selected found-choice"
                      : "lf-choice"
                  }
                  onClick={() =>
                    setKind(
                      "Found"
                    )
                  }
                >
                  Found
                </button>

              </div>

            </div>

            <div className="lf-field">

              <label>
                Item name
              </label>

              <input
                type="text"
                placeholder="e.g. Black wallet"
                value={
                  itemName
                }
                onChange={(e) =>
                  setItemName(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="lf-field">

              <label>
                Item description
              </label>

              <textarea
                placeholder="Describe the item, color, identifying marks, etc."
                value={
                  description
                }
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="lf-field">

              <label>
                Where did it happen?
              </label>

              <select
                value={
                  useMapLocation
                    ? "Choose on Map"
                    : location
                }
                onChange={(e) =>
                  handlePresetLocation(
                    e.target.value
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

                <option value="Choose on Map">
                  📍 Choose on Map
                </option>

              </select>

            </div>

            {useMapLocation && (
              <div className="lf-map-picker-section">

                <div className="lf-map-picker-header">

                  <div>

                    <strong>
                      Choose exact location
                    </strong>

                    <p>
                      Tap anywhere on the map
                      to place a pin.
                    </p>

                  </div>

                  {selectedCoordinates && (
                    <span className="lf-location-selected">
                      ✓ Selected
                    </span>
                  )}

                </div>

                <div className="lf-picker-map">

                  <MapContainer
                    center={
                      selectedCoordinates ||
                      PICKER_CENTER
                    }
                    zoom={16}
                    zoomSnap={0.5}
                    minZoom={15.5}
                    maxZoom={18.0}
                    maxBounds={
                      PICKER_BOUNDS
                    }
                    maxBoundsViscosity={
                      1
                    }
                    className="lf-picker-map-container"
                  >

                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <LocationPicker
                      onSelect={
                        handleMapLocation
                      }
                    />

                    {selectedCoordinates && (
                      <Marker
                        position={
                          selectedCoordinates
                        }
                        icon={
                          pickerIcon
                        }
                      />
                    )}

                  </MapContainer>

                </div>

                {selectedCoordinates && (
                  <div className="lf-coordinates">

                    📍{" "}
                    {selectedCoordinates[0].toFixed(
                      6
                    )}

                    {" , "}

                    {selectedCoordinates[1].toFixed(
                      6
                    )}

                  </div>
                )}

              </div>
            )}

            <div className="lf-field">

              <label>
                Location description
              </label>

              <textarea
                placeholder="e.g. Outside Block 34, beside the main staircase"
                value={
                  locationDescription
                }
                onChange={(e) =>
                  setLocationDescription(
                    e.target.value
                  )
                }
              />

            </div>

            <div className="lf-field">

              <label>
                Contact number
              </label>

              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={contact}
                onChange={(e) =>
                  handleContactChange(
                    e.target.value
                  )
                }
              />

              <div className="lf-contact-counter">
                {contact.length}/10 digits
              </div>

            </div>

            <button
              className="lf-submit"
              onClick={
                submitItem
              }
            >
              Submit Report
            </button>

          </div>
        )}

      </div>
    </div>
  );
}

export default LostFound;