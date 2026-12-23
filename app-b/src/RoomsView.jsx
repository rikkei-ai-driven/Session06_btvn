import {useEffect, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVi} from './utils/date.js';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        return data;
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không thể tải danh sách phòng họp');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [date]);

  const handleOpenPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Ignore browsers that disallow programmatic showPicker
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="date-toolbar">
        <div className="date-picker-pill">
          <label className="date-picker-label" htmlFor="rooms-date-input">
            Ngày: {formatDateVi(date)}
          </label>
          <input
            id="rooms-date-input"
            className="date-picker-native"
            type="date"
            aria-label={`Chọn ngày (${formatDateVi(date)})`}
            value={date}
            onClick={handleOpenPicker}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value);
            }}
          />
        </div>
      </div>

      {error && (
        <p className="feedback-message feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng họp...</p>
      ) : rooms.length === 0 ? (
        <p className="state-text">Hiện chưa có phòng họp nào.</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const bookings = room.bookings ?? [];
            return (
              <article key={room.id} className="card room-card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  <div className="room-slots">
                    {bookings.length > 0 ? (
                      bookings.map((slot) => (
                        <p key={slot.id} className="room-slot">
                          {slot.startTime}–{slot.endTime} đã đặt
                        </p>
                      ))
                    ) : (
                      <p className="room-slot room-slot-empty">Còn trống cả ngày</p>
                    )}
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
