import React, { useState, useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import { useAuthContext } from "../hooks/useAuthContext";
import { hasMapboxToken } from './MapPlaceholder';

import Button from '@mui/material/Button';


const EventForm = ({ onAddEvent, circleId, onCreated }) => {
    const { user } = useAuthContext();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [emptyFields, setEmptyFields] = useState([]);

  useEffect(() => {
    if (!hasMapboxToken) return;
    mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/standard',
      center: [-86.913780, 40.428640],
      zoom: 15,
      pitch: 0,
      maxBounds: [[-86.930515, 40.420158], [-86.910465, 40.435776]],
      attributionControl: false // Disable the default attribution control
    });

    map.on('load', () => {
      map.addLayer({
        id: '3d-buildings',
        source: 'composite',
        'source-layer': 'building',
        filter: ['==', 'extrude', 'true'],
        type: 'fill-extrusion',
        minzoom: 15,
        paint: {
          'fill-extrusion-color': '#aaa',
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'min_height'],
          'fill-extrusion-opacity': 0.8
        }
      });
    });

    // Event listener for map click
    map.on('click', (e) => {
      const { lng, lat } = e.lngLat;

      // Update the input box with coordinates
      setLocation(`${lng.toFixed(6)}, ${lat.toFixed(6)}`);
    });

    // Cleanup the map when the component unmounts
    return () => map.remove();
  }, []);

  const allowedChars = /^[a-zA-Z0-9\s.,'-]+$/;

  const handleTitleChange = (e) => {
    const value = e.target.value;
    if (value === '' || allowedChars.test(value)) {
      setTitle(value);
    }
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    if (value === '' || allowedChars.test(value)) {
      setDescription(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
        setError("You must be logged in");
        return;
    }

    const eventDetails = {
        title,
        description,
        date: eventDate,
        approved: false,
        time,
        location,
        circle_id: circleId,
        participants: null,
    };


        


        // Replace '/api/events' with your actual endpoint
        const response = await fetch("/api/events/", {
            method: "POST",
            body: JSON.stringify(eventDetails),
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${user.token}`,
            },
        });

        const json = await response.json();
        if (!response.ok) {
            setError(json.error || "An error occurred");
            setEmptyFields(json.emptyFields || []);
            setSuccess(""); // Clear any previous success message
        } else {
            setTitle("");
            setDescription("");
            setEventDate("");
            setTime("");
            setLocation("");
            setError(null);
            setSuccess(isOwnerApproved(json) ? "Event added." : "Event sent to the circle owner for approval.");
            onCreated?.();
            setEmptyFields([]);
        }
    };


  const isOwnerApproved = (event) => Boolean(event?.approved);

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Plan an event</h3>

      <label htmlFor="event-title">Title</label>
      <input id="event-title" type="text" placeholder="e.g. Pickup game" onChange={handleTitleChange} value={title}
        className={emptyFields.includes("title") ? "error" : ""} />

      <label htmlFor="event-description">Details</label>
      <input id="event-description" type="text" placeholder="What to bring, who it's for" onChange={handleDescriptionChange}
        value={description} className={emptyFields.includes("description") ? "error" : ""} />

      <div className="form-grid">
        <div>
          <label htmlFor="event-date">Date</label>
          <input id="event-date" type="date" onChange={(e) => setEventDate(e.target.value)} value={eventDate} />
        </div>
        <div>
          <label htmlFor="event-time">Time</label>
          <input id="event-time" type="time" onChange={(e) => setTime(e.target.value)} value={time} />
        </div>
      </div>

      <label htmlFor="event-location">Where</label>
      <input id="event-location" type="text" placeholder={hasMapboxToken ? "Type a place or click the map" : "Type a place"}
        onChange={(e) => setLocation(e.target.value)} value={location} />

      {hasMapboxToken ? <div id="map" style={{ width: '100%', height: '300px', marginBottom: 16 }} /> : null}
      <Button type="submit" variant="contained">Add event</Button>
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
    </form>
  );
};

export default EventForm;
