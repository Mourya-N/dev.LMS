import { useNavigate } from 'react-router-dom';
import { Globe, Lock, Building2 } from 'lucide-react';
import defaultCourseImage from "../../assets/new-course-default-img.jpg";

function CourseCard({ image, title, subtitle, id, isPublished, visibility }) {

  const navigate = useNavigate();

  function handleClick() {
    navigate(`/superadmin/courses/${id}`);
  }

  // Visibility badge colors and icons
  const getVisibilityConfig = (vis) => {
    switch(vis?.toUpperCase()) {
      case 'PUBLIC':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: Globe, label: 'Public' };
      case 'PRIVATE':
        return { bg: 'bg-orange-100', text: 'text-orange-700', icon: Lock, label: 'Private' };
      case 'ORGANIZATION_ONLY':
        return { bg: 'bg-purple-100', text: 'text-purple-700', icon: Building2, label: 'Org Only' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', icon: Globe, label: 'Unknown' };
    }
  };

  const visConfig = getVisibilityConfig(visibility);
  const VisibilityIcon = visConfig.icon;
  const imageSrc = image?.trim() ? image : defaultCourseImage;

  return (
    <div onClick={handleClick} className="bg-white rounded-xl cursor-pointer shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image Container with Ribbon */}
      <div className="relative overflow-hidden rounded-t-xl">
        <img
          className="w-full h-[160px] object-fill"
          src={imageSrc}
          alt={title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultCourseImage;
          }}
        />
        
        {/* Ribbon Badge - Publication Status */}
        <div className="absolute top-0 right-0 w-32 h-32 overflow-hidden">
          <div
            className={`absolute top-2 right-[-35px] w-48 py-1 px-8 text-white text-xs font-bold text-end transform rotate-45 ${
              isPublished ? 'bg-green-500' : 'bg-red-500'
            }`}
            style={{
              boxShadow: isPublished ? '0 2px 5px rgba(34, 197, 94, 0.3)' : '0 2px 5px rgba(239, 68, 68, 0.3)',
            }}
          >
            {isPublished ? 'PUBLISHED' : 'UNPUBLISHED'}
          </div>
        </div>
      </div>

      {/* Text Content */}
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
        <p className="text-xs text-gray-500 mb-3">{subtitle}</p>
        
        {/* Visibility Badge */}
        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${visConfig.bg}`}>
          <VisibilityIcon size={14} className={visConfig.text} />
          <span className={`text-xs font-semibold ${visConfig.text}`}>{visConfig.label}</span>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;
