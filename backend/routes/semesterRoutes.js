import express from "express";

import {
  createSemester,
  getAllSemesters,
  getSemesterById,
  updateSemester,
  deleteSemester,
} from "../controllers/semesterController.js";

const router = express.Router();

// Create Semester
router.post("/", createSemester);

// Get All Semesters
router.get("/", getAllSemesters);

// Get Semester By ID
router.get("/:id", getSemesterById);

// Update Semester
router.put("/:id", updateSemester);

// Delete Semester
router.delete("/:id", deleteSemester);

export default router;
