import { AlertTriangle, LoaderCircle, X } from "lucide-react";

function CourseConfirmModal({
  course,
  error,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <div
      className="course-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <section
        className="course-modal course-confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-delete-title"
      >
        <div className="course-modal-header">
          <div className="course-modal-heading">
            <div className="course-modal-icon course-delete-icon">
              <AlertTriangle size={21} />
            </div>
            <div>
              <h2 id="course-delete-title">Delete course?</h2>
              <p>This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="course-modal-close"
            aria-label="Close dialog"
            onClick={onCancel}
            disabled={loading}
          >
            <X size={19} />
          </button>
        </div>

        <p className="course-delete-copy">
          Delete <strong>{course.name}</strong> ({course.code})? This removes the
          course from CourseHub.
        </p>

        {error && (
          <div className="course-form-error" role="alert">
            {error}
          </div>
        )}

        <div className="course-modal-actions">
          <button
            type="button"
            className="course-secondary-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="course-danger-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="course-spinner" size={17} />
                Deleting...
              </>
            ) : (
              "Delete course"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}

export default CourseConfirmModal;
