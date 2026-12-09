import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import FollowingList from './FollowingList';
import Avatar from '../components/Avatar';

const hasSpecialCharacters = (text) => /[!@#$%^&*()_+{}[\]:;<>.?~\\|]/.test(text);
const splitInterests = (text) => text.split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean);

function Profile() {
  const { user: currentUser } = useAuthContext();
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [editBio, setEditBio] = useState('');
  const [editInterests, setEditInterests] = useState('');
  const [error, setError] = useState('');
  const username = currentUser.username ?? currentUser.email.split('@')[0];

  useEffect(() => {
    axios.get('/api/user/profile/' + currentUser._id).then(({ data }) => {
      setBio(data.bio);
      setInterests(data.interests);
      setEditBio(data.bio);
      setEditInterests(data.interests.join(', '));
    });
  }, [currentUser._id]);

  const handleSave = () => {
    if (hasSpecialCharacters(editInterests)) {
      setError('Interests can only use letters, numbers and commas.');
      return;
    }
    setError('');
    axios.patch('/api/user/profile/' + currentUser._id, { bio: editBio, interests: splitInterests(editInterests) }).then(({ data }) => {
      setBio(data.bio);
      setInterests(data.interests);
      setIsEditing(false);
    });
  };

  const cancel = () => {
    setEditBio(bio);
    setEditInterests(interests.join(', '));
    setError('');
    setIsEditing(false);
  };

  return (
    <div className="layout-sidebar">
      <div className="stack">
        <div className="card profile-hero">
          <Avatar name={username} size={72} />
          <div style={{ flex: 1 }}>
            <h1>{username}</h1>
            <p className="muted">{currentUser.email}</p>
          </div>
          {!isEditing && <Button variant="outlined" onClick={() => setIsEditing(true)}>Edit profile</Button>}
        </div>

        {isEditing ? (
          <div className="card">
            <label htmlFor="bio">Bio</label>
            <textarea id="bio" value={editBio} onChange={(e) => setEditBio(e.target.value)} />
            <label htmlFor="interests">Interests, separated by commas</label>
            <input id="interests" type="text" value={editInterests} onChange={(e) => setEditInterests(e.target.value)} />
            <div className="row">
              <Button variant="contained" onClick={handleSave}>Save</Button>
              <Button onClick={cancel}>Cancel</Button>
            </div>
            {error && <p className="error-message">{error}</p>}
          </div>
        ) : (
          <>
            <div className="card">
              <div className="section-title">About</div>
              <p>{bio}</p>
            </div>
            <div className="card">
              <div className="section-title">Interests</div>
              <div className="chips">{interests.map((i) => <span className="chip" key={i}>{i}</span>)}</div>
            </div>
          </>
        )}
      </div>
      <FollowingList />
    </div>
  );
}

export default Profile;
