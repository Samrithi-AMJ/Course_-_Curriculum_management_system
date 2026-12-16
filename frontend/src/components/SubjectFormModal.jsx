import { useState } from "react";
import { BookMarked, LoaderCircle, RefreshCw, X } from "lucide-react";

const subjectTypes = ["Theory", "Practical", "Integrated", "Project"];

function SubjectFormModal({
  subject,
  semesters,
  semestersLoading,
  semesterError,
  onRetrySemesters,
  onClose,
  onSave,
}) {
  const [name, setName] = useState(subject?.name || "");
  const [code, setCode] = useState(subject?.code || "");
  const [semester, setSemester] = useState(
    subject?.semester?._id || subject?.semester || "",
  );
  const [credits, setCredits] = useState(
    subject?.credits === undefined ? "" : String(subject.credits),
  );
  const [subjectType, setSubjectType] = useState(subject?.subjectType || "");
  const [description, setDescription] = useState(subject?.description || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const values = {
      name: name.trim(),
      code: code.trim().toUpperCase(),
      semester,
      credits: Number(credits),
      subjectType,
      description: description.trim(),
    };

    if (
      !values.name ||
      !values.code ||
      !values.semester ||
      credits === "" ||
      !values.subjectType
    ) {
      setError(
        "Subject name, code, semester, credits and subject type are required.",
      );
      return;
    }
    if (!Number.isFinite(values.credits) || values.credits < 0) {
      setError("Credits must be a number greater than or equal to zero.");
      return;
    }
    if (!subjectTypes.includes(values.subjectType)) {
      setError("Select a valid subject type.");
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
      console.error("Subject form submission failed:", saveError);
      setError("Unable to save the subject. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div
      className="subject-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="subject-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-form-title"
      >
        <div className="subject-modal-header">
          <div className="subject-modal-heading">
            <div className="subject-modal-icon">
              <BookMarked size={21} />
            </div>
            <div>
              <h2 id="subject-form-title">
                {subject ? "Edit subject" : "Add subject"}
              </h2>
              <p>
                {subject
                  ? "Update the subject details below."
                  : "Add a subject to your academic curriculum."}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="subject-modal-close"
            aria-label="Close dialog"
            onClick={onClose}
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form className="subject-form" onSubmit={handleSubmit}>
          <label htmlFor="subject-name">Subject name</label>
          <input
            id="subject-name"
            name="name"
            type="text"
            placeholder="e.g. Data Structures"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            required
            disabled={saving}
          />

          <label htmlFor="subject-code">Subject code</label>
          <input
            id="subject-code"
            name="code"
            type="text"
            placeholder="e.g. CS201"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            required
            disabled={saving}
          />

          <label htmlFor="subject-semester">Semester</label>
          <select
            id="subject-semester"
            name="semester"
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
            required
            disabled={saving || semestersLoading || Boolean(semesterError)}
          >
            <option value="">Select a semester</option>
            {semesters.map((item) => {
              const label =
                item.semesterNumber === undefined
                  ? item.name
                  : `Semester ${item.semesterNumber} — ${item.name}`;
              return (
                <option key={item._id} value={item._id}>
                  {label}
                </option>
              );
            })}
          </select>

          {semesterError ? (
            <div className="subject-field-error" role="alert">
              <span>{semesterError}</span>
              <button
                type="button"
                onClick={onRetrySemesters}
                disabled={semestersLoading || saving}
              >
                {semestersLoading ? (
                  <LoaderCircle className="subject-spinner" size={15} />
                ) : (
                  <RefreshCw size={15} />
                )}
                Retry
              </button>
            </div>
          ) : semestersLoading ? (
            <p className="subject-field-hint" role="status">
              Loading semesters...
            </p>
          ) : semesters.length === 0 ? (
            <p className="subject-field-hint">
              Create a semester before adding a subject.
            </p>
          ) : null}

          <div className="subject-form-row">
            <div>
              <label htmlFor="subject-credits">Credits</label>
              <input
                id="subject-credits"
                name="credits"
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 3"
                value={credits}
                onChange={(event) => setCredits(event.target.value)}
                required
                disabled={saving}
              />
            </div>
            <div>
              <label htmlFor="subject-type">Subject type</label>
              <select
                id="subject-type"
                name="subjectType"
                value={subjectType}
                onChange={(event) => setSubjectType(event.target.value)}
                required
                disabled={saving}
              >
                <option value="">Select a type</option>
                {subjectTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label htmlFor="subject-description">
            Description <span>(optional)</span>
          </label>
          <textarea
            id="subject-description"
            name="description"
            placeholder="Briefly describe this subject"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            disabled={saving}
          />

          {error && (
            <div className="subject-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="subject-modal-actions">
            <button
              type="button"
              className="subject-secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="subject-primary-btn"
              disabled={
                saving ||
                semestersLoading ||
                Boolean(semesterError) ||
                semesters.length === 0
              }
            >
              {saving ? (
                <>
                  <LoaderCircle className="subject-spinner" size={17} />
                  Saving...
                </>
              ) : subject ? (
                "Save changes"
              ) : (
                "Create subject"
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default SubjectFormModal;
