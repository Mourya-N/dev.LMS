import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { getImages, getVideos } from "../../../services/OrgAdminService";

function SmallMediaLibrary({ onSelect }) {
  const { auth } = useAuth();
  const [videos, setVideos] = useState([]);
  const [images, setImages] = useState([]);
  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("activeTab") || "videos"
  );
  const [courseTagFilter, setCourseTagFilter] = useState("");
  const [subjectTagFilter, setSubjectTagFilter] = useState("");
  const [topicTagFilter, setTopicTagFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const uniqueCourseTags = [...new Set(videos.map(v => v.courseTag).filter(Boolean))];
  const uniqueSubjectTags = [...new Set(videos.map(v => v.subjectTag).filter(Boolean))];
  const uniqueTopicTags = [...new Set(videos.map(v => v.topicTag).filter(Boolean))];

  const filteredVideosList = videos.filter((video) => {
    const matchesCourse = !courseTagFilter || video.courseTag === courseTagFilter;
    const matchesSubject = !subjectTagFilter || video.subjectTag === subjectTagFilter;
    const matchesTopic = !topicTagFilter || video.topicTag === topicTagFilter;
    const matchesSearch = !searchQuery || (video.fileName && video.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCourse && matchesSubject && matchesTopic && matchesSearch;
  });

  const fetchVideos = async () => {
    try {
      const response = await getVideos(auth.organizationId);
      setVideos(response || []);
    } catch (err) {
      console.error("Error fetching videos:", err);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await getImages(auth.organizationId);
      setImages(response || []);
    } catch (err) {
      console.error("Error fetching images:", err);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchImages();
  }, [auth.organizationId]);

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  return (
    <div>
      {/* Toggle Buttons */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("videos")}
          className={`px-4 py-2 rounded ${
            activeTab === "videos"
              ? "bg-primary text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          Videos
        </button>
        <button
          onClick={() => setActiveTab("images")}
          className={`px-4 py-2 rounded ${
            activeTab === "images"
              ? "bg-primary text-white"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          Images
        </button>
      </div>

      {/* Media List */}
      {activeTab === "videos" ? (
        videos.length === 0 ? (
          <p className="text-gray-600">No videos uploaded yet.</p>
        ) : (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-150 mb-4 animate-fade-in">
              {/* Search Box */}
              <div className="flex flex-col gap-1">
                <label className="text-xxs font-bold text-gray-500 uppercase tracking-wider">Search Videos</label>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="brand-input bg-white text-xs border p-2 rounded"
                />
              </div>

              {/* Course Tag Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-xxs font-bold text-gray-500 uppercase tracking-wider">Course Tag</label>
                <select
                  value={courseTagFilter}
                  onChange={(e) => setCourseTagFilter(e.target.value)}
                  className="brand-input bg-white text-xs border p-2 rounded"
                >
                  <option value="">All Courses</option>
                  {uniqueCourseTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>

              {/* Subject Tag Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-xxs font-bold text-gray-500 uppercase tracking-wider">Subject Tag</label>
                <select
                  value={subjectTagFilter}
                  onChange={(e) => setSubjectTagFilter(e.target.value)}
                  className="brand-input bg-white text-xs border p-2 rounded"
                >
                  <option value="">All Subjects</option>
                  {uniqueSubjectTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>

              {/* Topic Tag Dropdown */}
              <div className="flex flex-col gap-1">
                <label className="text-xxs font-bold text-gray-500 uppercase tracking-wider">Topic Tag</label>
                <select
                  value={topicTagFilter}
                  onChange={(e) => setTopicTagFilter(e.target.value)}
                  className="brand-input bg-white text-xs border p-2 rounded"
                >
                  <option value="">All Topics</option>
                  {uniqueTopicTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredVideosList.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">No videos match the selected filters.</p>
            ) : (
              <div className="max-h-[300px] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredVideosList.map((video) => (
                    <div
                      key={video.id}
                      className="border rounded-lg bg-white shadow-sm overflow-hidden p-3 flex flex-col justify-between hover:border-purple-200 transition-all"
                    >
                      <div>
                        <h3 className="font-semibold text-xs truncate mb-2" title={video.fileName}>
                          {video.fileName}
                        </h3>
                        {/* Show Tags if available */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {video.courseTag && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary/5 text-primary border border-primary/10/40">
                              {video.courseTag}
                            </span>
                          )}
                          {video.subjectTag && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100/40">
                              {video.subjectTag}
                            </span>
                          )}
                          {video.topicTag && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100/40">
                              {video.topicTag}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelect(video.url, "video")}
                        className="brand-btn-primary py-1.5 text-xs text-center w-full"
                      >
                        Select Video
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      ) : images.length === 0 ? (
        <p className="text-gray-600">No images uploaded yet.</p>
      ) : (
        <div className="max-h-[400px] overflow-y-auto pr-2">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((image) => (
              <div
                key={image.id}
                className="border rounded-lg shadow-md overflow-hidden relative"
              >
                <img
                  src={image.url}
                  alt={image.fileName}
                  className="w-20 h-20 object-cover"
                />
                <div className="p-4 flex justify-between items-center">
                  <h3 className="font-semibold text-sm truncate">
                    {image.fileName}
                  </h3>
                  <button
                    type="button" // ⬅️ add this
                    onClick={() => onSelect(image.url, "image")}
                    className="px-2 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
                  >
                    Select Image
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SmallMediaLibrary;
