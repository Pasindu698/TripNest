const router = require("express").Router();
const vehicleSubmissionController = require("../controllers/vehicleSubmissionController");
const { requireAuth, requireRole, ADMIN_ROLES } = require("../middleware/Auth");

// Vehicle owner routes
router.post("/submit", requireAuth, vehicleSubmissionController.submitVehicle);
router.get("/my-submissions", requireAuth, vehicleSubmissionController.getMyVehicleSubmissions);

// Admin routes
router.get("/", requireAuth, requireRole(...ADMIN_ROLES), vehicleSubmissionController.getVehicleSubmissions);
router.get("/:submissionId", requireAuth, requireRole(...ADMIN_ROLES), vehicleSubmissionController.getVehicleSubmission);
router.patch("/:submissionId/approve", requireAuth, requireRole(...ADMIN_ROLES), vehicleSubmissionController.approveVehicleSubmission);
router.patch("/:submissionId/reject", requireAuth, requireRole(...ADMIN_ROLES), vehicleSubmissionController.rejectVehicleSubmission);

module.exports = router;
