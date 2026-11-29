import React from "react";
import college from "../../assets/college.jpg";
import edu4 from "../../assets/edu4.jpg";
import edu2 from "../../assets/edu2.jpg";
import edu3 from "../../assets/edu3.jpg";

function EveryKindOfEducator() {
  const features = [
    {
      title: "Colleges & Universities",
      image: college,
    },
    {
      title: "Skill Training Centers",
      image: edu2,
    },
    {
      title: "EdTech Startups",
      image: edu3,
    },
    {
      title: "Corporate Training",
      image: edu4,
    },
  ];

  return (
    <section className="py-20 px-6 sm:px-12 lg:px-20 bg-transparent font-inter">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            Perfect for Every Kind of Educator
          </h2>
          <p className="text-slate-500 text-sm sm:text-base font-semibold">
            Deploy White-labeled LMS across custom setups tailored to your students or team.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-default group"
            >
              <div className="overflow-hidden rounded-2xl aspect-video w-full mb-4">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />
              </div>
              <h3 className="text-base font-bold text-slate-800 text-center pb-2">
                {feature.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default EveryKindOfEducator;
