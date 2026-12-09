import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import { useLogout } from '../hooks/useLogout';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from './Avatar';
import BrandMark from './BrandMark';

const LINKS = [
  ['/', 'My circles'],
  ['/joinablecircles', 'Discover'],
  ['/map', 'Map'],
  ['/inbox', 'Inbox'],
  ['/users', 'People'],
];

const Navbar = () => {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const { logout } = useLogout();
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const username = user?.username ?? user?.email?.split('@')[0] ?? '';

  const go = (path) => {
    setMenuAnchor(null);
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    setIsLogoutDialogOpen(false);
  };

  return (
    <header className="app-header">
      <div className="container">
        <Link to="/" className="brand">
          <BrandMark />
          CampusCircle
        </Link>

        {user ? (
          <>
            <nav className="nav-links">
              {LINKS.map(([to, label]) => (
                <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
              ))}
            </nav>
            <div className="nav-right">
              <button className="account-button" onClick={(e) => setMenuAnchor(e.currentTarget)} aria-label="Account menu">
                <Avatar name={username} size={30} />
                {username}
              </button>
              <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ paper: { sx: { mt: 1, minWidth: 200 } } }}
              >
                <MenuItem onClick={() => go('/profile')}>Profile</MenuItem>
                <MenuItem onClick={() => go('/settings')}>Settings</MenuItem>
                <MenuItem onClick={() => go('/blockedUsers')}>Blocked people</MenuItem>
                {user.isAdmin && <MenuItem onClick={() => go('/admin')}>Admin</MenuItem>}
                <Divider />
                <MenuItem onClick={() => { setMenuAnchor(null); setIsLogoutDialogOpen(true); }}>Log out</MenuItem>
              </Menu>
            </div>
          </>
        ) : (
          <div className="nav-right">
            <Button component={Link} to="/login">Log in</Button>
            <Button component={Link} to="/signup" variant="contained">Sign up</Button>
          </div>
        )}
      </div>

      <Dialog open={isLogoutDialogOpen} onClose={() => setIsLogoutDialogOpen(false)} aria-labelledby="logout-dialog-title">
        <DialogTitle id="logout-dialog-title">Log out?</DialogTitle>
        <DialogContent>
          <DialogContentText>You'll need your username and password to log back in.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsLogoutDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleLogout} variant="contained">Log out</Button>
        </DialogActions>
      </Dialog>
    </header>
  );
};

export default Navbar;
