import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MobileHeader from "@/components/MobileHeader";

const TABS = ["Create Electives", "View Electives"];



const AdminElectivesManagement = () => {

  // Staff list for dropdown
  const [staffList, setStaffList] = useState([]);
  useEffect(() => {
    // Fetch staff from supabase
    (async () => {
      try {
        const { data, error } = await (window as any).supabase
          .from("faculty")
          .select("id, full_name");
        if (!error && data) setStaffList(data);
      } catch {}
    })();
  }, []);

  // Elective creation state
  const [electiveName, setElectiveName] = useState("");
  const [numSubElectives, setNumSubElectives] = useState(1);
  const [subElectives, setSubElectives] = useState([
    { name: "", code: "", seatCount: "", staff: "" },
  ]);
  // All electives created (simulate DB)
  const [electives, setElectives] = useState([]);
  // Students per elective (simulate DB)
  const [students, setStudents] = useState([]);
  // For viewing
  const [selectedElectiveIdx, setSelectedElectiveIdx] = useState(0);

  // Update sub-electives array when numSubElectives changes
  useEffect(() => {
    setSubElectives((prev) => {
      const arr = [...prev];
      if (numSubElectives > arr.length) {
        for (let i = arr.length; i < numSubElectives; i++) {
          arr.push({ name: "", code: "", seatCount: "", staff: "" });
        }
      } else if (numSubElectives < arr.length) {
        arr.length = numSubElectives;
      }
      return arr;
    });
  }, [numSubElectives]);

  // Handle sub-elective field changes
  const handleSubElectiveChange = (idx, field, value) => {
    setSubElectives((prev) => {
      const updated = [...prev];
      updated[idx][field] = value;
      return updated;
    });
  };

  // Create elective handler
  const handleCreateElective = (e) => {
    e.preventDefault();
    const newElective = {
      name: electiveName,
      subElectives: subElectives.map(s => ({ ...s })),
    };
    setElectives(prev => [...prev, newElective]);
    // Optionally, create mock students for demo
    setStudents(prev => [
      ...prev,
      ...Array.from({ length: 5 }).map((_, i) => ({
        id: `${electives.length}-${i}`,
        name: `Student ${i + 1}`,
        reg: `REG${i + 1}`,
        dept: "CSE",
        section: "A",
        electiveIdx: electives.length,
        subElectiveIdx: 0,
      })),
    ]);
    setElectiveName("");
    setNumSubElectives(1);
    setSubElectives([{ name: "", code: "", seatCount: "", staff: "" }]);
  };

  // Float poll handler
  const handleFloat = () => {
    alert("Poll floated! Announcement sent to all students.");
  };

  // Change student's sub-elective
  const handleChangeStudentElective = (stuId, newSubIdx) => {
    setStudents(prev => prev.map(s => s.id === stuId ? { ...s, subElectiveIdx: Number(newSubIdx) } : s));
  };

  // Download Excel (placeholder)
  const handleDownloadExcel = () => {
    alert("Excel download not implemented in this demo.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="Electives Management" />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Electives Column */}
          <Card className="p-6">
            <div className="font-bold text-lg mb-4">Create Electives</div>
            <form className="space-y-4" onSubmit={handleCreateElective}>
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="electiveName">Elective Name</label>
                <input
                  id="electiveName"
                  type="text"
                  className="border rounded w-full p-2"
                  placeholder="Enter elective name"
                  value={electiveName}
                  onChange={e => setElectiveName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="subElectives">Number of Sub-Electives</label>
                <input
                  id="subElectives"
                  type="number"
                  min="1"
                  className="border rounded w-full p-2"
                  placeholder="Enter number of sub-electives"
                  value={numSubElectives}
                  onChange={e => setNumSubElectives(Number(e.target.value) || 1)}
                  required
                />
              </div>
              <div className="space-y-2">
                {subElectives.map((sub, idx) => (
                  <div key={idx} className="border rounded p-3 bg-gray-50">
                    <div className="font-semibold mb-2">Sub-Elective {idx + 1}</div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      <input
                        type="text"
                        className="border rounded p-2"
                        placeholder="Sub-Elective Name"
                        value={sub.name}
                        onChange={e => handleSubElectiveChange(idx, "name", e.target.value)}
                        required
                      />
                      <input
                        type="text"
                        className="border rounded p-2"
                        placeholder="Code"
                        value={sub.code}
                        onChange={e => handleSubElectiveChange(idx, "code", e.target.value)}
                        required
                      />
                      <input
                        type="number"
                        min="1"
                        className="border rounded p-2"
                        placeholder="Seat Count"
                        value={sub.seatCount}
                        onChange={e => handleSubElectiveChange(idx, "seatCount", e.target.value)}
                        required
                      />
                      
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Elective</Button>
                <Button type="button" variant="outline" onClick={handleFloat}>Float Poll</Button>
              </div>
            </form>
          </Card>
          {/* View Electives Column */}
          <Card className="p-6">
            <div className="font-bold text-lg mb-4">View Electives</div>
            <div className="mb-4">
              <select
                className="border rounded p-2 min-w-[220px]"
                value={selectedElectiveIdx}
                onChange={e => setSelectedElectiveIdx(Number(e.target.value))}
              >
                {electives.map((el, idx) => (
                  <option key={idx} value={idx}>{el.name}</option>
                ))}
              </select>
            </div>
            {electives[selectedElectiveIdx] ? (
              <>
                <div className="mb-2 font-semibold">Elective: {electives[selectedElectiveIdx].name}</div>
                <div className="mb-2">Sub-Electives:</div>
                <table className="min-w-full border text-sm bg-white mb-4">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-3 py-2">Name</th>
                      <th className="border px-3 py-2">Code</th>
                      <th className="border px-3 py-2">Assigned Staff</th>
                      <th className="border px-3 py-2">Seat Count</th>
                      <th className="border px-3 py-2"># Students</th>
                    </tr>
                  </thead>
                  <tbody>
                    {electives[selectedElectiveIdx].subElectives.map((sub, subIdx) => (
                      <tr key={subIdx}>
                        <td className="border px-3 py-2">{sub.name}</td>
                        <td className="border px-3 py-2">{sub.code}</td>
                        <td className="border px-3 py-2">{sub.staff}</td>
                        <td className="border px-3 py-2">{sub.seatCount}</td>
                        <td className="border px-3 py-2">{students.filter(s => s.electiveIdx === selectedElectiveIdx && s.subElectiveIdx === subIdx).length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mb-2 font-semibold">Student List</div>
                <table className="min-w-full border text-sm bg-white mb-2">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1">S. No</th>
                      <th className="border px-2 py-1">Name</th>
                      <th className="border px-2 py-1">Register Number</th>
                      <th className="border px-2 py-1">Department</th>
                      <th className="border px-2 py-1">Section</th>
                      <th className="border px-2 py-1">Change Course</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.filter(s => s.electiveIdx === selectedElectiveIdx).map((stu, idx) => (
                      <tr key={stu.id}>
                        <td className="border px-2 py-1">{idx + 1}</td>
                        <td className="border px-2 py-1">{stu.name}</td>
                        <td className="border px-2 py-1">{stu.reg}</td>
                        <td className="border px-2 py-1">{stu.dept}</td>
                        <td className="border px-2 py-1">{stu.section}</td>
                        <td className="border px-2 py-1">
                          <select
                            value={stu.subElectiveIdx}
                            onChange={e => handleChangeStudentElective(stu.id, e.target.value)}
                            className="border rounded p-1 min-w-[180px]"
                          >
                            {electives[selectedElectiveIdx].subElectives.map((sub, subIdx) => (
                              <option key={subIdx} value={subIdx}>{sub.name}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex justify-between items-center mt-2">
                  <div className="text-xs text-muted-foreground">Total Students: {students.filter(s => s.electiveIdx === selectedElectiveIdx).length}</div>
                  <Button size="sm" onClick={handleDownloadExcel}>Download Excel</Button>
                </div>
              </>
            ) : (
              <div className="text-muted-foreground">No elective selected.</div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminElectivesManagement;
