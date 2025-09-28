// routes/guideApplications.js
const express = require("express");
const router = express.Router();
const guideApplicationsController = require("../controllers/guideApplicationsController");

router.post("/", guideApplicationsController.upload.single("profilePhoto"), guideApplicationsController.createGuideApplication);
router.get("/", guideApplicationsController.listGuideApplications);
router.get("/:id", guideApplicationsController.getGuideApplication);
router.put("/:id", guideApplicationsController.upload.single("profilePhoto"), guideApplicationsController.updateGuideApplication);
router.delete("/:id", guideApplicationsController.deleteGuideApplication);

module.exports = router;
