import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from '../components/Avatar';

const FollowingList = () => {
  const [users, setUsers] = useState(null);
  const { user: currentUser } = useAuthContext();

  useEffect(() => {
    fetch('/api/user/getFollowingUsers/' + currentUser._id)
      .then((r) => r.json())
      .then((json) => setUsers(json.following ?? []));
  }, [currentUser._id]);

  return (
    <div className="card">
      <div className="section-title">Following · {users?.length ?? 0}</div>
      {users?.length === 0 && <p className="muted small">You're not following anyone yet. Find people on the People page.</p>}
      <div className="person-list">
        {(users ?? []).map((u) => (
          <div className="person" key={u._id}>
            <Avatar name={u.username} />
            <Link className="name" to={`/profile/${u._id}`}>{u.username}</Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FollowingList;
