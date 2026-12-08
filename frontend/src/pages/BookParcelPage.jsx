import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const BookParcelPage = () => {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/hubs`)
      .then((res) => res.json())
      .then((data) => {
        if (data.hubs && data.hubs.length > 0) {
          setHubs(data.hubs);
          const operational = data.hubs.find((h) => h.isOperational);
          if (operational) setOriginHubId(operational._id);
        }
      })
      .catch(() => setError('Failed to load hubs.'));
  }, []);

  const numericWeight = parseFloat(weightKg) || 0;
  const estimatedCharge = Math.round(
    (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: numericWeight,
          serviceType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Booking failed.');
        return;
      }
      setTrackingId(data.parcel.trackingId);
      setDestinationCity('');
    } catch {
      setError('Network error while booking parcel.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Book a Parcel</h2>
      {error && <p className="error-msg">{error}</p>}
      {trackingId && (
        <p className="success-msg">
          Parcel booked! Tracking ID: <strong>{trackingId}</strong>
        </p>
      )}
      <form onSubmit={handleSubmit} className="form-box">
        <label>
          Origin Hub
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} ({hub.city}) {!hub.isOperational ? '- Non-Operational' : ''}
              </option>
            ))}
          </select>
        </label>

        <label>
          Destination City
          <input
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
          />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>

        <label>
          Service Type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>

        <p className="estimate-text">Estimated charge: ₹{estimatedCharge}</p>

        <button type="submit" disabled={loading}>
          {loading ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>
    </div>
  );
};

export default BookParcelPage;
