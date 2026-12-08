const prisma = require("../../config/prisma");

const sukses = (res, data, code = 200) =>
  res.status(code).json({ success: true, data });
const gagal = (res, msg, code = 400) =>
  res.status(code).json({ success: false, message: msg });

// GET /api/schedules?origin=&destination=&date=YYYY-MM-DD
exports.search = async (req, res) => {
  try {
    const { origin, destination, date } = req.query;
    const where = {};
    if (origin || destination) {
      where.route = {};
      if (origin) where.route.originPortId = Number(origin);
      if (destination) where.route.destPortId = Number(destination);
    }
    if (date) {
      where.departureAt = {
        gte: new Date(`${date}T00:00:00+07:00`),
        lte: new Date(`${date}T23:59:59+07:00`),
      };
    }
    const data = await prisma.schedule.findMany({
      where,
      orderBy: { departureAt: "asc" },
      include: {
        ship: true,
        route: { include: { origin: true, destination: true } },
      },
    });
    sukses(res, data);
  } catch (e) {
    gagal(res, e.message, 500);
  }
};

// GET /api/schedules/:id
exports.detail = async (req, res) => {
  const s = await prisma.schedule.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      ship: true,
      route: { include: { origin: true, destination: true } },
    },
  });
  if (!s) return gagal(res, "Jadwal tidak ditemukan", 404);
  sukses(res, s);
};

// --- Data master (ADMIN) ---
const crud = (model, wajib) => ({
  list: async (req, res) => sukses(res, await prisma[model].findMany()),
  create: async (req, res) => {
    const kurang = wajib.filter(
      (f) => req.body[f] === undefined || req.body[f] === "",
    );
    if (kurang.length) return gagal(res, `Field wajib: ${kurang.join(", ")}`);
    try {
      sukses(res, await prisma[model].create({ data: req.body }), 201);
    } catch (e) {
      gagal(res, e.message);
    }
  },
  update: async (req, res) => {
    try {
      sukses(
        res,
        await prisma[model].update({
          where: { id: Number(req.params.id) },
          data: req.body,
        }),
      );
    } catch (e) {
      gagal(res, "Data tidak ditemukan atau tidak valid", 404);
    }
  },
  remove: async (req, res) => {
    try {
      await prisma[model].delete({ where: { id: Number(req.params.id) } });
      sukses(res, { id: Number(req.params.id) });
    } catch (e) {
      gagal(res, "Tidak bisa dihapus (masih dipakai data lain)", 409);
    }
  },
});

exports.port = crud("port", ["code", "name", "city"]);
exports.ship = crud("ship", ["name", "seatCapacity"]);
exports.route = crud("route", [
  "originPortId",
  "destPortId",
  "durationMinutes",
  "basePrice",
]);
exports.schedule = crud("schedule", [
  "shipId",
  "routeId",
  "departureAt",
  "arrivalAt",
  "availableSeats",
]);

// PATCH /api/admin/schedules/:id/status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!["ON_TIME", "DELAYED", "CANCELLED", "DEPARTED"].includes(status))
    return gagal(res, "Status tidak valid");
  try {
    sukses(
      res,
      await prisma.schedule.update({
        where: { id: Number(req.params.id) },
        data: { status },
      }),
    );
  } catch (e) {
    gagal(res, "Jadwal tidak ditemukan", 404);
  }
};
