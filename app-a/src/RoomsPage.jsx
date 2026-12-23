import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import {formatDate} from './api.js';

export default function RoomsPage({rooms, bookings, currentUser, onBooked}) {
  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id ?? 1);

  useEffect(() => {
    if (rooms.length > 0 && !rooms.some((room) => room.id === selectedRoomId)) {
      setSelectedRoomId(rooms[0].id);
    }
  }, [rooms, selectedRoomId]);

  const bookingsByRoom = rooms.reduce((acc, room) => {
    acc[room.id] = bookings.filter((booking) => booking.roomId === room.id);
    return acc;
  }, {});

  return (
    <div className="rooms-layout">
      <section className="rooms-section" aria-label="Danh sách phòng họp">
        <div className="section-heading">
          <h2>Danh sách phòng họp</h2>
          <span className="muted">{rooms.length} phòng</span>
        </div>

        <div className="room-grid">
          {rooms.map((room) => {
            const roomBookings = bookingsByRoom[room.id] || [];
            const isSelected = room.id === selectedRoomId;

            return (
              <article
                key={room.id}
                className={`card room-card ${isSelected ? 'room-card-selected' : ''}`}
                onClick={() => setSelectedRoomId(room.id)}
              >
                <div className="room-card-top">
                  <div>
                    <h3>{room.name}</h3>
                    <span className="badge badge-neutral">Sức chứa: {room.capacity} người</span>
                  </div>
                  <button
                    type="button"
                    className={`btn ${isSelected ? 'btn-selected' : 'btn-secondary'}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedRoomId(room.id);
                    }}
                  >
                    {isSelected ? 'Đang chọn' : 'Chọn phòng'}
                  </button>
                </div>

                <div className="room-schedule">
                  <div className="room-schedule-label">Lịch đã đặt ({roomBookings.length})</div>
                  {roomBookings.length === 0 ? (
                    <p className="muted small">Chưa có lịch đặt nào</p>
                  ) : (
                    <ul className="slot-list">
                      {roomBookings.map((booking) => (
                        <li key={booking.id} className="slot-item">
                          <span className="slot-time">
                            {formatDate(booking.date)} · {booking.startTime}–{booking.endTime}
                          </span>
                          <span className="slot-meta">
                            {booking.title} ({booking.owner})
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <aside className="booking-sidebar">
        <div className="card">
          <BookingForm
            rooms={rooms}
            selectedRoomId={selectedRoomId}
            currentUser={currentUser}
            onRoomChange={setSelectedRoomId}
            onBooked={onBooked}
          />
        </div>
      </aside>
    </div>
  );
}
