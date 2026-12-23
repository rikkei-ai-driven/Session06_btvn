export async function fetchRooms() {
  const response = await fetch('/api/rooms');
  if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
  return response.json();
}

export async function fetchBookings(params = {}) {
  const query = new URLSearchParams();
  if (params.owner) query.set('owner', params.owner);
  if (params.roomId) query.set('roomId', String(params.roomId));
  if (params.date) query.set('date', params.date);
  const suffix = query.toString() ? `?${query.toString()}` : '';

  const response = await fetch(`/api/bookings${suffix}`);
  if (!response.ok) throw new Error('Không thể tải danh sách lịch đặt');
  return response.json();
}

export async function createBooking(payload) {
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Đặt phòng thất bại');
  }
  return result;
}

export async function cancelBooking(id, owner) {
  const suffix = owner ? `?owner=${encodeURIComponent(owner)}` : '';
  const response = await fetch(`/api/bookings/${id}${suffix}`, {method: 'DELETE'});
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Hủy lịch thất bại');
  }
  return result;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
