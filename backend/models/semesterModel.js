import mongoose from "mongoose";

const semesterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    semesterNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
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

    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

semesterSchema.index({ course: 1, semesterNumber: 1 }, { unique: true });

const Semester = mongoose.model("Semester", semesterSchema);

export default Semester;
