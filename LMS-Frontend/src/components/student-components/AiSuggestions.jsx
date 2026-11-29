// import React from "react";
// import aiImage from "../../assets/Group.svg";

// function AiSuggestions() {
//   return (
//     <div className="flex items-center font-inter gap-3 h-[304px] my-4 border px-4 border-[#B8B8B8] rounded-lg py-10">
//       <div>
//         <img src={aiImage} alt="" />
//       </div>
//       <div className="flex flex-col justify-between h-full py-6">
//         <div className="font inter">
//           <h3 className="font-bold">You’re behind on your course schedule.</h3>
//           <p className="mt-0.5">Improve consistency by setting aside daily study time.</p>
//         </div>
//         <button className="bg-primary w-1/3 py-4 px-5 text-xs text-white rounded-lg">Show Tips</button>
//       </div>
//     </div>
//   );
// }

// export default AiSuggestions;


import React from "react";
import aiImage from "../../assets/Group.svg";

function AiSuggestions() {
  return (
    <div className="font-inter my-4 bento-card lg:h-[280px]">
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center px-4 sm:px-6 py-5 lg:h-full">
        <div className="sm:col-span-2 flex justify-center">
          <img className="max-h-44 sm:max-h-52 object-contain" src={aiImage} alt="AI" />
        </div>
        <div className="sm:col-span-3 flex flex-col justify-between lg:h-full lg:py-6">
          <div>
            <h3 className="font-semibold text-slate-800 text-base sm:text-lg">
              You’re behind on your course schedule.
            </h3>
            <p className="mt-1 text-sm text-slate-500 font-medium">
              Improve consistency by setting aside daily study time.
            </p>
          </div>
          <button className="w-full sm:w-auto sm:min-w-[140px] py-2.5 px-5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer self-start">
            Show Tips
          </button>
        </div>
      </div>
    </div>
  );
}

export default AiSuggestions;


