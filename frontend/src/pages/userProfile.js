import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from '../components/Avatar';
import { circleColor } from '../components/circleColor';

// Someone else's profile: about, interests, the circles they're in, and message / block / report.
const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuthContext();
  const [user, setUser] = useState(null);
  const [circles, setCircles] = useState([]);
  const [blocked, setBlocked] = useState(false);
  const [isReportingOpen, setIsReportingOpen] = useState(false);
  const [reportMessage, setReportMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const load = async () => {
      const auth = { headers: { Authorization: `Bearer ${me.token}` } };
      const [profile, allCircles, myBlocks] = await Promise.all([
        fetch('/api/user/getUserById/' + userId).then((r) => r.json()),
        fetch('/api/circles', auth).then((r) => (r.ok ? r.json() : [])),
        fetch('/api/user/blockedUsers/' + me._id, auth).then((r) => (r.ok ? r.json() : {})),
      ]);
      setUser(profile.user ?? null);
      setCircles(allCircles.filter((c) => c.members.map(String).includes(userId) && (!c.isPrivate || c.members.map(String).includes(me._id))));
      setBlocked((myBlocks.blockedUsers ?? []).some((u) => u._id === userId));
    };
    load();
  }, [userId, me._id, me.token]);

  // The same route blocks and unblocks.
  const handleBlock = async () => {
    const response = await fetch('/api/user/block/' + me._id + '/' + userId, { method: 'PUT', headers: { Authorization: `Bearer ${me.token}` } });
    if (response.ok) setBlocked(!blocked);
  };

  const handleReport = async () => {
    if (!reportMessage.trim()) return;
    const response = await fetch('/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${me.token}` },
      body: JSON.stringify({ reportMessage, user_id: userId }),
    });
    setReportMessage('');
    setIsReportingOpen(false);
    setNotice(response.ok ? 'Thanks. An admin will review your report.' : 'The report could not be sent.');
  };

  if (!user) return null;

  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <div className="card profile-hero">
        <Avatar name={user.username} size={72} />
        <div className="grow" style={{ flex: 1 }}>
          <h1>{user.username}</h1>
          <p className="muted">{user.bio}</p>
        </div>
        <div className="row">
          {user.dmPreference === 'everyone' && (
            <Button variant="contained" onClick={() => navigate('/inbox', { state: { userId } })}>Message</Button>
          )}
          <Button variant="outlined" onClick={handleBlock}>{blocked ? 'Unblock' : 'Block'}</Button>
          <Button color="error" onClick={() => setIsReportingOpen(true)}>Report</Button>
        </div>
      </div>
      {notice && <div className="success">{notice}</div>}

      <div className="card">
        <div className="section-title">Interests</div>
        <div className="chips">{(user.interests ?? []).map((i) => <span className="chip" key={i}>{i}</span>)}</div>
      </div>

      <div className="card">
        <div className="section-title">Circles</div>
        {circles.length === 0 && <p className="muted small">Not in any circles you can see.</p>}
        <div className="person-list">
          {circles.map((c) => (
            <div className="person" key={c._id}>
              <span className="circle-icon" style={{ background: circleColor(c.title), width: 32, height: 32, borderRadius: 9, fontSize: 14 }}>{c.title.slice(0, 1)}</span>
              <div className="grow">
                {c.members.map(String).includes(me._id) ? <Link className="name" to={`/circle/${c._id}`}>{c.title}</Link> : <span className="name">{c.title}</span>}
                <div className="sub">{c.members.length} members</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={isReportingOpen} onClose={() => setIsReportingOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Report {user.username}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>Tell an admin what happened. They'll see your report and this profile.</DialogContentText>
          <TextField multiline rows={4} value={reportMessage} onChange={(e) => setReportMessage(e.target.value)} label="What happened?" fullWidth />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsReportingOpen(false)}>Cancel</Button>
          <Button onClick={handleReport} variant="contained" color="error">Send report</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default UserProfile;
