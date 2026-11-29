import React from 'react'

function CourseTags({ course }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
        Course Tags
      </h3>
      {course.tags?.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {course.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs px-3 py-1.5 rounded-xl cursor-pointer font-bold bg-primary/5 text-primary border border-primary/10/60 hover:bg-primary/10 hover:text-violet-750 transition duration-200"
            >
              #{tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400">No tags defined.</p>
      )}
    </div>
  )
}

export default CourseTags;
