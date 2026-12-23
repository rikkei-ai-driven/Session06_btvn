import {useState} from 'react';
import {cancelBooking, formatDate} from './api.js';

export default function MyBookingsPage({bookings, currentUser, onCancelled, onGoToRooms}) {
  const [cancellingId, setCancellingId] = useState(null);
  const [status, setStatus] = useState(null);

  const handleCancel = async (booking) => {
    setStatus(null);
    setCancellingId(booking.id);
    try {
      await cancelBooking(booking.id, currentUser);
      setStatus({type: 'success', text: `Đã hủy lịch "${booking.title}"`});
      if (onCancelled) await onCancelled();
    } catch (error) {
      setStatus({type: 'error', text: error.message});
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="my-bookings-section" aria-label="Lịch của tôi">
      <div className="section-heading">
        <div>
          <h2>Lịch của tôi</h2>
          <p className="muted">Các lịch họp do <strong>{currentUser}</strong> đã đặt</p>
        </div>
        <span className="badge badge-primary">{bookings.length} lịch đã đặt</span>
      </div>

      {status && (
        <p className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`} role="status">
          {status.text}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-title">Bạn chưa có lịch đặt phòng nào</p>
          <p className="muted">Hãy chọn phòng họp phù hợp và đặt lịch mới.</p>
          <button type="button" className="btn btn-primary" onClick={onGoToRooms}>
            Xem phòng họp
          </button>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const isCancelling = cancellingId === booking.id;
            return (
              <article key={booking.id} className="card booking-card">
                <div className="booking-card-info">
                  <div className="booking-card-header">
                    <h3>{booking.title}</h3>
                    <span className="badge badge-neutral">
                      {booking.roomName} · {booking.roomCapacity} người
                    </span>
                  </div>
                  <div className="booking-card-meta">
                    <span>Ngày: <strong>{formatDate(booking.date)}</strong></span>
                    <span>Khung giờ: <strong>{booking.startTime} – {booking.endTime}</strong></span>
                  </div>
                </div>

                <div className="booking-card-actions">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={isCancelling}
                    onClick={() => handleCancel(booking)}
                  >
                    {isCancelling ? 'Đang hủy...' : 'Hủy lịch'}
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
