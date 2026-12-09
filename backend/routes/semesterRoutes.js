const express = require("express");

const {
  createSemester,
  getAllSemesters,
  getSemesterById,
  updateSemester,
  deleteSemester,
} = require("../controllers/semesterController");

const router = express.Router();

router.post("/", createSemester);
router.get("/", getAllSemesters);
router.get("/:id", getSemesterById);
router.put("/:id", updateSemester);
router.delete("/:id", deleteSemester);

module.exports = router;
