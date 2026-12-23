import {createServer} from 'node:http';
import {db} from './db.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();

    if (!date) {
      return send(response, 200, rooms);
    }

    if (!DATE_RE.test(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }

    const activeBookings = db
      .prepare(
        `SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime
         FROM bookings
         WHERE date = ? AND status != 'cancelled'
         ORDER BY start_time ASC, end_time ASC, id ASC`,
      )
      .all(date);

    const bookingsByRoom = new Map();
    for (const booking of activeBookings) {
      if (!bookingsByRoom.has(booking.roomId)) {
        bookingsByRoom.set(booking.roomId, []);
      }
      bookingsByRoom.get(booking.roomId).push({
        id: booking.id,
        startTime: booking.startTime,
        endTime: booking.endTime,
      });
    }

    const result = rooms.map((room) => ({
      ...room,
      bookings: bookingsByRoom.get(room.id) ?? [],
    }));
    return send(response, 200, result);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const conditions = [];
    const params = [];

    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      if (!DATE_RE.test(date)) {
        return send(response, 400, {error: 'Ngày không hợp lệ'});
      }
      conditions.push('b.date = ?');
      params.push(date);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(
        `SELECT
           b.id,
           b.room_id AS roomId,
           r.name AS roomName,
           b.owner,
           b.title,
           b.date,
           b.start_time AS startTime,
           b.end_time AS endTime,
           b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${whereClause}
         ORDER BY
           CASE WHEN b.status = 'cancelled' THEN 1 ELSE 0 END ASC,
           b.date ASC,
           b.start_time ASC,
           b.id ASC`,
      )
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

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const numericRoomId = Number(roomId);
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const cleanTitle = typeof title === 'string' ? title.trim() : '';

    if (
      !Number.isInteger(numericRoomId) ||
      !cleanOwner ||
      !cleanTitle ||
      !DATE_RE.test(date ?? '') ||
      !TIME_RE.test(startTime ?? '') ||
      !TIME_RE.test(endTime ?? '') ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?`,
      )
      .get(numericRoomId, date, endTime, startTime);

    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const inserted = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(inserted.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(bookingId);

    if (!booking) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }

    if (booking.owner !== 'Nam') {
      return send(response, 403, {error: 'Bạn chỉ có thể hủy lịch đặt phòng của mình'});
    }

    if (booking.status !== 'cancelled') {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    }

    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(Number(process.env.PORT) || 5191, () => {
  console.log(`API: http://localhost:${Number(process.env.PORT) || 5191}`);
});
