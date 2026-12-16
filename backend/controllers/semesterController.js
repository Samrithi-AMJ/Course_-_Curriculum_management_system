const Semester = require("../models/semesterModel");

// Create Semester
const createSemester = async (req, res) => {
  try {
    const {
      name,
      semesterNumber,
      course,
      academicYear,
      description,
      isActive,
    } = req.body;

    const semester = await Semester.create({
      name,
      semesterNumber,
      course,
      academicYear,
      description,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Semester created successfully",
      semester,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error.code === 11000
          ? "This semester already exists for this course"
          : error.message,
    });
  }
};

// Get All Semesters
const getAllSemesters = async (req, res) => {
  try {
    const semesters = await Semester.find()
      .populate("course", "name code")
      .sort({ semesterNumber: 1 });

    res.status(200).json({
      success: true,
      count: semesters.length,
      semesters,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Semester By ID
const getSemesterById = async (req, res) => {
  try {
    const semester = await Semester.findById(req.params.id).populate(
      "course",
      "name code",
    );

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    res.status(200).json({ success: true, semester });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Semester
const updateSemester = async (req, res) => {
  try {
    const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("course", "name code");

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Semester updated successfully",
      semester,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        error.code === 11000
          ? "This semester already exists for this course"
          : error.message,
    });
  }
};

// Delete Semester
const deleteSemester = async (req, res) => {
  try {
    const semester = await Semester.findByIdAndDelete(req.params.id);

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Semester deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createSemester,
  getAllSemesters,
  getSemesterById,
  updateSemester,
  deleteSemester,
};
