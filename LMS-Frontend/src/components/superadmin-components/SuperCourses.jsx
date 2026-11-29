import React, { useEffect, useState } from "react";
// import CourseCard from "./CourseCard";
import { Link } from "react-router-dom";
import { getAllCourses } from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import CourseCard from "../orgadmin-components/CourseCard";



function SuperCourses() {
  const { auth } = useAuth();

  const { organizationId } = auth;

  const [courses, setCourses] = useState([]);

  useEffect(() => {
    getCourses();
  }, []);

  const getCourses = () => {
    getAllCourses(organizationId)
      .then((response) => {
        setCourses(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  console.log(courses);

  const [searchTerm, setSearchTerm] = useState("");

  const filteredRequests = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Courses</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Quick look at everything going around within your courses
          </p>
        </div>

        <Link to="/orgadmin/courses/addcourse">
          <button className="brand-btn-primary px-5 py-2.5">
            + Add Course
          </button>
        </Link>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Search courses by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="brand-input w-full sm:w-96"
        />
      </div>

      {filteredRequests.length === 0 ? (
        <div className="brand-card text-center text-gray-500 py-16">No courses found.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              image={course.thumbnailUrl}
              title={course.title}
              subtitle={course.subtitle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SuperCourses;
