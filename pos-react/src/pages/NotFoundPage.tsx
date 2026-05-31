
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page active">
      <div className="panel">
        <h2>Not found</h2>
        <Link to="/dashboard">Go Dashboard</Link>
      </div>
    </div>
  );
}

