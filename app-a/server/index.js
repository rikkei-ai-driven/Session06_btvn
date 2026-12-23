import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

const BOOKING_SELECT = `
  SELECT
    b.id,
    b.room_id AS roomId,
    r.name AS roomName,
    r.capacity AS roomCapacity,
    b.owner,
    b.title,
    b.date,
    b.start_time AS startTime,
    b.end_time AS endTime
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const conditions = [];
    const params = [];
    const owner = url.searchParams.get('owner');
    const roomId = url.searchParams.get('roomId');
    const date = url.searchParams.get('date');

    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (roomId) {
      conditions.push('b.room_id = ?');
      params.push(Number(roomId));
    }
    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(`${BOOKING_SELECT} ${where} ORDER BY b.date ASC, b.start_time ASC, b.id ASC`)
      .all(...params);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const roomId = Number(payload.roomId);
    const owner = typeof payload.owner === 'string' ? payload.owner.trim() : '';
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    const date = typeof payload.date === 'string' ? payload.date.trim() : '';
    const startTime = typeof payload.startTime === 'string' ? payload.startTime.trim() : '';
    const endTime = typeof payload.endTime === 'string' ? payload.endTime.trim() : '';

    if (!Number.isInteger(roomId) || roomId <= 0 || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
      .run(roomId, owner, title, date, startTime, endTime);

    const booking = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(Number(result.lastInsertRowid));
    return send(response, 201, {ok: true, booking});
  }

  const bookingMatch = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'DELETE' && bookingMatch) {
    const id = Number(bookingMatch[1]);
    const existing = db.prepare('SELECT id, owner FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }

    const owner = url.searchParams.get('owner');
    if (owner && existing.owner !== owner) {
      return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
    }

    db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
    return send(response, 200, {ok: true, id});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
