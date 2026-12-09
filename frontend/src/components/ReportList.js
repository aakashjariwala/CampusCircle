import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import formatDistanceToNow from 'date-fns/formatDistanceToNow';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from './Avatar';

// Open reports. Resolving or removing the account takes the report off the list.
const ReportList = () => {
  const { user } = useAuthContext();
  const [reports, setReports] = useState(null);
  const [names, setNames] = useState({});

  useEffect(() => {
    const auth = { headers: { Authorization: `Bearer ${user.token}` } };
    Promise.all([fetch('/api/report', auth).then((r) => r.json()), fetch('/api/user/').then((r) => r.json())]).then(([r, u]) => {
      setReports(r.reports ?? []);
      setNames(Object.fromEntries((u.users ?? []).map((x) => [x._id, x.username])));
    });
  }, [user.token]);

  const drop = (report) => setReports((list) => list.filter((r) => r._id !== report._id));

  const resolve = async (report) => {
    const response = await fetch(`/api/report/resolve/${report._id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) drop(report);
  };

  const removeAccount = async (report) => {
    if (!window.confirm(`Delete ${names[report.user_id] ?? 'this'} account? This can't be undone.`)) return;
    const response = await fetch('/api/user/deleteUser/' + report.user_id, { method: 'DELETE', headers: { Authorization: `Bearer ${user.token}` } });
    if (response.ok) await resolve(report);
  };

  if (!reports) return null;
  if (reports.length === 0) return <div className="empty">No open reports.</div>;

  return (
    <div className="stack">
      {reports.map((report) => (
        <div className="card person" key={report._id}>
          <Avatar name={names[report.user_id] ?? '?'} />
          <div className="grow">
            <div className="name">
              {names[report.user_id] ? <Link to={`/profile/${report.user_id}`}>{names[report.user_id]}</Link> : 'Deleted account'}
            </div>
            <p style={{ margin: '4px 0' }}>{report.content}</p>
            <div className="sub">Reported {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}</div>
          </div>
          <Button size="small" color="error" onClick={() => removeAccount(report)}>Remove account</Button>
          <Button size="small" variant="contained" onClick={() => resolve(report)}>Resolve</Button>
        </div>
      ))}
    </div>
  );
};

export default ReportList;
