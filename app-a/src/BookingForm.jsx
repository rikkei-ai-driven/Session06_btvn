import {useEffect, useState} from 'react';
import {createBooking} from './api.js';

const DEFAULT_FORM = {
  roomId: '1',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({rooms = [], selectedRoomId, currentUser = 'Nam', onRoomChange, onBooked}) {
  const [form, setForm] = useState({
    ...DEFAULT_FORM,
    roomId: selectedRoomId ? String(selectedRoomId) : DEFAULT_FORM.roomId,
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (selectedRoomId) {
      setForm((prev) => ({...prev, roomId: String(selectedRoomId)}));
    } else if (rooms.length > 0 && !rooms.some((room) => String(room.id) === String(form.roomId))) {
      setForm((prev) => ({...prev, roomId: String(rooms[0].id)}));
    }
  }, [selectedRoomId, rooms]);

  const handleChange = (name) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({...prev, [name]: value}));
    if (name === 'roomId' && onRoomChange) {
      onRoomChange(Number(value));
    }
    if (status) setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);

    if (!form.title.trim()) {
      setStatus({type: 'error', text: 'Vui lòng nhập nội dung cuộc họp'});
      return;
    }
    if (form.endTime <= form.startTime) {
      setStatus({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu'});
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        roomId: Number(form.roomId),
        owner: currentUser,
        title: form.title.trim(),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      });
      setStatus({type: 'success', text: 'Đã đặt phòng thành công'});
      setForm((prev) => ({...prev, title: ''}));
      if (onBooked) await onBooked();
    } catch (error) {
      setStatus({type: 'error', text: error.message});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>Đặt phòng mới</h2>
        <p className="muted">Người đặt: <strong>{currentUser}</strong></p>
      </div>

      <div className="form-field">
        <label htmlFor="booking-room">Phòng họp</label>
        <select id="booking-room" value={form.roomId} onChange={handleChange('roomId')} disabled={rooms.length === 0}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} ({room.capacity} người)
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="booking-title">Nội dung cuộc họp</label>
        <input
          id="booking-title"
          type="text"
          placeholder="VD: Họp nhóm tuần, Demo sản phẩm..."
          value={form.title}
          onChange={handleChange('title')}
          required
        />
      </div>

      <div className="form-field">
        <label htmlFor="booking-date">Ngày</label>
        <input id="booking-date" type="date" value={form.date} onChange={handleChange('date')} required />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="booking-start">Từ</label>
          <input id="booking-start" type="time" value={form.startTime} onChange={handleChange('startTime')} required />
        </div>
        <div className="form-field">
          <label htmlFor="booking-end">Đến</label>
          <input id="booking-end" type="time" value={form.endTime} onChange={handleChange('endTime')} required />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting || rooms.length === 0}>
        {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
      </button>

      {status && (
        <p className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`} role="status">
          {status.text}
        </p>
      )}
    </form>
  );
}
