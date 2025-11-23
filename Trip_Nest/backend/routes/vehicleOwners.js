const router = require("express").Router();
const vehicleOwnerController = require("../controllers/vehicleOwnerController");
const { requireAuth, requireRole, ADMIN_ROLES } = require("../middleware/Auth");

// Public route - complete vehicle profile after signup
router.post("/complete-vehicle-profile", requireAuth, vehicleOwnerController.completeVehicleProfile);

// Admin routes
router.get("/pending", requireAuth, requireRole(...ADMIN_ROLES), vehicleOwnerController.getPendingVehicleOwners);
router.get("/", requireAuth, requireRole(...ADMIN_ROLES), vehicleOwnerController.getVehicleOwners);
router.patch("/:userId/:action", requireAuth, requireRole(...ADMIN_ROLES), vehicleOwnerController.updateVehicleOwnerStatus);

module.exports = router;
