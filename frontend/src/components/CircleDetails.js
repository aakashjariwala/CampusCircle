import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import format from 'date-fns/format';
import { useAuthContext } from '../hooks/useAuthContext';
import { useCircleContext } from '../hooks/useCircleContext';
import { circleColor } from './circleColor';

const CircleDetails = ({ circle, joined }) => {
  const { dispatch } = useCircleContext();
  const { user } = useAuthContext();
  const [busy, setBusy] = useState(false);
  const isOwner = circle.user_id === user._id;

  // Join, leave and delete all take the circle off the current list, so the page updates right away.
  const act = async (url, method) => {
    setBusy(true);
    const response = await fetch(url, { method, headers: { Authorization: `Bearer ${user.token}` } });
    setBusy(false);
    if (response.ok) dispatch({ type: 'DELETE_CIRCLE', payload: circle });
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${circle.title}" for everyone?`)) act('/api/circles/' + circle._id, 'DELETE');
  };

  const body = (
    <>
      <div className="title-row">
        <span className="circle-icon" style={{ background: circleColor(circle.title) }}>{circle.title.slice(0, 1).toUpperCase()}</span>
        <div>
          <h3>{circle.title}</h3>
          <div className="meta">
            <span>{circle.members.length} {circle.members.length === 1 ? 'member' : 'members'}</span>
            {circle.isPrivate && <span className="badge">Private</span>}
            {isOwner && <span className="badge primary">Owner</span>}
          </div>
        </div>
      </div>
      <p className="description">{circle.description}</p>
    </>
  );

  return (
    <div className="card circle-card">
      {joined ? <Link to={`/circle/${circle._id}`}>{body}</Link> : body}
      <div className="row between">
        <span className="muted small">Since {format(new Date(circle.createdAt), 'MMM yyyy')}</span>
        <div className="actions">
          {isOwner && <Button size="small" color="error" onClick={handleDelete} disabled={busy}>Delete</Button>}
          {joined && !isOwner
            ? <Button size="small" variant="outlined" onClick={() => act('/api/circles/leave/' + circle._id, 'PATCH')} disabled={busy}>Leave</Button>
            : !joined && <Button size="small" variant="contained" onClick={() => act('/api/circles/add/' + circle._id, 'PATCH')} disabled={busy}>Join</Button>}
        </div>
      </div>
    </div>
  );
};

export default CircleDetails;
