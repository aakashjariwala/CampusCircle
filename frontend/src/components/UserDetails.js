import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from './Avatar';

const UserDetails = ({ user, followed = false }) => {
  const { user: currentUser } = useAuthContext();
  const [isFollowed, setIsFollowed] = useState(followed);
  useEffect(() => setIsFollowed(followed), [followed]);

  // The same route follows and unfollows.
  const handleClick = async () => {
    const response = await fetch('/api/user/follow/' + user._id + '/' + currentUser._id, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${currentUser.token}` },
    });
    if (response.ok) setIsFollowed(!isFollowed);
  };

  return (
    <div className="card person-card">
      <Avatar name={user.username} size={44} />
      <div className="grow">
        <Link className="name" to={`/profile/${user._id}`}>{user.username}</Link>
        {user.bio && <p className="sub">{user.bio}</p>}
        {user.interests?.length > 0 && (
          <div className="chips" style={{ marginTop: 8 }}>
            {user.interests.slice(0, 3).map((i) => <span className="chip" key={i}>{i}</span>)}
          </div>
        )}
      </div>
      <Button size="small" variant={isFollowed ? 'outlined' : 'contained'} onClick={handleClick}>
        {isFollowed ? 'Following' : 'Follow'}
      </Button>
    </div>
  );
};

export default UserDetails;
