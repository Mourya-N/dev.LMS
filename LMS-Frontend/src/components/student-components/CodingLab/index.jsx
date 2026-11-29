import { Routes, Route } from "react-router-dom";
import { CodingLabHome } from "./CodingLabHome";
import { FilteredProblemList } from "./FilteredProblemList";
import { SolveViewEnhanced } from "./SolveViewEnhanced";
import { StudentLabsPage } from "./StudentLabsPage";
import { LabProblemList } from "./LabProblemList";
import { PracticeIDE } from "./PracticeIDE";

export default function CodingLab() {
    return (
        <Routes>
            <Route path="/" element={<CodingLabHome />} />
            <Route path="problems" element={<FilteredProblemList />} />
            <Route path="problems/:id" element={<SolveViewEnhanced />} />
            <Route path="labs" element={<StudentLabsPage />} />
            <Route path="labs/:labId/problems" element={<LabProblemList />} />
            {/* Free-form Practice IDE — no problem context required */}
            <Route path="practice" element={<PracticeIDE />} />
        </Routes>
    );
}