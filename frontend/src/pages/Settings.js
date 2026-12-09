import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useAuthContext } from '../hooks/useAuthContext';
import { useLogout } from '../hooks/useLogout';
import { useThemeMode } from '../context/ThemeModeContext';

function Settings() {
  const { user: currentUser } = useAuthContext();
  const { logout } = useLogout();
  const { mode, setMode } = useThemeMode();
  const [dmPreference, setDmPreference] = useState('everyone');
  const [saved, setSaved] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState('');

  // Start from the saved preference, not a blank one.
  useEffect(() => {
    fetch('/api/user/getUserById/' + currentUser._id)
      .then((r) => r.json())
      .then((json) => json.user?.dmPreference && setDmPreference(json.user.dmPreference));
  }, [currentUser._id]);

  const changeDmPreference = (value) => {
    setDmPreference(value);
    axios.patch('/api/user/updateUserSettings/' + currentUser._id, { dmPreference: value })
      .then(() => setSaved('Saved.'))
      .catch(() => setSaved('Could not save. Try again.'));
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword !== confirmNewPassword) {
      setPasswordError('The new passwords don\'t match.');
      return;
    }
    axios.patch('/api/user/updateUserPassword', { email: currentUser.email, oldPassword, newPassword })
      .then(() => {
        setOldPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setShowChangePassword(false);
        setSaved('Password changed.');
      })
      .catch((error) => setPasswordError(error.response?.data?.error ?? 'Could not change the password.'));
  };

  const handleDeleteAccount = async () => {
    await fetch('/api/user/deleteUser/' + currentUser._id, { method: 'DELETE', headers: { Authorization: `Bearer ${currentUser.token}` } });
    setDeleteOpen(false);
    logout();
  };

  return (
    <div className="stack" style={{ maxWidth: 680 }}>
      <div className="page-header" style={{ marginBottom: 8 }}>
        <h1>Settings</h1>
        <p>Appearance, privacy and your account.</p>
      </div>

      <div className="card">
        <div className="section-title">Appearance</div>
        <div className="settings-row">
          <div>
            <h4>Dark mode</h4>
            <p className="muted small">Easier on the eyes at night. Saved on this device.</p>
          </div>
          <Switch checked={mode === 'dark'} onChange={(e) => setMode(e.target.checked ? 'dark' : 'light')} inputProps={{ 'aria-label': 'Dark mode' }} />
        </div>
      </div>

      <div className="card">
        <div className="section-title">Privacy</div>
        <div className="settings-row">
          <div>
            <h4>Who can message me</h4>
            <p className="muted small">With "No one", you're hidden from other people's inbox.</p>
          </div>
          <select value={dmPreference} onChange={(e) => changeDmPreference(e.target.value)} aria-label="Who can message me">
            <option value="everyone">Everyone</option>
            <option value="noone">No one</option>
          </select>
        </div>
        {saved && <div className="success">{saved}</div>}
      </div>

      <div className="card">
        <div className="section-title">Account</div>
        <div className="settings-row">
          <div>
            <h4>Password</h4>
            <p className="muted small">Change the password you log in with.</p>
          </div>
          <Button variant="outlined" onClick={() => setShowChangePassword(!showChangePassword)}>{showChangePassword ? 'Cancel' : 'Change'}</Button>
        </div>
        {showChangePassword && (
          <form onSubmit={handleChangePassword} style={{ padding: '8px 0 16px' }}>
            <input type="password" placeholder="Current password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
            <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            <input type="password" placeholder="Confirm new password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required />
            <Button type="submit" variant="contained">Update password</Button>
            {passwordError && <div className="error-message">{passwordError}</div>}
          </form>
        )}
        <div className="settings-row">
          <div>
            <h4>Delete account</h4>
            <p className="muted small">Removes your account for good.</p>
          </div>
          <Button color="error" variant="outlined" onClick={() => setDeleteOpen(true)}>Delete</Button>
        </div>
      </div>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete your account?</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>This can't be undone. Type DELETE to confirm.</DialogContentText>
          <input type="text" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} placeholder="DELETE" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={deleteText !== 'DELETE'} onClick={handleDeleteAccount}>Delete account</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default Settings;
