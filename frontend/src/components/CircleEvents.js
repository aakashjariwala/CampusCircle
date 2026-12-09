import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';

const when = (e) => {
  const d = new Date(e.date);
  return `${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}${e.time ? ` · ${e.time}` : ''}`;
};

// Upcoming events for one circle. Everyone sees approved events and can RSVP; the owner also
// sees events waiting for approval. `refresh` changes when a new event is created.
const CircleEvents = ({ circleId, isOwner, refresh }) => {
  const { user } = useAuthContext();
  const [events, setEvents] = useState(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch('/api/events/', { headers: { Authorization: `Bearer ${user.token}` } });
      if (response.ok) {
        const all = await response.json();
        setEvents(all.filter((e) => (e.circle_id ?? []).map(String).includes(circleId)).sort((a, b) => new Date(a.date) - new Date(b.date)));
      }
    };
    load();
  }, [user.token, circleId, refresh]);

  const replace = (updated) => setEvents((list) => list.map((e) => (e._id === updated._id ? updated : e)));

  const rsvp = async (event) => {
    const response = await fetch(`/api/events/add/${event._id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) replace(await response.json());
  };
  const approve = async (event) => {
    const response = await fetch(`/api/events/approveEvent/${event._id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) replace((await response.json()).event);
  };
  const reject = async (event) => {
    const response = await fetch(`/api/events/${event._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) setEvents((list) => list.filter((e) => e._id !== event._id));
  };

  if (!events) return null;
  const approved = events.filter((e) => e.approved);
  const pending = isOwner ? events.filter((e) => !e.approved) : [];

  return (
    <div className="card">
      <div className="section-title">Upcoming events</div>
      {approved.length === 0 && <p className="muted small">Nothing planned yet.</p>}
      <div className="person-list">
        {approved.map((e) => {
          const going = (e.participants ?? []).map(String).includes(user._id);
          return (
            <div className="person" key={e._id}>
              <div className="event-date">
                <span>{new Date(e.date).toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' })}</span>
                <strong>{new Date(e.date).getUTCDate()}</strong>
              </div>
              <div className="grow">
                <div className="name">{e.title}</div>
                <div className="sub">{when(e)}{e.location ? ` · ${e.location}` : ''}</div>
                <div className="sub">{e.participants?.length ?? 0} going</div>
              </div>
              <Button size="small" variant={going ? 'contained' : 'outlined'} onClick={() => rsvp(e)}>{going ? 'Going' : 'RSVP'}</Button>
            </div>
          );
        })}
      </div>
      {pending.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: 18 }}>Waiting for your approval</div>
          <div className="person-list">
            {pending.map((e) => (
              <div className="person" key={e._id}>
                <div className="grow">
                  <div className="name">{e.title}</div>
                  <div className="sub">{when(e)}{e.location ? ` · ${e.location}` : ''}</div>
                </div>
                <Button size="small" onClick={() => reject(e)} color="error">Decline</Button>
                <Button size="small" variant="contained" onClick={() => approve(e)}>Approve</Button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CircleEvents;
