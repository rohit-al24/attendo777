import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MobileHeader from "@/components/MobileHeader";

const AdminElectivePoll = () => {
  // Dummy staff list
  const staffList = [
    { id: "1", name: "Dr. Smith" },
    { id: "2", name: "Prof. Johnson" },
    { id: "3", name: "Ms. Lee" },
  ];

  // Create Elective State
  const [electiveName, setElectiveName] = useState("");
  const [numSubElectives, setNumSubElectives] = useState(1);
  const [subElectives, setSubElectives] = useState([
    { name: "", code: "", seatCount: "", staff: "" },
  ]);
  // All electives from DB
  const [electives, setElectives] = useState([]);
  // Sub-electives for selected elective
  const [subElectivesView, setSubElectivesView] = useState([]);
  // For viewing
  const [selectedElectiveIdx, setSelectedElectiveIdx] = useState(0);
  const [mode, setMode] = useState<'create' | 'view'>('create');
  const [showStudentList, setShowStudentList] = useState<number | null>(null);
  // Error for duplicate elective
  const [error, setError] = useState("");
  // Float modal state
  const [floatStep, setFloatStep] = useState<null | 'choose' | 'section' | 'dept' | 'all'>(null);
  const [floatTarget, setFloatTarget] = useState<null | 'section' | 'dept' | 'all'>(null);
  const [floatSections, setFloatSections] = useState<string[]>([]);
  const [floatDepts, setFloatDepts] = useState<string[]>([]);

  // Update sub-electives array when numSubElectives changes
  useEffect(() => {
    setSubElectives((prev) => {
      let arr = [...prev];
      if (numSubElectives > arr.length) {
        arr = arr.concat(Array.from({ length: numSubElectives - arr.length }, () => ({ name: "", code: "", seatCount: "", staff: "" })));
      } else if (numSubElectives < arr.length) {
        arr = arr.slice(0, numSubElectives);
      }
      return arr;
    });
  }, [numSubElectives]);

  // Fetch electives from DB for view (select only existing columns)
  useEffect(() => {
    const fetchElectives = async () => {
      const { data: electiveData } = await supabase.from('electives').select('id, name');
      setElectives(electiveData || []);
    };
    fetchElectives();
  }, []);

  // Fetch sub-electives for selected elective
  useEffect(() => {
    if (!electives[selectedElectiveIdx]) {
      setSubElectivesView([]);
      return;
    }
    const fetchSubElectives = async () => {
      const electiveId = electives[selectedElectiveIdx].id;
      const { data: subData } = await supabase
        .from('sub_electives')
        .select('id, name, code, seat_count')
        .eq('elective_id', electiveId);
      setSubElectivesView(subData || []);
    };
    fetchSubElectives();
  }, [selectedElectiveIdx, electives]);

  // Handle sub-elective field changes
  const handleSubElectiveChange = (idx, field, value) => {
    setSubElectives((prev) => {
      const updated = [...prev];
      updated[idx][field] = value;
      return updated;
    });
  };

  // Create elective handler
  const handleCreateElective = async (e) => {
    e.preventDefault();
    setError("");
    // Check for duplicate name in DB
    const { data: existing, error: dupError } = await supabase
      .from('electives')
      .select('id')
      .eq('name', electiveName.trim());
    if (dupError) {
      setError("Error checking for duplicates.");
      return;
    }
    if (existing && existing.length > 0) {
      setError("Elective name already exists!");
      return;
    }
    // Insert elective
    const { data: elective, error: electiveError } = await supabase
      .from('electives')
      .insert({ name: electiveName.trim() })
      .select()
      .single();
    if (electiveError || !elective) {
      setError("Failed to save elective.");
      return;
    }
    // Insert sub-electives
    for (const sub of subElectives) {
      await supabase.from('sub_electives').insert({
        elective_id: elective.id,
        name: sub.name,
        code: sub.code,
        seat_count: Number(sub.seatCount),
      });
    }
    // Optionally, fetch updated electives list here
    setElectiveName("");
    setNumSubElectives(1);
    setSubElectives([{ name: "", code: "", seatCount: "", staff: "" }]);
    // Optionally, refetch electives from DB
  };

  // Float poll handler
  const handleFloat = () => {
    setFloatStep('choose');
    setFloatTarget(null);
    setFloatSections([]);
    setFloatDepts([]);
  };

  // Final float action (simulate poll creation)
  const handleFinalFloat = () => {
    setFloatStep(null);
    setFloatTarget(null);
    setFloatSections([]);
    setFloatDepts([]);
    alert("Poll floated! Announcement sent to selected students.");
  };
  // Delete elective (admin only)
  const handleDeleteElective = async (idx) => {
    if (!electives[idx]) return;
    if (window.confirm("Are you sure you want to delete this elective?")) {
      const electiveId = electives[idx].id;
      // Delete from DB
      await supabase.from('electives').delete().eq('id', electiveId);
      // Refresh electives list
      const { data: electiveData } = await supabase.from('electives').select('id, name');
      setElectives(electiveData || []);
      setSelectedElectiveIdx(0);
      setSubElectivesView([]);
    }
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
        <div className="flex gap-4 mb-6">
          <Button variant={mode === 'create' ? 'default' : 'outline'} onClick={() => setMode('create')}>Create Electives</Button>
          <Button variant={mode === 'view' ? 'default' : 'outline'} onClick={() => setMode('view')}>View Electives</Button>
        </div>
        {mode === 'create' ? (
          <Card className="p-6 max-w-2xl mx-auto">
            <div className="font-bold text-lg mb-4">Create Electives</div>
            <form className="space-y-4" onSubmit={handleCreateElective}>
              {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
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
            {/* Float Elective Modal/Stepper */}
            {floatStep === 'choose' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                  <div className="font-bold mb-4">Float Elective - Target</div>
                  <div className="flex flex-col gap-3">
                    <Button onClick={() => { setFloatTarget('section'); setFloatStep('section'); }}>Section</Button>
                    <Button onClick={() => { setFloatTarget('dept'); setFloatStep('dept'); }}>Dept</Button>
                    <Button onClick={() => { setFloatTarget('all'); setFloatStep('all'); }}>All</Button>
                  </div>
                  <Button className="mt-4 w-full" variant="outline" onClick={() => setFloatStep(null)}>Cancel</Button>
                </div>
              </div>
            )}
            {floatStep === 'section' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                  <div className="font-bold mb-4">Select Sections</div>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[...'ABCDEFGHIJKL'].map(sec => (
                      <label key={sec} className="flex items-center gap-2">
                        <input type="checkbox" checked={floatSections.includes(sec)} onChange={e => {
                          setFloatSections(prev => e.target.checked ? [...prev, sec] : prev.filter(s => s !== sec));
                        }} />
                        {sec}
                      </label>
                    ))}
                  </div>
                  <Button className="w-full" onClick={handleFinalFloat} disabled={floatSections.length === 0}>Float</Button>
                  <Button className="mt-2 w-full" variant="outline" onClick={() => setFloatStep('choose')}>Back</Button>
                </div>
              </div>
            )}
            {floatStep === 'dept' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                  <div className="font-bold mb-4">Select Departments</div>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {['AIDS-A','AIDS-B','AIML','CIVIL','CSE-A','CSE-B','CSE-C','ECE-A','ECE-B','EEE','IT','MECH'].map(dept => (
                      <label key={dept} className="flex items-center gap-2">
                        <input type="checkbox" checked={floatDepts.includes(dept)} onChange={e => {
                          setFloatDepts(prev => e.target.checked ? [...prev, dept] : prev.filter(d => d !== dept));
                        }} />
                        {dept}
                      </label>
                    ))}
                  </div>
                  <Button className="w-full" onClick={handleFinalFloat} disabled={floatDepts.length === 0}>Float</Button>
                  <Button className="mt-2 w-full" variant="outline" onClick={() => setFloatStep('choose')}>Back</Button>
                </div>
              </div>
            )}
            {floatStep === 'all' && (
              <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
                  <div className="font-bold mb-4">Float to All</div>
                  <Button className="w-full" onClick={handleFinalFloat}>Float</Button>
                  <Button className="mt-2 w-full" variant="outline" onClick={() => setFloatStep('choose')}>Back</Button>
                </div>
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-6 max-w-4xl mx-auto">
            <div className="font-bold text-lg mb-4">View Electives</div>
            <div className="mb-4 flex gap-2 items-center">
              <select
                className="border rounded p-2 min-w-[220px]"
                value={selectedElectiveIdx}
                onChange={e => { setSelectedElectiveIdx(Number(e.target.value)); setShowStudentList(null); }}
              >
                {electives.map((el, idx) => (
                  <option key={el.id} value={idx}>{el.name}</option>
                ))}
              </select>
              <Button size="sm" variant="destructive" onClick={() => handleDeleteElective(selectedElectiveIdx)} disabled={electives.length === 0}>Delete Elective</Button>
              {electives[selectedElectiveIdx] && (
                <Button
                  size="sm"
                  variant={electives[selectedElectiveIdx].published ? 'outline' : 'default'}
                  onClick={async () => {
                    const elective = electives[selectedElectiveIdx];
                    const newPublished = !elective.published;
                    try {
                      await supabase.from('electives').update({ published: newPublished }).eq('id', elective.id);
                      // If floated, create announcement and an open poll (best-effort)
                      if (newPublished) {
                        try {
                          await supabase.from('announcements').insert({
                            title: `Elective floated: ${elective.name}`,
                            body: `The elective "${elective.name}" has been floated. Students can now vote for sub-electives.`,
                            created_at: new Date().toISOString(),
                          });
                        } catch (e) {
                          // ignore if announcements table doesn't exist
                        }
                        try {
                          // create an open poll for this elective if none exists
                          const { data: existingPoll } = await supabase
                            .from('elective_polls')
                            .select('id')
                            .eq('elective_id', elective.id)
                            .eq('is_open', true)
                            .limit(1);
                          if (!existingPoll || existingPoll.length === 0) {
                            await supabase.from('elective_polls').insert({ elective_id: elective.id });
                          }
                        } catch (e) {
                          // ignore if elective_polls table doesn't exist
                        }
                      }
                      // Refresh electives and sub-electives; prefer to fetch published, but fall back
                      let electiveData = null;
                      try {
                        const res = await supabase.from('electives').select('id, name, published');
                        electiveData = res.data;
                      } catch (e) {
                        const res = await supabase.from('electives').select('id, name');
                        electiveData = res.data;
                      }
                      setElectives(electiveData || []);
                      if (electiveData && electiveData.length > 0) {
                        setSelectedElectiveIdx(Math.min(selectedElectiveIdx, electiveData.length - 1));
                        const electiveId = electiveData[Math.min(selectedElectiveIdx, electiveData.length - 1)].id;
                        const { data: subData } = await supabase.from('sub_electives').select('id, name, code, seat_count').eq('elective_id', electiveId);
                        setSubElectivesView(subData || []);
                      }
                    } catch (err) {
                      console.error('Failed to toggle published:', err);
                      // ensure electives list is still visible even if update failed
                      const { data: electiveData } = await supabase.from('electives').select('id, name');
                      setElectives(electiveData || []);
                    }
                  }}
                >
                  {electives[selectedElectiveIdx].published ? 'UnFloat' : 'Float'}
                </Button>
              )}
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
                      <th className="border px-3 py-2">Seat Count</th>
                      <th className="border px-3 py-2"># Students</th>
                      <th className="border px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {subElectivesView.map((sub, subIdx) => (
                      <tr key={sub.id}>
                        <td className="border px-3 py-2">{sub.name}</td>
                        <td className="border px-3 py-2">{sub.code}</td>
                        <td className="border px-3 py-2">{sub.seat_count}</td>
                        <td className="border px-3 py-2">{/* TODO: Query student count for this sub-elective */}</td>
                        <td className="border px-3 py-2">
                          <Button size="sm" variant="outline" onClick={() => setShowStudentList(showStudentList === subIdx ? null : subIdx)}>
                            {showStudentList === subIdx ? 'Hide' : 'Show'} Students
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* TODO: Show student list for selected sub-elective from DB */}
              </>
            ) : (
              <div className="text-muted-foreground">No elective selected.</div>
            )}
          </Card>
        )}
      </main>
    </div>
  );
};

export default AdminElectivePoll;
