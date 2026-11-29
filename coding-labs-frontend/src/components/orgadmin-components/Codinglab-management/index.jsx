import { Routes, Route } from "react-router-dom";
import { DashboardPage } from "./DashboardPage";
import { ProblemsPage } from "./ProblemsPage";
import { ProblemEditorPage } from "./ProblemEditorPage";
import { LabsPage } from "./LabsPage";
import { LabEditorPage } from "./LabEditorPage";
import { AnalyticsPage } from "./AnalyticsPage";
import { StudentPerformancePage } from "./StudentPerformancePage";
import { StudentDetailsPage } from "./StudentDetailsPage";

export default function CodingLabAdmin() {
    return (
        <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="problems" element={<ProblemsPage />} />
            <Route path="problems/new" element={<ProblemEditorPage />} />
            <Route path="problems/:problemId/edit" element={<ProblemEditorPage />} />
            <Route path="labs" element={<LabsPage />} />
            <Route path="labs/new" element={<LabEditorPage />} />
            <Route path="labs/:labId/edit" element={<LabEditorPage />} />
            <Route path="performance" element={<StudentPerformancePage />} />
            <Route path="performance/:studentId" element={<StudentDetailsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
        </Routes>
    );
}