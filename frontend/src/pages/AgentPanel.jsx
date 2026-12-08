import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="page-container">
      <h2>Agent Panel</h2>
      <p>Status updates and hub operational controls will be managed here.</p>
    </div>
  );
};

export default AgentPanel;
