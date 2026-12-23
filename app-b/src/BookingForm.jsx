import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVi} from './utils/date.js';

const empty = {
  roomId: '1',
  owner: CURRENT_USER,
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(prefill?.roomId ? {roomId: String(prefill.roomId)} : {}),
    ...(prefill?.date ? {date: prefill.date} : {}),
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) {
          setIsError(true);
          setMessage('Không thể tải danh sách phòng họp');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefill?.key) return;
    setForm((current) => ({
      ...current,
      roomId: prefill.roomId ? String(prefill.roomId) : current.roomId,
      date: prefill.date || current.date,
    }));
    setMessage('');
    setIsError(false);
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((current) => ({...current, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <div className="card form-card">
        <form className="booking-form" onSubmit={submit}>
          <label className="form-field">
            <span className="form-label">Phòng</span>
            <select className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span className="form-label">Nội dung</span>
            <input
              className="form-control"
              placeholder="Nhập nội dung cuộc họp"
              {...field('title')}
            />
          </label>
          <div className="form-field">
            <label className="form-label" htmlFor="booking-date-input">
              Ngày
            </label>
            <div className="form-date-wrapper">
              <span className="form-date-display">{formatDateVi(form.date)}</span>
              <span className="form-date-icon" aria-hidden="true">📅</span>
              <input
                id="booking-date-input"
                className="date-picker-native"
                type="date"
                aria-label={`Chọn ngày (${formatDateVi(form.date)})`}
                onClick={(event) => {
                  try {
                    event.currentTarget.showPicker?.();
                  } catch {
                    // Ignore browsers that disallow programmatic showPicker
                  }
                }}
                {...field('date')}
              />
            </div>
          </div>
          <div className="form-row">
            <label className="form-field">
              <span className="form-label">Từ</span>
              <input className="form-control" type="time" {...field('startTime')} />
            </label>
            <label className="form-field">
              <span className="form-label">Đến</span>
              <input className="form-control" type="time" {...field('endTime')} />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Đang xử lý...' : 'Đặt phòng'}
            </button>
          </div>
          {message && (
            <p className={`feedback-message ${isError ? 'feedback-error' : 'feedback-success'}`} role="status">
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
