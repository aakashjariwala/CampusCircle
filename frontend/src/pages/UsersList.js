import { useEffect, useState } from 'react';
import { useAuthContext } from '../hooks/useAuthContext';
import UserDetails from '../components/UserDetails';

const UsersList = () => {
  const [users, setUsers] = useState(null);
  const [following, setFollowing] = useState([]);
  const [query, setQuery] = useState('');
  const { user } = useAuthContext();

  useEffect(() => {
    const load = async () => {
      const [all, mine] = await Promise.all([
        fetch('/api/user/').then((r) => r.json()),
        fetch('/api/user/getFollowingUsers/' + user._id).then((r) => r.json()),
      ]);
      setUsers((all.users ?? []).filter((u) => u._id !== user._id));
      setFollowing((mine.following ?? []).map((u) => u._id));
    };
    load();
  }, [user._id]);

  const q = query.trim().toLowerCase();
  const shown = (users ?? []).filter((u) => !q || u.username.toLowerCase().includes(q) || (u.interests ?? []).some((i) => i.toLowerCase().includes(q)));

  return (
    <>
      <div className="page-header">
        <h1>People</h1>
        <p>Students on CampusCircle. Follow people to see their private circles.</p>
      </div>
      <div className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input type="text" placeholder="Search by name or interest" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="people-grid">
        {shown.map((u) => <UserDetails key={u._id} user={u} followed={following.includes(u._id)} />)}
      </div>
    </>
  );
};

export default UsersList;
