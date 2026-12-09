import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';

// Every event waiting for approval, across all circles.
const EventList = () => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState(null);

  useEffect(() => {
    fetch('/api/events/forAdmin', { headers: { Authorization: `Bearer ${user.token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then(setEvents);
  }, [user.token]);

  const drop = (event) => setEvents((list) => list.filter((e) => e._id !== event._id));
  const approve = async (event) => {
    const response = await fetch(`/api/events/approveEvent/${event._id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) drop(event);
  };
  const decline = async (event) => {
    const response = await fetch(`/api/events/${event._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) drop(event);
  };

  if (!events) return null;
  if (events.length === 0) return <div className="empty">No events waiting for approval.</div>;

  return (
    <div className="stack">
      {events.map((e) => (
        <div className="card person" key={e._id}>
          <div className="event-date">
            <span>{new Date(e.date).toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' })}</span>
            <strong>{new Date(e.date).getUTCDate()}</strong>
          </div>
          <div className="grow">
            <div className="name">{e.title}</div>
            <p style={{ margin: '4px 0' }}>{e.description}</p>
            <div className="sub">{[e.time, e.location].filter(Boolean).join(' · ')}</div>
          </div>
          <Button size="small" color="error" onClick={() => decline(e)}>Decline</Button>
          <Button size="small" variant="contained" onClick={() => approve(e)}>Approve</Button>
        </div>
      ))}
    </div>
  );
};

export default EventList;
