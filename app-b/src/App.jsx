import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';

const TABS = [
  {id: 'booking', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

const getTabFromHash = () => {
  const hash = window.location.hash;
  if (hash === '#phong-hop') return 'rooms';
  if (hash === '#lich-cua-toi') return 'my-bookings';
  return 'booking';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [prefill, setPrefill] = useState(null);

  useEffect(() => {
    const handleHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const selectTab = (tabId) => {
    const target = TABS.find((tab) => tab.id === tabId);
    setActiveTab(tabId);
    if (target && window.location.hash !== target.hash) {
      window.history.replaceState(null, '', target.hash);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setPrefill({roomId, date, key: Date.now()});
    selectTab('booking');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="brand-title">Đặt phòng họp</div>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => selectTab(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {activeTab === 'booking' && <BookingForm prefill={prefill} />}
        {activeTab === 'rooms' && <RoomsView onBookRoom={handleBookRoom} />}
        {activeTab === 'my-bookings' && <MyBookingsView />}
      </main>
    </div>
  );
}
