import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";

const AdminViewElectives = () => {
  const [polls, setPolls] = useState<any[]>([]);
  const [selectedPoll, setSelectedPoll] = useState<any>(null);
  const [votes, setVotes] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    const { data } = await supabase
      .from("electives_poll")
      .select("*")
      .order("created_at", { ascending: false });
    setPolls(data || []);
  };

  const fetchVotesAndStudents = async (poll: any) => {
    setLoading(true);
    setSelectedPoll(poll);
    // Get all votes for this poll
    const { data: votesData } = await supabase
      .from("elective_votes")
      .select("*")
      .eq("poll_id", poll.id);
    setVotes(votesData || []);
    // Get all students who have voted (or all students if needed)
    const { data: studentsData } = await supabase
      .from("students")
      .select("id, name, register_number, department");
    setStudents(studentsData || []);
    setLoading(false);
  };

  const getStudentVote = (studentId: string) => {
    return votes.find(v => v.student_id === studentId)?.option ?? null;
  };

  const handleChangeElective = async (studentId: string, newOption: number) => {
    setSaving(studentId);
    // Upsert vote for this student and poll
    const existing = votes.find(v => v.student_id === studentId);
    if (existing) {
      await supabase
        .from("elective_votes")
        .update({ option: newOption })
        .eq("id", existing.id);
    } else {
      await supabase
        .from("elective_votes")
        .insert({ poll_id: selectedPoll.id, student_id: studentId, option: newOption });
    }
    // Refresh
    await fetchVotesAndStudents(selectedPoll);
    setSaving(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="View Electives" />
      <main className="container mx-auto px-4 py-8 space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-bold mb-2">Electives Management</h2>
          {/* Filters UI */}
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
            <select
              className="border rounded p-2 min-w-[220px]"
              value={selectedPoll?.id || ""}
              onChange={e => {
                const poll = polls.find(p => p.id === Number(e.target.value));
                if (poll) fetchVotesAndStudents(poll);
              }}
            >
              <option value="">-- Select Poll --</option>
              {polls.map(poll => (
                <option key={poll.id} value={poll.id}>
                  {poll.subject_code} - {poll.subject_name}
                </option>
              ))}
            </select>
            <Button className="ml-auto">Export</Button>
          </div>
        </Card>
        {selectedPoll && (
          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold mb-2">View Electives</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full border text-sm bg-white">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-3 py-2">S. No</th>
                    <th className="border px-3 py-2">Name</th>
                    <th className="border px-3 py-2">Register Number</th>
                    <th className="border px-3 py-2">Department</th>
                    <th cla
                    
                    
                    
                    
                    
                    
                    
                    
                    
                    
                    4\
                    ;
                    "grfgdf;rek;'k; vbvvvvvvvvvvvvvvvv\
          
                    
                    
                    ssName="border px-3 py-2">Change Course</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((stu, idx) => (
                    <tr key={stu.id} className="hover:bg-gray-50">
                      <td className="border px-3 py-2">{idx + 1}</td>
                      <td className="border px-3 py-2">{stu.name}</td>
                      <td className="border px-3 py-2">{stu.register_number}</td>
                      <td className="border px-3 py-2">{stu.department}</td>
                      <td className="border px-3 py-2">
                        <select
                          value={getStudentVote(stu.id) ?? ""}
                          onChange={e => handleChangeElective(stu.id, Number(e.target.value))}
                          disabled={saving === stu.id}
                          className="border rounded p-1 min-w-[180px]"
                        >
                          <option value="">Select</option>
                          {selectedPoll.options.map((opt: string, i: number) => (
                            <option key={i} value={i}>{opt}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-xs text-muted-foreground mt-2">Total Students: {students.length}</div>
            </div>
          </Card>
          
          '
          '

          
export default AdminViewElectives;
