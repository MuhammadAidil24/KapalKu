const router = require("express").Router();
const c = require("./schedule.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

// Publik
router.get("/schedules", c.search);
router.get("/schedules/:id", c.detail);
router.get("/ports", c.port.list);
router.get("/routes", c.route.list);
router.get("/armada", c.armada);

// Khusus admin
const admin = [authenticate, authorize("ADMIN")];
for (const [path, h] of [
  ["ports", c.port],
  ["ships", c.ship],
  ["routes", c.route],
  ["schedules", c.schedule],
]) {
  router.post(`/admin/${path}`, admin, h.create);
  router.put(`/admin/${path}/:id`, admin, h.update);
  router.delete(`/admin/${path}/:id`, admin, h.remove);
}

router.get("/admin/ships", admin, c.ship.list);
router.get("/admin/schedules", admin, c.adminList);
router.get("/admin/schedules/week", admin, c.adminWeek);
router.get("/admin/schedules/options", admin, c.adminOptions);
router.patch("/admin/schedules/:id/status", admin, c.updateStatus);

// Khusus petugas
router.get(
  "/petugas/schedules/today",
  authenticate,
  authorize("PETUGAS"),
  c.todayForPetugas,
);

module.exports = router;
