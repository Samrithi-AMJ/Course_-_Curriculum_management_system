const mongoose = require("mongoose");

const semesterSchema = new mongoose.Schema(
  {
    semesterNumber: {
      type: Number,
      required: true,
      min: 1,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// A course cannot have duplicate semester numbers
semesterSchema.index({ course: 1, semesterNumber: 1 }, { unique: true });

module.exports = mongoose.model("Semester", semesterSchema);
