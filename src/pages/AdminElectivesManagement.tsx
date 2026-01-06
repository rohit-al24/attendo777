import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MobileHeader from "@/components/MobileHeader";

const TABS = ["Create Electives", "View Electives"];

const MOCK_ELECTIVES = [
  { name: "BOML", code: "AMC1351", group: "Not assigned" },
  { name: "CAB", code: "CSC1357", group: "Not assigned" },
  { name: "CV", code: "AMC1350", group: "Not assigned" },
  { name: "DSAA", code: "MAA1501", group: "Not assigned" },
  { name: "DIA", code: "ADC1991", group: "Not assigned" },
  { name: "DMI", code: "CSC1999", group: "Not assigned" },
  { name: "EAG", code: "GAG1992", group: "Not assigned" },
  { name: "SP", code: "GAG1993", group: "Not assigned" },
  { name: "EP", code: "PHC1352", group: "Not assigned" },
  { name: "HRA", code: "HRC1991", group: "Not assigned" },
  { name: "MSA", code: "MSC1351", group: "Not assigned" },
  { name: "MIE", code: "MEC1361", group: "Not assigned" },
];

const MOCK_STUDENTS = [
  { id: 1, name: "AKSHAYA P", reg: "23031971743229010", dept: "AIBDS", elective: 1 },
  { id: 2, name: "AKSHAYA PRIYA T", reg: "23031971743229011", dept: "AIBDS", elective: 1 },
  { id: 3, name: "DHARSANIKA P", reg: "23031971743229012", dept: "AIBDS", elective: 1 },
  { id: 4, name: "HARESHMATH H B", reg: "23031971743229013", dept: "AIBDS", elective: 1 },
  { id: 5, name: "KAMALESH S", reg: "23031971743229093", dept: "AIBDS", elective: 1 },
  { id: 6, name: "KEERTHANA M", reg: "23031971743229094", dept: "AIBDS", elective: 1 },
  { id: 7, name: "LAVANYA A", reg: "23031971743229096", dept: "AIBDS", elective: 1 },
  { id: 8, name: "RESICA A", reg: "23031971743229099", dept: "AIBDS", elective: 1 },
];

const AdminElectivesManagement = () => {
  const [tab, setTab] = useState(1); // 0: Create, 1: View
  const [showModal, setShowModal] = useState(false);
  const [modalElective, setModalElective] = useState({});

  // For modal: which elective, which students
  const [selectedElective, setSelectedElective] = useState(1);
  const [studentChoices, setStudentChoices] = useState(MOCK_STUDENTS.map(s => s.elective));

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="Electives Management" />
      <main className="container mx-auto px-4 py-8 space-y-6">
        <Card className="p-6">
          <div className="flex border-b mb-4">
            {TABS.map((t, i) => (
              <button
                key={t}
                className={`px-6 py-2 font-semibold ${tab === i ? "border-b-2 border-primary text-primary" : "text-gray-500"}`}
                onClick={() => setTab(i)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === 1 && (
            <div>
              {/* Filters */}
              <div className="flex flex-wrap gap-2 mb-4">
                <select className="border rounded p-2 min-w-[160px]">
                  <option>All Departments</option>
                </select>
                <select className="border rounded p-2 min-w-[160px]">
                  <option>All Parent Subjects</option>
                </select>
                <select className="border rounded p-2 min-w-[120px]">
                  <option>All Groups</option>
                </select>
                <select className="border rounded p-2 min-w-[120px]">
                  <option>All Years</option>
                </select>
                <Button className="ml-auto">Export</Button>
              </div>
              {/* Electives Table */}
              <div className="bg-white rounded shadow p-4">
                <div className="font-bold mb-2">Open Electives I</div>
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm text-muted-foreground">Year 3 - Code</div>
                  <div className="text-sm text-muted-foreground">13 Electives</div>
                </div>
                <table className="min-w-full border text-sm bg-white">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-3 py-2">Elective</th>
                      <th className="border px-3 py-2">Code</th>
                      <th className="border px-3 py-2">Group / Staff</th>
                      <th className="border px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_ELECTIVES.map((el, idx) => (
                      <tr key={el.code}>
                        <td className="border px-3 py-2">{el.name}</td>
                        <td className="border px-3 py-2">{el.code}</td>
                        <td className="border px-3 py-2">{el.group}</td>
                        <td className="border px-3 py-2 text-center">
                          <Button size="sm" onClick={() => { setShowModal(true); setSelectedElective(idx); }}>List</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>
        {/* Modal for elective student list */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl p-6 relative">
              <div className="flex justify-between items-center mb-4">
                <div className="font-bold text-lg">{MOCK_ELECTIVES[selectedElective].name}</div>
                <Button size="sm" variant="ghost" onClick={() => setShowModal(false)}>✕</Button>
              </div>
              <div className="text-xs text-muted-foreground mb-2">CSC1357 - ALL - Year 3</div>
              <table className="min-w-full border text-sm bg-white mb-2">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1">S. No</th>
                    <th className="border px-2 py-1">Name</th>
                    <th className="border px-2 py-1">Register Number</th>
                    <th className="border px-2 py-1">Department</th>
                    <th className="border px-2 py-1">Change Course</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_STUDENTS.map((stu, idx) => (
                    <tr key={stu.id}>
                      <td className="border px-2 py-1">{idx + 1}</td>
                      <td className="border px-2 py-1">{stu.name}</td>
                      <td className="border px-2 py-1">{stu.reg}</td>
                      <td className="border px-2 py-1">{stu.dept}</td>
                      <td className="border px-2 py-1">
                        <select
                          value={studentChoices[idx]}
                          onChange={e => {
                            const arr = [...studentChoices];
                            arr[idx] = Number(e.target.value);
                            setStudentChoices(arr);
                          }}
                          className="border rounded p-1 min-w-[180px]"
                        >
                          <option value="">Select</option>
                          {MOCK_ELECTIVES.map((opt, i) => (
                            <option key={i} value={i}>{opt.name} ({opt.code})</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between items-center mt-2">
                <div className="text-xs text-muted-foreground">Total Students: {MOCK_STUDENTS.length}</div>
                <Button size="sm">Export</Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminElectivesManagement;
