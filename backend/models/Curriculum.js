const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    default: "",
  },
});

const unitSchema = new mongoose.Schema({
  unitNumber: {
    type: Number,
    required: true,
    min: 1,
  },

  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    default: "",
  },

  topics: [topicSchema],

  learningOutcomes: [
    {
      type: String,
      trim: true,
    },
  ],

  isCompleted: {
    type: Boolean,
    default: false,
  },
});

const curriculumSchema = new mongoose.Schema(
  {
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      unique: true,
    },

    units: [unitSchema],

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Curriculum", curriculumSchema);
