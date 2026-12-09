import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from '../components/Avatar';

const BlockedUsers = () => {
  const [users, setUsers] = useState(null);
  const { user: currentUser } = useAuthContext();

  useEffect(() => {
    fetch('/api/user/blockedUsers/' + currentUser._id, { headers: { Authorization: `Bearer ${currentUser.token}` } })
      .then((r) => r.json())
      .then((json) => setUsers(json.blockedUsers ?? []));
  }, [currentUser._id, currentUser.token]);

  // The block route toggles, so calling it again unblocks.
  const unblock = async (u) => {
    const response = await fetch('/api/user/block/' + currentUser._id + '/' + u._id, { method: 'PUT', headers: { Authorization: `Bearer ${currentUser.token}` } });
    if (response.ok) setUsers((list) => list.filter((x) => x._id !== u._id));
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <div className="page-header">
        <h1>Blocked people</h1>
        <p>People you've blocked. Unblock someone to see them again.</p>
      </div>
      <div className="card">
        {users?.length === 0 && <p className="muted small">You haven't blocked anyone.</p>}
        <div className="person-list">
          {(users ?? []).map((u) => (
            <div className="person" key={u._id}>
              <Avatar name={u.username} />
              <Link className="name grow" to={`/profile/${u._id}`}>{u.username}</Link>
              <Button size="small" variant="outlined" onClick={() => unblock(u)}>Unblock</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlockedUsers;
