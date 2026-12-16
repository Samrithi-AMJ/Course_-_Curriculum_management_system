import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookMarked,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import API from "../services/api";
import SubjectConfirmModal from "../components/SubjectConfirmModal";
import SubjectFormModal from "../components/SubjectFormModal";
import "../styles/Subjects.css";

const subjectTypeBadgeClasses = {
  Theory: "theory",
  Practical: "practical",
  Integrated: "integrated",
  Project: "project",
};

async function requestSubjects() {
  const response = await API.get("/subjects");
  if (!Array.isArray(response.data.subjects)) {
    throw new Error("The subjects response was not in the expected format.");
  }
  return response.data.subjects;
}

async function requestSemesters() {
  const response = await API.get("/semesters");
  if (!Array.isArray(response.data.semesters)) {
    throw new Error("The semesters response was not in the expected format.");
  }
  return response.data.semesters;
}

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

function formatSemester(semester) {
  if (!semester) return "—";

  const label =
    semester.semesterNumber === undefined
      ? semester.name || "Semester"
      : `Semester ${semester.semesterNumber}`;
  return semester.name && semester.semesterNumber !== undefined
    ? `${label} — ${semester.name}`
    : label;
}

function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semestersLoading, setSemestersLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [listError, setListError] = useState("");
  const [semesterError, setSemesterError] = useState("");
  const [notice, setNotice] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [confirmingSubject, setConfirmingSubject] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    setListError("");

    try {
      setSubjects(await requestSubjects());
      return true;
    } catch (error) {
      console.error("Failed to fetch subjects:", error);
      setListError(
        getErrorMessage(error, "Unable to load subjects. Please try again."),
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSemesters = useCallback(async () => {
    setSemestersLoading(true);
    setSemesterError("");

    try {
      setSemesters(await requestSemesters());
    } catch (error) {
      console.error("Failed to fetch semesters for subject form:", error);
      setSemesterError(
        getErrorMessage(error, "Unable to load semesters. Please try again."),
      );
    } finally {
      setSemestersLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    requestSubjects()
      .then((items) => {
        if (!ignore) setSubjects(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch subjects:", error);
          setListError(
            getErrorMessage(
              error,
              "Unable to load subjects. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    requestSemesters()
      .then((items) => {
        if (!ignore) setSemesters(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch semesters for subject form:", error);
          setSemesterError(
            getErrorMessage(
              error,
              "Unable to load semesters. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (!ignore) setSemestersLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredSubjects = subjects.filter((subject) =>
    `${subject.name} ${subject.code}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleSaveSubject = async (values) => {
    try {
      const response = editingSubject
        ? await API.put(`/subjects/${editingSubject._id}`, values)
        : await API.post("/subjects", values);

      setEditingSubject(null);
      setNotice({
        type: "success",
        message:
          response.data.message ||
          `Subject ${editingSubject ? "updated" : "created"} successfully.`,
      });
      await loadSubjects();
      return { success: true };
    } catch (error) {
      console.error("Failed to save subject:", error);
      return {
        success: false,
        message: getErrorMessage(
          error,
          "Unable to save the subject. Please try again.",
        ),
      };
    }
  };

  const handleDeleteSubject = async () => {
    if (!confirmingSubject) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await API.delete(
        `/subjects/${confirmingSubject._id}`,
      );
      setConfirmingSubject(null);
      setNotice({
        type: "success",
        message: response.data.message || "Subject deleted successfully.",
      });
      await loadSubjects();
    } catch (error) {
      console.error("Failed to delete subject:", error);
      setDeleteError(
        getErrorMessage(
          error,
          "Unable to delete the subject. Please try again.",
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="subjects-page">
      <div className="subjects-header">
        <div>
          <span>ACADEMIC STRUCTURE</span>
          <h1>Subjects</h1>
          <p>Manage subjects, credit values, and semester assignments.</p>
        </div>

        <button
          type="button"
          className="subject-add-btn"
          onClick={() => setEditingSubject(false)}
        >
          <Plus size={18} />
          Add Subject
        </button>
      </div>

      {notice && (
        <div className={`subject-notice ${notice.type}`} role="status">
          <span>{notice.message}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}

      <div className="subject-summary">
        <div className="subject-summary-icon">
          <BookMarked size={23} />
        </div>
        <div>
          <span>Total Subjects</span>
          <h2>{subjects.length}</h2>
        </div>
      </div>

      <div className="subject-table-card">
        <div className="subject-table-header">
          <h3>All Subjects</h3>
          <div className="subject-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by name or code..."
              aria-label="Search subjects by name or code"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="subject-state" role="status">
            <LoaderCircle className="subject-spinner" size={22} />
            <span>Loading subjects...</span>
          </div>
        ) : listError ? (
          <div className="subject-state subject-state-error" role="alert">
            <AlertCircle size={22} />
            <span>{listError}</span>
            <button type="button" onClick={loadSubjects}>
              Try again
            </button>
          </div>
        ) : (
          <div className="subject-table-wrapper">
            <table className="subject-table">
              <thead>
                <tr>
                  <th>Subject Name</th>
                  <th>Subject Code</th>
                  <th>Semester</th>
                  <th>Credits</th>
                  <th>Subject Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.map((subject) => (
                  <tr key={subject._id}>
                    <td className="subject-name">{subject.name}</td>
                    <td>
                      <span className="subject-code">{subject.code}</span>
                    </td>
                    <td>{formatSemester(subject.semester)}</td>
                    <td>{subject.credits}</td>
                    <td>
                      <span
                        className={`subject-type-badge ${
                          subjectTypeBadgeClasses[subject.subjectType] ||
                          "unknown"
                        }`}
                      >
                        {subject.subjectType}
                      </span>
                    </td>
                    <td>
                      <div className="subject-actions">
                        <button
                          type="button"
                          aria-label={`Edit ${subject.name}`}
                          title="Edit subject"
                          onClick={() => setEditingSubject(subject)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${subject.name}`}
                          title="Delete subject"
                          onClick={() => {
                            setDeleteError("");
                            setConfirmingSubject(subject);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSubjects.length === 0 && (
                  <tr>
                    <td colSpan="6" className="subject-empty-cell">
                      <div className="subject-empty-state">
                        <div className="subject-empty-icon">
                          <BookMarked size={24} />
                        </div>
                        <strong>
                          {subjects.length === 0
                            ? "No subjects yet"
                            : "No matching subjects"}
                        </strong>
                        <span>
                          {subjects.length === 0
                            ? "Add a subject to start building your curriculum."
                            : "Try searching for a different name or code."}
                        </span>
                        {subjects.length === 0 && (
                          <button
                            type="button"
                            className="subject-empty-action"
                            onClick={() => setEditingSubject(false)}
                          >
                            <Plus size={16} />
                            Add Subject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingSubject !== null && (
        <SubjectFormModal
          subject={editingSubject || null}
          semesters={semesters}
          semestersLoading={semestersLoading}
          semesterError={semesterError}
          onRetrySemesters={loadSemesters}
          onClose={() => setEditingSubject(null)}
          onSave={handleSaveSubject}
        />
      )}

      {confirmingSubject && (
        <SubjectConfirmModal
          subject={confirmingSubject}
          error={deleteError}
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmingSubject(null);
          }}
          onConfirm={handleDeleteSubject}
        />
      )}
    </div>
  );
}

export default Subjects;
