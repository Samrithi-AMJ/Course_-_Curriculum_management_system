import { useState } from "react";
import { CalendarDays, LoaderCircle, RefreshCw, X } from "lucide-react";

function SemesterFormModal({
  semester,
  courses,
  coursesLoading,
  courseError,
  onRetryCourses,
  onClose,
  onSave,
}) {
  const [name, setName] = useState(semester?.name || "");
  const [semesterNumber, setSemesterNumber] = useState(
    semester?.semesterNumber === undefined
      ? ""
      : String(semester.semesterNumber),
  );
  const [course, setCourse] = useState(
    semester?.course?._id || semester?.course || "",
  );
  const [academicYear, setAcademicYear] = useState(
    semester?.academicYear || "",
  );
  const [description, setDescription] = useState(semester?.description || "");
  const [isActive, setIsActive] = useState(semester?.isActive !== false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const values = {
      name: name.trim(),
      semesterNumber: Number(semesterNumber),
      course,
      academicYear: academicYear.trim(),
      description: description.trim(),
      isActive,
    };

    if (
      !values.name ||
      !semesterNumber ||
      !values.course ||
      !values.academicYear
    ) {
      setError(
        "Semester name, number, course and academic year are required.",
      );
      return;
    }
    if (
      !Number.isInteger(values.semesterNumber) ||
      values.semesterNumber < 1 ||
      values.semesterNumber > 8
    ) {
      setError("Semester number must be a whole number between 1 and 8.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      const result = await onSave(values);
      if (!result.success) {
        setError(result.message);
        setSaving(false);
      }
    } catch (saveError) {
      console.error("Semester form submission failed:", saveError);
      setError("Unable to save the semester. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      className="semester-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="semester-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="semester-form-title"
      >
        <div className="semester-modal-header">
          <div className="semester-modal-heading">
            <div className="semester-modal-icon">
              <CalendarDays size={21} />
            </div>
            <div>
              <h2 id="semester-form-title">
                {semester ? "Edit semester" : "Add semester"}
              </h2>
              <p>
                {semester
                  ? "Update the semester details below."
                  : "Add a semester to one of your courses."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="semester-modal-close"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form className="semester-form" onSubmit={handleSubmit}>
          <label htmlFor="semester-name">Semester name</label>
          <input
            id="semester-name"
            name="name"
            type="text"
            placeholder="e.g. First Semester"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            required
            disabled={saving}
          />

          <div className="semester-form-row">
            <div>
              <label htmlFor="semester-number">Semester number</label>
              <input
                id="semester-number"
                name="semesterNumber"
                type="number"
                min="1"
                max="8"
                step="1"
                placeholder="1–8"
                value={semesterNumber}
                onChange={(event) => setSemesterNumber(event.target.value)}
                required
                disabled={saving}
              />
            </div>
            <div>
              <label htmlFor="semester-academic-year">Academic year</label>
              <input
                id="semester-academic-year"
                name="academicYear"
                type="text"
                placeholder="e.g. 2026–2027"
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
                required
                disabled={saving}
              />
            </div>
          </div>

          <label htmlFor="semester-course">Course</label>
          <select
            id="semester-course"
            name="course"
            value={course}
            onChange={(event) => setCourse(event.target.value)}
            required
            disabled={saving || coursesLoading || Boolean(courseError)}
          >
            <option value="">Select a course</option>
            {courses.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} ({item.code}){item.isActive ? "" : " - Inactive"}
              </option>
            ))}
          </select>

          {courseError ? (
            <div className="semester-field-error" role="alert">
              <span>{courseError}</span>
              <button
                type="button"
                onClick={onRetryCourses}
                disabled={coursesLoading || saving}
              >
                {coursesLoading ? (
                  <LoaderCircle className="semester-spinner" size={15} />
                ) : (
                  <RefreshCw size={15} />
                )}
                Retry
              </button>
            </div>
          ) : coursesLoading ? (
            <p className="semester-field-hint" role="status">
              Loading courses...
            </p>
          ) : courses.length === 0 ? (
            <p className="semester-field-hint">
              Create a course before adding a semester.
            </p>
          ) : null}

          <div className="semester-status-row">
            <div>
              <span className="semester-status-label">Status</span>
              <p className="semester-field-hint">
                Control whether this semester is active.
              </p>
            </div>
            <label className="semester-status-toggle">
              <input
                type="checkbox"
                role="switch"
                aria-label="Semester active status"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={saving}
              />
              <span className="semester-toggle-track" aria-hidden="true" />
              <span className="semester-toggle-value">
                {isActive ? "Active" : "Inactive"}
              </span>
            </label>
          </div>

          <label htmlFor="semester-description">
            Description <span>(optional)</span>
          </label>
          <textarea
            id="semester-description"
            name="description"
            placeholder="Briefly describe this semester"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            disabled={saving}
          />

          {error && (
            <div className="semester-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="semester-modal-actions">
            <button
              type="button"
              className="semester-secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="semester-primary-btn"
              disabled={
                saving ||
                coursesLoading ||
                Boolean(courseError) ||
                courses.length === 0
              }
            >
              {saving ? (
                <>
                  <LoaderCircle className="semester-spinner" size={17} />
                  Saving...
                </>
              ) : semester ? (
                "Save changes"
              ) : (
                "Create semester"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default SemesterFormModal;
