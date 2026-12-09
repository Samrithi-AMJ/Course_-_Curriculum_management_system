const express = require("express");

const {
  createSubject,
  getAllSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");

const router = express.Router();

// Create Subject
router.post("/", createSubject);

// Get All Subjects
router.get("/", getAllSubjects);

// Get Subject By ID
router.get("/:id", getSubjectById);

// Update Subject
router.put("/:id", updateSubject);

// Delete Subject
router.delete("/:id", deleteSubject);

module.exports = router;
