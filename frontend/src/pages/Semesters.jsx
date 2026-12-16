import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import API from "../services/api";
import SemesterConfirmModal from "../components/SemesterConfirmModal";
import SemesterFormModal from "../components/SemesterFormModal";
import "../styles/Semesters.css";

async function requestSemesters() {
  const response = await API.get("/semesters");
  if (!Array.isArray(response.data.semesters)) {
    throw new Error("The semesters response was not in the expected format.");
  }
  return response.data.semesters;
}

async function requestCourses() {
  const response = await API.get("/courses");
  if (!Array.isArray(response.data.courses)) {
    throw new Error("The courses response was not in the expected format.");
  }
  return response.data.courses;
}

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

function getSemesterStatus(semester) {
  return semester.isActive === false ? "Inactive" : "Active";
}

function Semesters() {
  const [semesters, setSemesters] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [listError, setListError] = useState("");
  const [courseError, setCourseError] = useState("");
  const [notice, setNotice] = useState(null);
  const [editingSemester, setEditingSemester] = useState(null);
  const [confirmingSemester, setConfirmingSemester] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadSemesters = useCallback(async () => {
    setLoading(true);
    setListError("");

    try {
      setSemesters(await requestSemesters());
      return true;
    } catch (error) {
      console.error("Failed to fetch semesters:", error);
      setListError(
        getErrorMessage(error, "Unable to load semesters. Please try again."),
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCourses = useCallback(async () => {
    setCoursesLoading(true);
    setCourseError("");

    try {
      setCourses(await requestCourses());
    } catch (error) {
      console.error("Failed to fetch courses for semester form:", error);
      setCourseError(
        getErrorMessage(error, "Unable to load courses. Please try again."),
      );
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    requestSemesters()
      .then((items) => {
        if (!ignore) setSemesters(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch semesters:", error);
          setListError(
            getErrorMessage(
              error,
              "Unable to load semesters. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    requestCourses()
      .then((items) => {
        if (!ignore) setCourses(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch courses for semester form:", error);
          setCourseError(
            getErrorMessage(
              error,
              "Unable to load courses. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (!ignore) setCoursesLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredSemesters = semesters.filter((semester) =>
    `${semester.name} ${semester.semesterNumber} ${
      semester.course?.name || ""
    } ${semester.course?.code || ""} ${semester.academicYear} ${getSemesterStatus(
      semester,
    )}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleSaveSemester = async (values) => {
    try {
      const response = editingSemester
        ? await API.put(`/semesters/${editingSemester._id}`, values)
        : await API.post("/semesters", values);

      setEditingSemester(null);
      setNotice({
        type: "success",
        message:
          response.data.message ||
          `Semester ${editingSemester ? "updated" : "created"} successfully.`,
      });
      await loadSemesters();
      return { success: true };
    } catch (error) {
      console.error("Failed to save semester:", error);
      return {
        success: false,
        message: getErrorMessage(
          error,
          "Unable to save the semester. Please try again.",
        ),
      };
    }
  };

  const handleDeleteSemester = async () => {
    if (!confirmingSemester) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await API.delete(
        `/semesters/${confirmingSemester._id}`,
      );
      setConfirmingSemester(null);
      setNotice({
        type: "success",
        message: response.data.message || "Semester deleted successfully.",
      });
      await loadSemesters();
    } catch (error) {
      console.error("Failed to delete semester:", error);
      setDeleteError(
        getErrorMessage(
          error,
          "Unable to delete the semester. Please try again.",
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="semesters-page">
      <div className="semesters-header">
        <div>
          <span>ACADEMIC STRUCTURE</span>
          <h1>Semesters</h1>
          <p>Organize course semesters and their academic years.</p>
        </div>

        <button
          type="button"
          className="semester-add-btn"
          onClick={() => setEditingSemester(false)}
        >
          <Plus size={18} />
          Add Semester
        </button>
      </div>

      {notice && (
        <div className={`semester-notice ${notice.type}`} role="status">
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

      <div className="semester-summary">
        <div className="semester-summary-icon">
          <CalendarDays size={23} />
        </div>
        <div>
          <span>Total Semesters</span>
          <h2>{semesters.length}</h2>
        </div>
      </div>

      <div className="semester-table-card">
        <div className="semester-table-header">
          <h3>All Semesters</h3>
          <div className="semester-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search semesters..."
              aria-label="Search semesters"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="semester-state" role="status">
            <LoaderCircle className="semester-spinner" size={22} />
            <span>Loading semesters...</span>
          </div>
        ) : listError ? (
          <div className="semester-state semester-state-error" role="alert">
            <AlertCircle size={22} />
            <span>{listError}</span>
            <button type="button" onClick={loadSemesters}>
              Try again
            </button>
          </div>
        ) : (
          <div className="semester-table-wrapper">
            <table className="semester-table">
              <thead>
                <tr>
                  <th>Semester Name</th>
                  <th>Semester Number</th>
                  <th>Course</th>
                  <th>Academic Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSemesters.map((semester) => (
                  <tr key={semester._id}>
                    <td className="semester-name">{semester.name}</td>
                    <td>
                      <span className="semester-number">
                        {semester.semesterNumber}
                      </span>
                    </td>
                    <td>
                      {semester.course?.name || "—"}
                      {semester.course?.code && (
                        <span className="semester-course-code">
                          {semester.course.code}
                        </span>
                      )}
                    </td>
                    <td>{semester.academicYear}</td>
                    <td>
                      <span
                        className={`semester-status ${
                          semester.isActive === false ? "inactive" : "active"
                        }`}
                      >
                        {getSemesterStatus(semester)}
                      </span>
                    </td>
                    <td>
                      <div className="semester-actions">
                        <button
                          type="button"
                          aria-label={`Edit ${semester.name}`}
                          title="Edit semester"
                          onClick={() => setEditingSemester(semester)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${semester.name}`}
                          title="Delete semester"
                          onClick={() => {
                            setDeleteError("");
                            setConfirmingSemester(semester);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSemesters.length === 0 && (
                  <tr>
                    <td colSpan="6" className="semester-empty-cell">
                      <div className="semester-empty-state">
                        <div className="semester-empty-icon">
                          <CalendarDays size={24} />
                        </div>
                        <strong>
                          {semesters.length === 0
                            ? "No semesters yet"
                            : "No matching semesters"}
                        </strong>
                        <span>
                          {semesters.length === 0
                            ? "Add a semester to start organizing your courses."
                            : "Try another search term."}
                        </span>
                        {semesters.length === 0 && (
                          <button
                            type="button"
                            className="semester-empty-action"
                            onClick={() => setEditingSemester(false)}
                          >
                            <Plus size={16} />
                            Add Semester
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

      {editingSemester !== null && (
        <SemesterFormModal
          semester={editingSemester || null}
          courses={courses}
          coursesLoading={coursesLoading}
          courseError={courseError}
          onRetryCourses={loadCourses}
          onClose={() => setEditingSemester(null)}
          onSave={handleSaveSemester}
        />
      )}

      {confirmingSemester && (
        <SemesterConfirmModal
          semester={confirmingSemester}
          error={deleteError}
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmingSemester(null);
          }}
          onConfirm={handleDeleteSemester}
        />
      )}
    </div>
  );
}

export default Semesters;
