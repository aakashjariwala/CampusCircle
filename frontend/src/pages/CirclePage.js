import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import EventForm from '../components/EventForm';
import CircleEvents from '../components/CircleEvents';
import Messaging from './Messaging';
import Avatar from '../components/Avatar';
import { circleColor } from '../components/circleColor';

const CirclePage = () => {
  const { id } = useParams();
  const { user } = useAuthContext();
  const [circle, setCircle] = useState(null);
  const [eventsVersion, setEventsVersion] = useState(0);
  const isOwner = circle && circle.user_id === user._id;

  useEffect(() => {
    const fetchCircle = async () => {
      const response = await fetch(`/api/circles/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
      if (response.ok) setCircle(await response.json());
    };
    fetchCircle();
  }, [id, user.token]);

  const handleTransferLeadership = async (member) => {
    if (!window.confirm(`Make ${member.username} the owner of this circle?`)) return;
    const response = await fetch(`/api/circles/u/${circle._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ user_id: member._id }),
    });
    if (response.ok) setCircle({ ...circle, user_id: member._id });
  };

  if (!circle) return null;

  return (
    <div className="stack">
      <div className="card profile-hero">
        <span className="circle-icon" style={{ background: circleColor(circle.title), width: 56, height: 56, fontSize: 22, borderRadius: 14 }}>
          {circle.title.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h1>{circle.title}</h1>
          <p className="muted">{circle.description}</p>
          <div className="row" style={{ marginTop: 8 }}>
            <span className="badge">{circle.members.length} members</span>
            {circle.isPrivate && <span className="badge">Private</span>}
            {isOwner && <span className="badge primary">You own this circle</span>}
          </div>
        </div>
      </div>

      <div className="layout-sidebar">
        <div className="stack">
          <Messaging circleId={id} title="Circle chat" />
          <EventForm circleId={id} onCreated={() => setEventsVersion((v) => v + 1)} />
        </div>
        <div className="stack">
          <CircleEvents circleId={id} isOwner={isOwner} refresh={eventsVersion} />
          <div className="card">
            <div className="section-title">Members</div>
            <div className="person-list">
              {circle.members.map((member) => (
                <div className="person" key={member._id}>
                  <Avatar name={member.username} />
                  <div className="grow">
                    <Link className="name" to={`/profile/${member._id}`}>{member.username}</Link>
                    {member._id === circle.user_id && <div className="sub">Owner</div>}
                  </div>
                  {isOwner && member._id !== user._id && (
                    <Button size="small" onClick={() => handleTransferLeadership(member)}>Make owner</Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CirclePage;
