import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVi} from './utils/date.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmBooking, setConfirmBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách lịch đặt phòng');
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách lịch đặt phòng');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!confirmBooking) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setConfirmBooking(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmBooking, cancelling]);

  const handleConfirmCancel = async () => {
    if (!confirmBooking || cancelling) return;
    setCancelling(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/bookings/${confirmBooking.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Không thể hủy lịch đặt phòng');
      }
      setConfirmBooking(null);
      setNotice('Đã hủy lịch đặt phòng.');
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Không thể hủy lịch đặt phòng');
      setConfirmBooking(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && (
        <p className="feedback-message feedback-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="feedback-message feedback-success" role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải lịch của bạn...</p>
      ) : bookings.length === 0 ? (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVi(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="status-row">
                    <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setNotice('');
                        setError('');
                        setConfirmBooking(booking);
                      }}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmBooking && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!cancelling) setConfirmBooking(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-message">
              Bạn có chắc chắn muốn hủy lịch &ldquo;{confirmBooking.title}&rdquo; tại {confirmBooking.roomName} (
              {formatDateVi(confirmBooking.date)} · {confirmBooking.startTime}–{confirmBooking.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmBooking(null)}
              >
                Không
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={cancelling}
                onClick={handleConfirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
