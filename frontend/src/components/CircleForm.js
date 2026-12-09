import { useState } from 'react';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import { useCircleContext } from '../hooks/useCircleContext';

const CircleForm = () => {
  const { user } = useAuthContext();
  const { dispatch } = useCircleContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState(null);
  const [emptyFields, setEmptyFields] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const response = await fetch('/api/circles', {
      method: 'POST',
      body: JSON.stringify({ title, description, isPrivate }),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
    });
    const json = await response.json();
    if (!response.ok) {
      setError(json.error);
      setEmptyFields(json.emptyFields ?? []);
      return;
    }
    setTitle('');
    setDescription('');
    setIsPrivate(false);
    setError(null);
    setEmptyFields([]);
    dispatch({ type: 'CREATE_CIRCLE', payload: json });
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Start a circle</h3>
      <label htmlFor="circle-title">Name</label>
      <input id="circle-title" type="text" placeholder="e.g. Sunday Run Club" value={title}
        onChange={(e) => setTitle(e.target.value)} className={emptyFields.includes('title') ? 'error' : ''} />
      <label htmlFor="circle-description">What's it about?</label>
      <textarea id="circle-description" placeholder="Who it's for and what you do" value={description}
        onChange={(e) => setDescription(e.target.value)} className={emptyFields.includes('description') ? 'error' : ''} />
      <label>Who can join</label>
      <ToggleButtonGroup value={isPrivate ? 'private' : 'public'} exclusive size="small" fullWidth
        onChange={(e, v) => v !== null && setIsPrivate(v === 'private')} sx={{ mb: 2 }}>
        <ToggleButton value="public">Anyone</ToggleButton>
        <ToggleButton value="private">My followers</ToggleButton>
      </ToggleButtonGroup>
      <Button type="submit" variant="contained" fullWidth>Create circle</Button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};

export default CircleForm;
