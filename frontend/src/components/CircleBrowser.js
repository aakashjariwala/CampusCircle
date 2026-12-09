import { useEffect, useState } from 'react';
import { useAuthContext } from '../hooks/useAuthContext';
import { useCircleContext } from '../hooks/useCircleContext';
import CircleDetails from './CircleDetails';
import CircleForm from './CircleForm';

// The home page (your circles) and Discover (circles you can join) are the same view on two lists.
const CircleBrowser = ({ endpoint, joined, title, subtitle, emptyText }) => {
  const { circles, dispatch } = useCircleContext();
  const { user } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch({ type: 'SET_CIRCLES', payload: null });
    const fetchCircles = async () => {
      const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${user.token}` } });
      const json = await response.json();
      if (response.ok) dispatch({ type: 'SET_CIRCLES', payload: json });
    };
    if (user) fetchCircles();
  }, [user, dispatch, endpoint]);

  const q = searchQuery.trim().toLowerCase();
  const shown = (circles ?? []).filter((c) => !q || c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q));

  return (
    <>
      <div className="page-header">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="layout-sidebar">
        <div>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="text" placeholder="Search circles" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {circles && shown.length === 0 ? (
            <div className="empty">{q ? `No circles match "${searchQuery}".` : emptyText}</div>
          ) : (
            <div className="circle-grid">
              {shown.map((circle) => (
                <CircleDetails key={circle._id} circle={circle} joined={joined} />
              ))}
            </div>
          )}
        </div>
        <CircleForm />
      </div>
    </>
  );
};

export default CircleBrowser;
