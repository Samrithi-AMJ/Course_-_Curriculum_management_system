import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import API from "../services/api";
import CourseConfirmModal from "../components/CourseConfirmModal";
import CourseFormModal from "../components/CourseFormModal";
import "../styles/Courses.css";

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

function Courses() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [listError, setListError] = useState("");
  const [departmentError, setDepartmentError] = useState("");
  const [notice, setNotice] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [confirmingCourse, setConfirmingCourse] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const canManageCourses = user.role === "admin";

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setListError("");

    try {
      setCourses(await requestCourses());
      return true;
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      setListError(getErrorMessage(error, "Unable to load courses. Please try again."));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    requestCourses()
      .then((items) => {
        if (!ignore) setCourses(items);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch courses:", error);
          setListError(
            getErrorMessage(error, "Unable to load courses. Please try again."),
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    API.get("/departments")
      .then((response) => {
        if (!Array.isArray(response.data.departments)) {
          throw new Error("The departments response was not in the expected format.");
        }
        if (!ignore) setDepartments(response.data.departments);
      })
      .catch((error) => {
        if (!ignore) {
          console.error("Failed to fetch departments for course form:", error);
          setDepartmentError(
            getErrorMessage(error, "Unable to load departments. Please try again."),
          );
        }
      })
      .finally(() => {
        if (!ignore) setDepartmentsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredCourses = courses.filter((course) =>
    `${course.name} ${course.code} ${course.department?.name || ""} ${
      course.isActive ? "active" : "inactive"
    }`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const handleSaveCourse = async (values) => {
    try {
      const response = editingCourse
        ? await API.put(`/courses/${editingCourse._id}`, values)
        : await API.post("/courses", values);

      setEditingCourse(null);
      setNotice({
        type: "success",
        message:
          response.data.message ||
          `Course ${editingCourse ? "updated" : "created"} successfully.`,
      });
      await loadCourses();
      return { success: true };
    } catch (error) {
      console.error("Failed to save course:", error);
      return {
        success: false,
        message: getErrorMessage(error, "Unable to save the course. Please try again."),
      };
    }
  };

  const handleDeleteCourse = async () => {
    if (!confirmingCourse) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await API.delete(`/courses/${confirmingCourse._id}`);
      setConfirmingCourse(null);
      setNotice({
        type: "success",
        message: response.data.message || "Course deleted successfully.",
      });
      await loadCourses();
    } catch (error) {
      console.error("Failed to delete course:", error);
      setDeleteError(
        getErrorMessage(error, "Unable to delete the course. Please try again."),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="courses-page">
      <div className="courses-header">
        <div>
          <span>ACADEMIC STRUCTURE</span>
          <h1>Courses</h1>
          <p>Manage your academic programs and course details.</p>
        </div>

        {canManageCourses && (
          <button
            type="button"
            className="course-add-btn"
            onClick={() => setEditingCourse(false)}
          >
            <Plus size={18} />
            Add Course
          </button>
        )}
      </div>

      {notice && (
        <div className={`course-notice ${notice.type}`} role="status">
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

      <div className="course-summary">
        <div className="course-summary-icon">
          <BookOpen size={23} />
        </div>
        <div>
          <span>Total Courses</span>
          <h2>{courses.length}</h2>
        </div>
      </div>

      <div className="course-table-card">
        <div className="course-table-header">
          <h3>All Courses</h3>
          <div className="course-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search courses..."
              aria-label="Search courses"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="course-state" role="status">
            <LoaderCircle className="course-spinner" size={22} />
            <span>Loading courses...</span>
          </div>
        ) : listError ? (
          <div className="course-state course-state-error" role="alert">
            <AlertCircle size={22} />
            <span>{listError}</span>
            <button type="button" onClick={loadCourses}>
              Try again
            </button>
          </div>
        ) : (
          <div className="course-table-wrapper">
            <table className="course-table">
              <thead>
                <tr>
                  <th>Course Name</th>
                  <th>Course Code</th>
                  <th>Department</th>
                  <th>Duration</th>
                  <th>Status</th>
                  {canManageCourses && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => (
                  <tr key={course._id}>
                    <td className="course-name">{course.name}</td>
                    <td>
                      <span className="course-code">{course.code}</span>
                    </td>
                    <td>{course.department?.name || "—"}</td>
                    <td>{course.duration} {course.duration === 1 ? "year" : "years"}</td>
                    <td>
                      <span
                        className={`course-status ${
                          course.isActive ? "active" : "inactive"
                        }`}
                      >
                        {course.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    {canManageCourses && (
                      <td>
                        <div className="course-actions">
                          <button
                            type="button"
                            aria-label={`Edit ${course.name}`}
                            title="Edit course"
                            onClick={() => setEditingCourse(course)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${course.name}`}
                            title="Delete course"
                            onClick={() => {
                              setDeleteError("");
                              setConfirmingCourse(course);
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {filteredCourses.length === 0 && (
                  <tr>
                    <td
                      colSpan={canManageCourses ? 6 : 5}
                      className="course-empty-cell"
                    >
                      <div className="course-empty-state">
                        <div className="course-empty-icon">
                          <BookOpen size={24} />
                        </div>
                        <strong>
                          {courses.length === 0
                            ? "No courses yet"
                            : "No matching courses"}
                        </strong>
                        <span>
                          {courses.length === 0
                            ? "Add a course to start organizing your programs."
                            : "Try another search term."}
                        </span>
                        {courses.length === 0 && canManageCourses && (
                          <button
                            type="button"
                            className="course-empty-action"
                            onClick={() => setEditingCourse(false)}
                          >
                            <Plus size={16} />
                            Add Course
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

      {editingCourse !== null && canManageCourses && (
        <CourseFormModal
          course={editingCourse || null}
          departments={departments}
          departmentsLoading={departmentsLoading}
          departmentError={departmentError}
          onClose={() => setEditingCourse(null)}
          onSave={handleSaveCourse}
        />
      )}

      {confirmingCourse && (
        <CourseConfirmModal
          course={confirmingCourse}
          error={deleteError}
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmingCourse(null);
          }}
          onConfirm={handleDeleteCourse}
        />
      )}
    </div>
  );
}

export default Courses;
