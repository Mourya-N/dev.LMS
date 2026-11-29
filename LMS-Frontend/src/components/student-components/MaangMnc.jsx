import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { getContents, getSections } from "../../services/StudentService";
import MaangSectionCardStudent from "./MaangSectionCardStudent";
import { Award } from "lucide-react";

function MaangMnc() {
  const cId = "course123";
  const { studentAuth } = useAuth();

  console.log(studentAuth.organizationId);

  const [sections, setSections] = useState([]);
  const [contents, setContents] = useState([]);

  useEffect(() => {
    fetchSections();
    fetchContents();
  }, [cId]);

  const fetchSections = async () => {
    try {
      const response = await getSections(cId);
      setSections(response.data);
    } catch (error) {
      console.error("Error fetching sections:", error);
    }
  };

  const fetchContents = async () => {
    try {
      const response = await getContents(cId);
      setContents(response.data);
    } catch (error) {
      console.error("Error fetching contents:", error);
    }
  };

  return (
    <div className="py-6 px-4 sm:px-6 md:px-8 lg:px-10 bg-transparent w-full">
      <PageHeader
        title="MAANG+MNC Paper Bank"
        subtitle="Prepare with standard interview patterns and questions from top tech companies"
        icon={Award}
      />

      <div className="space-y-6">
        {sections.map((section) => (
          <MaangSectionCardStudent
            key={section.id}
            section={section}
            contents={contents
              .filter((c) => c.sectionId === section.id)
              .sort((a, b) => {
                const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
                const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
                if (seqA !== seqB) return seqA - seqB;
                return Number(a.id) - Number(b.id);
              })
            }
          />
        ))}
      </div>
    </div>
  );
}

export default MaangMnc;
