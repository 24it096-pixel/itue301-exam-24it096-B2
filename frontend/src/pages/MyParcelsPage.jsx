import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL;

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch');
        }

        const data = await res.json();
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }
      const data = await res.json();
      if (res.ok && data.parcel) {
        setParcels((prev) =>
          prev.map((p) => (p._id === data.parcel._id ? { ...p, status: data.parcel.status } : p))
        );
      }
    } catch {
      setError('Failed to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All' ? parcels : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All</option>
          <option value="booked">booked</option>
          <option value="in-transit">in-transit</option>
          <option value="out-for-delivery">out-for-delivery</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {error && <p className="error-msg">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && <p>No parcels found.</p>}

      <div className="parcel-grid">
        {filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
};

export default MyParcelsPage;
