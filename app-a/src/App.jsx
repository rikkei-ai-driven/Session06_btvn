import {useCallback, useEffect, useState} from 'react';
import {fetchBookings, fetchRooms} from './api.js';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const CURRENT_USER = 'Nam';

export default function App() {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [roomsData, allBookingsData, userBookingsData] = await Promise.all([
        fetchRooms(),
        fetchBookings(),
        fetchBookings({owner: CURRENT_USER}),
      ]);
      setRooms(roomsData);
      setBookings(allBookingsData);
      setMyBookings(userBookingsData);
      setError('');
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <h1>Đặt phòng họp</h1>
          </div>

          <nav className="nav-tabs" aria-label="Điều hướng chính">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'rooms' ? 'nav-tab-active' : ''}`}
              aria-current={activeTab === 'rooms' ? 'page' : undefined}
              onClick={() => setActiveTab('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'my-bookings' ? 'nav-tab-active' : ''}`}
              aria-current={activeTab === 'my-bookings' ? 'page' : undefined}
              onClick={() => setActiveTab('my-bookings')}
            >
              Lịch của tôi
              <span className="nav-count">{myBookings.length}</span>
            </button>
          </nav>

          <div className="user-pill" title="Người dùng hiện tại">
            <span className="user-avatar" aria-hidden="true">{CURRENT_USER[0]}</span>
            <span>{CURRENT_USER}</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        {error && <p className="alert alert-error">{error}</p>}

        {loading ? (
          <div className="card loading-state">Đang tải dữ liệu...</div>
        ) : activeTab === 'rooms' ? (
          <RoomsPage
            rooms={rooms}
            bookings={bookings}
            currentUser={CURRENT_USER}
            onBooked={loadData}
          />
        ) : (
          <MyBookingsPage
            bookings={myBookings}
            currentUser={CURRENT_USER}
            onCancelled={loadData}
            onGoToRooms={() => setActiveTab('rooms')}
          />
        )}
      </main>
    </div>
  );
}
