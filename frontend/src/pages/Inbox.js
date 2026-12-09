import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import Messaging from './Messaging';
import Avatar from '../components/Avatar';

// People on the left (everyone who accepts DMs), the conversation on the right.
const Inbox = () => {
  const { user } = useAuthContext();
  const location = useLocation();
  const [people, setPeople] = useState(null);
  const [selected, setSelected] = useState(location.state?.userId ?? null);

  useEffect(() => {
    const fetchPeople = async () => {
      const response = await fetch('/api/user/');
      const json = await response.json();
      if (response.ok) setPeople(json.users.filter((u) => u.dmPreference === 'everyone' && u._id !== user._id));
    };
    fetchPeople();
  }, [user._id]);

  const person = people?.find((p) => p._id === selected);

  return (
    <>
      <div className="page-header">
        <h1>Inbox</h1>
        <p>Direct messages with people who accept them.</p>
      </div>
      <div className="inbox">
        <div className="card inbox-list">
          {(people ?? []).map((p) => (
            <button key={p._id} className={`person${p._id === selected ? ' selected' : ''}`} onClick={() => setSelected(p._id)}>
              <Avatar name={p.username} />
              <div className="grow">
                <div className="name">{p.username}</div>
                {p.bio && <div className="sub ellipsis">{p.bio}</div>}
              </div>
            </button>
          ))}
          {people && people.length === 0 && <p className="muted small">Nobody is accepting messages yet.</p>}
        </div>
        {person ? (
          <Messaging key={person._id} circleId={person._id} dm title={person.username} />
        ) : (
          <div className="card empty inbox-empty">Pick someone on the left to start a conversation.</div>
        )}
      </div>
    </>
  );
};

export default Inbox;
