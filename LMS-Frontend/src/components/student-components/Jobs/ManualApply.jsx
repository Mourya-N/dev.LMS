import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, FileText, Upload, AlertCircle, CheckCircle,
  Briefcase, GraduationCap, Info, HelpCircle, User, Shield
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import * as JobService from "../../../services/JobService";

export default function ManualApply() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;

  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Stepper state: 0 (Resume) -> 1 (Info) -> 2 (Experience) -> 3 (Questions) -> 4 (Disclosures) -> 5 (Review)
  const [currentStep, setCurrentStep] = useState(0);

  // Form Fields State
  // Step 0: Resume
  const [resumeFile, setResumeFile] = useState(null);

  // Step 1: My Information
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("India");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [skills, setSkills] = useState("");

  // Step 2: Experience & Education
  // Work Experience
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [expFrom, setExpFrom] = useState("");
  const [expTo, setExpTo] = useState("");
  const [currentlyWorkHere, setCurrentlyWorkHere] = useState(false);
  const [expDescription, setExpDescription] = useState("");
  
  // Education
  const [school, setSchool] = useState("");
  const [degree, setDegree] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [gradYear, setGradYear] = useState("");

  // Step 3: Application Questions
  const [authorized, setAuthorized] = useState(""); // "Yes" | "No"
  const [sponsorship, setSponsorship] = useState(""); // "Yes" | "No"

  // Step 4: Voluntary Disclosures
  const [gender, setGender] = useState(""); // "Male" | "Female" | "Decline"
  const [disability, setDisability] = useState(""); // "Yes" | "No" | "Decline"
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (id) {
      loadJobDetails();
    }
  }, [id]);

  useEffect(() => {
    if (studentAuth) {
      setName(studentAuth.name || "");
      setEmail(studentAuth.email || "");
    }
  }, [studentAuth]);

  const loadJobDetails = async () => {
    try {
      setLoadingJob(true);
      const res = await JobService.getJobById(id);
      setJob(res.data);
    } catch (err) {
      console.error("Error loading job details:", err);
      setError("Failed to load job details. Please try again.");
    } finally {
      setLoadingJob(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Only PDF files are allowed.");
        setResumeFile(null);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be under 10MB.");
        setResumeFile(null);
        return;
      }
      setError("");
      setResumeFile(file);
    }
  };

  const validateStep = () => {
    setError("");
    switch (currentStep) {
      case 0:
        if (!resumeFile) {
          setError("Please upload your resume PDF.");
          return false;
        }
        break;
      case 1:
        if (!name.trim()) {
          setError("Full Name is required.");
          return false;
        }
        if (!email.trim()) {
          setError("Email Address is required.");
          return false;
        }
        if (!phone.trim()) {
          setError("Phone Number is required.");
          return false;
        }
        if (!city.trim() || !country.trim()) {
          setError("City and Country are required under address details.");
          return false;
        }
        break;
      case 3:
        if (!authorized) {
          setError("Please answer the work authorization question.");
          return false;
        }
        if (!sponsorship) {
          setError("Please answer the sponsorship question.");
          return false;
        }
        break;
      case 4:
        if (!consent) {
          setError("You must consent to the collection and processing of your details.");
          return false;
        }
        break;
      default:
        break;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setError("");
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentId) {
      setError("User session not found. Please log in again.");
      return;
    }
    if (!validateStep()) return;

    try {
      setSubmitting(true);
      setError("");

      // Parse skills: split by comma, trim whitespace, and filter out empty strings
      const parsedSkills = skills
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      // Create a beautifully formatted notes string summarizing the manual application sections
      const formattedNote = `--- MANUAL APPLICATION WIZARD DETAILS ---

ADDRESS DETAILS:
Address Line 1: ${addressLine1 || "N/A"}
City: ${city}
State: ${state || "N/A"}
Postal Code: ${postalCode || "N/A"}
Country: ${country}

WORK EXPERIENCE:
${company ? `- ${jobTitle || "Job Title"} at ${company} (${location || "Location"})
  Duration: ${expFrom || "N/A"} to ${currentlyWorkHere ? "Present" : expTo || "N/A"}
  Description: ${expDescription || "N/A"}` : "No work experience entered."}

EDUCATION DETAILS:
${school ? `- ${school}
  Degree: ${degree || "N/A"} in ${fieldOfStudy || "N/A"}
  Graduation Year: ${gradYear || "N/A"}` : "No education details entered."}

APPLICATION QUESTIONS:
- Legally authorized to work: ${authorized}
- Requires visa sponsorship: ${sponsorship}

VOLUNTARY DISCLOSURES:
- Gender: ${gender || "Decline to State"}
- Disability Status: ${disability || "Decline to State"}
- Consent to Data Processing: Yes`;

      const applicantDto = {
        name,
        email,
        phone,
        linkedin: linkedin.trim() || null,
        skills: parsedSkills.length > 0 ? parsedSkills : ["React", "Node.js"],
        note: formattedNote
      };

      await JobService.applyForJob(id, studentId, applicantDto, resumeFile);
      setSuccess(true);
      
      setTimeout(() => {
        navigate(`/student/jobs/${id}`);
      }, 2000);
    } catch (err) {
      console.error("Error submitting manual application:", err);
      setError(err.response?.data?.message || "Failed to submit application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="flex justify-center items-center h-64 bg-transparent min-h-screen">
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading job description...</p>
      </div>
    );
  }

  const stepsList = [
    { label: "Resume", icon: <FileText size={16} /> },
    { label: "Information", icon: <User size={16} /> },
    { label: "Experience", icon: <Briefcase size={16} /> },
    { label: "Questions", icon: <HelpCircle size={16} /> },
    { label: "Disclosures", icon: <Shield size={16} /> },
    { label: "Review", icon: <CheckCircle size={16} /> }
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Back link */}
      <button
        onClick={() => navigate(`/student/jobs/${id}`)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6 transition"
      >
        <ArrowLeft size={16} /> Back to Job Details
      </button>

      {/* Main Container */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        {/* Banner header */}
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-6 text-white">
          <p className="text-xs text-indigo-100 font-semibold uppercase tracking-wider mb-1">
            Manual Application Form
          </p>
          <h1 className="text-2xl font-bold">{job?.title}</h1>
          <p className="text-sm text-indigo-100 mt-1">{job?.company} • {job?.location}</p>
        </div>

        {/* Stepper Wizard Indicator */}
        <div className="border-b border-gray-100 bg-gray-50/50 px-8 py-4">
          <div className="flex items-center justify-between">
            {stepsList.map((step, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border ${
                    currentStep === idx
                      ? "bg-primary/90 text-white border-violet-600 shadow-sm"
                      : currentStep > idx
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : "bg-white text-gray-400 border-gray-200"
                  }`}
                >
                  {currentStep > idx ? "✓" : idx + 1}
                </div>
                <span
                  className={`text-xs font-medium hidden md:inline ${
                    currentStep === idx ? "text-primary font-bold" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
                {idx < stepsList.length - 1 && (
                  <div className="w-6 border-b border-gray-200 hidden md:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Body */}
        <div className="p-8">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg flex items-start gap-3 mb-6">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg flex items-start gap-3 mb-6">
              <CheckCircle className="text-green-500 shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-green-700">
                Application submitted successfully! Redirecting you...
              </p>
            </div>
          )}

          {/* STEP 0: RESUME UPLOAD */}
          {currentStep === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Resume Upload</h2>
                <p className="text-xs text-gray-400">Please provide your resume PDF. This will be visible to hiring managers.</p>
              </div>
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center hover:border-violet-400 transition cursor-pointer relative bg-gray-50/50">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-primary/5 flex items-center justify-center text-violet-500">
                    <Upload size={24} />
                  </div>
                  <p className="text-sm font-semibold text-gray-700">
                    {resumeFile ? resumeFile.name : "Drag & drop or click to upload resume"}
                  </p>
                  <p className="text-xs text-gray-400">PDF format only (Max 10MB)</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: MY INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">My Information</h2>
                <p className="text-xs text-gray-400">Provide your contact info and professional details.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-sm font-bold text-gray-800 mb-4">Address Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Address Line 1</label>
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">State / Province</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Country *</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Skills</label>
                <span className="text-xxs text-gray-400 block mb-2">Separate skills with commas (e.g. Java, Python, SQL)</span>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="React, CSS, SQL"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 2: EXPERIENCE & EDUCATION */}
          {currentStep === 2 && (
            <div className="space-y-8">
              {/* Experience Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Briefcase size={18} className="text-violet-500" />
                  <h2 className="text-base font-bold text-gray-900">Work Experience</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Job Title</label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Full Stack Developer Intern"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Company</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Google"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bengaluru, India"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div className="flex items-end mb-1">
                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentlyWorkHere}
                        onChange={(e) => setCurrentlyWorkHere(e.target.checked)}
                        className="rounded text-primary focus:ring-violet-500 w-4.5 h-4.5"
                      />
                      I currently work here
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">From (Month/Year)</label>
                    <input
                      type="text"
                      value={expFrom}
                      onChange={(e) => setExpFrom(e.target.value)}
                      placeholder="e.g. Jan 2024"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  {!currentlyWorkHere && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">To (Month/Year)</label>
                      <input
                        type="text"
                        value={expTo}
                        onChange={(e) => setExpTo(e.target.value)}
                        placeholder="e.g. Dec 2024"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                      />
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Role Description</label>
                    <textarea
                      value={expDescription}
                      onChange={(e) => setExpDescription(e.target.value)}
                      placeholder="Describe your responsibilities and achievements..."
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm min-h-24"
                    />
                  </div>
                </div>
              </div>

              {/* Education Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <GraduationCap size={18} className="text-violet-500" />
                  <h2 className="text-base font-bold text-gray-900">Education</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">School / University</label>
                    <input
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="e.g. SKIT University"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Degree</label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="e.g. Bachelor of Engineering"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Field of Study</label>
                    <input
                      type="text"
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                      placeholder="e.g. Computer Science & Engineering"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Graduation Year</label>
                    <input
                      type="text"
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      placeholder="e.g. 2026"
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: APPLICATION QUESTIONS */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Application Questions</h2>
                <p className="text-xs text-gray-400">Please answer the questions below.</p>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
                  <p className="text-sm font-semibold text-gray-800 mb-3">
                    Are you legally authorized to work in the country where this job is located? *
                  </p>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="authorized"
                        value="Yes"
                        checked={authorized === "Yes"}
                        onChange={() => setAuthorized("Yes")}
                        className="text-primary focus:ring-violet-500 w-4 h-4"
                      />
                      Yes
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="authorized"
                        value="No"
                        checked={authorized === "No"}
                        onChange={() => setAuthorized("No")}
                        className="text-primary focus:ring-violet-500 w-4 h-4"
                      />
                      No
                    </label>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5">
                  <p className="text-sm font-semibold text-gray-800 mb-3">
                    Will you now or in the future require sponsorship for an employment visa (e.g. H1B, work permit)? *
                  </p>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="sponsorship"
                        value="Yes"
                        checked={sponsorship === "Yes"}
                        onChange={() => setSponsorship("Yes")}
                        className="text-primary focus:ring-violet-500 w-4 h-4"
                      />
                      Yes
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="sponsorship"
                        value="No"
                        checked={sponsorship === "No"}
                        onChange={() => setSponsorship("No")}
                        className="text-primary focus:ring-violet-500 w-4 h-4"
                      />
                      No
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: VOLUNTARY DISCLOSURES */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Voluntary Disclosures</h2>
                <p className="text-xs text-gray-400">We values diversity. The answers below are voluntary and will not impact hiring decisions.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Gender Selection</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    <option value="">Decline to state</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Disability Status</label>
                  <select
                    value={disability}
                    onChange={(e) => setDisability(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white"
                  >
                    <option value="">Decline to state</option>
                    <option value="Yes">Yes, I have a disability (or previously had a disability)</option>
                    <option value="No">No, I do not have a disability</option>
                  </select>
                </div>

                {/* Consent Checkbox */}
                <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 flex gap-3 items-start mt-4">
                  <input
                    type="checkbox"
                    id="consent"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="rounded text-primary focus:ring-violet-500 w-4.5 h-4.5 mt-0.5"
                  />
                  <label htmlFor="consent" className="text-xs text-violet-800 leading-relaxed cursor-pointer font-medium">
                    I acknowledge that I have read the Candidate Data Privacy Policy and consent to the collection, 
                    processing, and storage of my personal data (including voluntary diversity disclosures) for this 
                    job application. *
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW APPLICATION */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Review Application</h2>
                <p className="text-xs text-gray-400">Review your information before submitting.</p>
              </div>

              {/* Data display blocks */}
              <div className="space-y-4 text-sm">
                <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
                  <h3 className="font-bold text-gray-800 border-b border-gray-200/60 pb-1.5 mb-2.5">Attached Resume</h3>
                  <p className="text-gray-600 text-sm">📄 {resumeFile?.name}</p>
                </div>

                <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
                  <h3 className="font-bold text-gray-800 border-b border-gray-200/60 pb-1.5 mb-2.5">Personal & Contact Info</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                    <p><span className="font-semibold text-gray-700">Name:</span> {name}</p>
                    <p><span className="font-semibold text-gray-700">Email:</span> {email}</p>
                    <p><span className="font-semibold text-gray-700">Phone:</span> {phone}</p>
                    <p><span className="font-semibold text-gray-700">LinkedIn:</span> {linkedin || "N/A"}</p>
                    <p className="col-span-2">
                      <span className="font-semibold text-gray-700">Address:</span> {addressLine1 ? `${addressLine1}, ` : ""}{city}, {state ? `${state}, ` : ""}{postalCode ? `${postalCode}, ` : ""}{country}
                    </p>
                    <p className="col-span-2">
                      <span className="font-semibold text-gray-700">Skills:</span> {skills || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
                  <h3 className="font-bold text-gray-800 border-b border-gray-200/60 pb-1.5 mb-2.5">Experience & Education</h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <div>
                      <h4 className="font-semibold text-gray-700 text-xs uppercase tracking-wider mb-1.5">Work Experience</h4>
                      {company ? (
                        <div className="pl-3 border-l-2 border-gray-200">
                          <p className="font-bold text-gray-800">{jobTitle}</p>
                          <p>{company} • {location}</p>
                          <p className="text-xs text-gray-400">{expFrom} - {currentlyWorkHere ? "Present" : expTo}</p>
                          <p className="text-xs italic mt-1">{expDescription}</p>
                        </div>
                      ) : (
                        <p className="italic text-gray-400">None provided</p>
                      )}
                    </div>
                    <div className="pt-2">
                      <h4 className="font-semibold text-gray-700 text-xs uppercase tracking-wider mb-1.5">Education</h4>
                      {school ? (
                        <div className="pl-3 border-l-2 border-gray-200">
                          <p className="font-bold text-gray-800">{school}</p>
                          <p>{degree} in {fieldOfStudy}</p>
                          <p className="text-xs text-gray-400">Graduation Year: {gradYear}</p>
                        </div>
                      ) : (
                        <p className="italic text-gray-400">None provided</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
                  <h3 className="font-bold text-gray-800 border-b border-gray-200/60 pb-1.5 mb-2.5">Application Questions</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><span className="font-semibold text-gray-700">Authorized to work:</span> {authorized}</p>
                    <p><span className="font-semibold text-gray-700">Requires visa sponsorship:</span> {sponsorship}</p>
                  </div>
                </div>

                <div className="border border-gray-100 rounded-2xl p-5 bg-gray-50/50">
                  <h3 className="font-bold text-gray-800 border-b border-gray-200/60 pb-1.5 mb-2.5">Voluntary Disclosures</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><span className="font-semibold text-gray-700">Gender:</span> {gender || "Decline to State"}</p>
                    <p><span className="font-semibold text-gray-700">Disability Status:</span> {disability || "Decline to State"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-100 mt-8">
            <button
              type="button"
              onClick={currentStep === 0 ? () => navigate(`/student/jobs/${id}`) : prevStep}
              className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition font-semibold text-sm flex items-center gap-1"
            >
              <ArrowLeft size={16} /> Back
            </button>

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2.5 bg-primary/90 hover:bg-violet-700 text-white rounded-xl transition font-semibold text-sm flex items-center gap-1.5"
              >
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || success}
                className="px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl transition font-semibold text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileText size={16} />
                {submitting ? "Submitting Application..." : "Submit Application"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
