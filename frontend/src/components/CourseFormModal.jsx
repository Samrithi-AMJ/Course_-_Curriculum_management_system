import { useState } from "react";
import { BookOpen, LoaderCircle, X } from "lucide-react";

function CourseFormModal({
  course,
  departments,
  departmentsLoading,
  departmentError,
  onClose,
  onSave,
}) {
  const [name, setName] = useState(course?.name || "");
  const [code, setCode] = useState(course?.code || "");
  const [department, setDepartment] = useState(
    course?.department?._id || course?.department || "",
  );
  const [duration, setDuration] = useState(
    course?.duration === undefined ? "" : String(course.duration),
  );
  const [description, setDescription] = useState(course?.description || "");
  const [isActive, setIsActive] = useState(course?.isActive !== false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const values = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      department,
      duration: Number(duration),
      description: description.trim(),
    };

    if (!values.name || !values.code || !values.department || !duration) {
      setError("Course name, code, department and duration are required.");
      return;
    }
    if (!Number.isFinite(values.duration) || values.duration < 1) {
      setError("Duration must be at least one year.");
      return;
    }
    if (course) values.isActive = isActive;

    setError("");
    setSaving(true);

    try {
      const result = await onSave(values);
      if (!result.success) {
        setError(result.message);
        setSaving(false);
      }
    } catch (saveError) {
      console.error("Course form submission failed:", saveError);
      setError("Unable to save the course. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      className="course-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="course-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-form-title"
      >
        <div className="course-modal-header">
          <div className="course-modal-heading">
            <div className="course-modal-icon">
              <BookOpen size={21} />
            </div>
            <div>
              <h2 id="course-form-title">
                {course ? "Edit course" : "Add course"}
              </h2>
              <p>
                {course
                  ? "Update the course details below."
                  : "Add a new course to your academic structure."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="course-modal-close"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form className="course-form" onSubmit={handleSubmit}>
          <label htmlFor="course-name">Course name</label>
          <input
            id="course-name"
            name="name"
            type="text"
            placeholder="e.g. Bachelor of Computer Science"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            required
            disabled={saving}
          />

          <label htmlFor="course-code">Course code</label>
          <input
            id="course-code"
            name="code"
            type="text"
            placeholder="e.g. BCS"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            required
            disabled={saving}
          />

          <label htmlFor="course-department">Department</label>
          <select
            id="course-department"
            name="department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            required
            disabled={saving || departmentsLoading || Boolean(departmentError)}
          >
            <option value="">Select a department</option>
            {departments.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} ({item.code}){item.isActive ? "" : " - Inactive"}
              </option>
            ))}
          </select>

          {departmentError ? (
            <p className="course-field-hint course-field-error" role="alert">
              {departmentError}
            </p>
          ) : departmentsLoading ? (
            <p className="course-field-hint" role="status">
              Loading departments...
            </p>
          ) : departments.length === 0 ? (
            <p className="course-field-hint">
              Create a department before adding a course.
            </p>
          ) : null}

          <div className="course-form-row">
            <div>
              <label htmlFor="course-duration">Duration (in years)</label>
              <input
                id="course-duration"
                name="duration"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 4"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                required
                disabled={saving}
              />
            </div>
            {course && (
              <div>
                <label htmlFor="course-status">Status</label>
                <select
                  id="course-status"
                  name="isActive"
                  value={isActive ? "active" : "inactive"}
                  onChange={(event) =>
                    setIsActive(event.target.value === "active")
                  }
                  disabled={saving}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            )}
          </div>

          <label htmlFor="course-description">
            Description <span>(optional)</span>
          </label>
          <textarea
            id="course-description"
            name="description"
            placeholder="Briefly describe this course"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            disabled={saving}
          />

          {error && (
            <div className="course-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="course-modal-actions">
            <button
              type="button"
              className="course-secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="course-primary-btn"
              disabled={
                saving ||
                departmentsLoading ||
                Boolean(departmentError) ||
                departments.length === 0
              }
            >
              {saving ? (
                <>
                  <LoaderCircle className="course-spinner" size={17} />
                  Saving...
                </>
              ) : course ? (
                "Save changes"
              ) : (
                "Create course"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default CourseFormModal;
