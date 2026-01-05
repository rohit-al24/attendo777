import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { supabase } from "@/integrations/supabase/client";

interface Result {
  id: string;
  b: string | null;
  roll_number: string;
  names: string;
  department?: string;
  internal: string | null;
  c1_a_cqi: string | null;
  c2_a_cqi: string | null;
  pt_1: string | null;
  pt_2: string | null;
  ssa_1: string | null;
  ssa_2: string | null;
  cia_1: string | null;
  cia_2: string | null;
  formative_1: string | null;
  formative_2: string | null;
  b_cqi_i: string | null;
  b_cqi_ii: string | null;
  ese_marks: string | null;
}

const StudentResults = () => {
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  // Get studentId from props, context, or session (example: from props)
  // const studentId = props.studentId;
  // Or from sessionStorage, context, or route params
  // Try to get studentId from sessionStorage, navigation state, or stored student object
  const location = useLocation();
  function isValidUUID(uuid: string | null): boolean {
    return !!uuid && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(uuid);
  }

  let studentId = sessionStorage.getItem('studentId');
  // Try navigation state
  if (!isValidUUID(studentId) && location.state && location.state.student && location.state.student.id) {
    studentId = location.state.student.id;
    if (isValidUUID(studentId)) sessionStorage.setItem('studentId', studentId);
  }
  // Try stored student object
  if (!isValidUUID(studentId)) {
    try {
      const studentObj = JSON.parse(sessionStorage.getItem('student') || '{}');
      if (studentObj && isValidUUID(studentObj.id)) {
        studentId = studentObj.id;
        sessionStorage.setItem('studentId', studentId);
      }
    } catch {}
  }

  useEffect(() => {
    if (!isValidUUID(studentId)) {
      setLoading(false);
      setResult(null);
      return;
    }
    async function fetchStudentResult() {
      console.log('Fetching result for studentId:', studentId);
      const { data, error } = await (supabase as any)
        .from('results')
        .select('*')
        .eq('student_id', studentId)
        .single();
      console.log('Supabase response:', { data, error });
      if (error || !data) {
        setResult(null);
      } else {
        setResult(data as Result);
      }
      setLoading(false);
    }
    fetchStudentResult();
  }, [studentId]);

  if (loading) return <div>Loading...</div>;
  if (!isValidUUID(studentId)) return <div>Student ID not found or invalid. Please log in again.</div>;
  if (!result) return <div>No result found for this student.</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 flex flex-col">
      <MobileHeader
        title="Results"
        iconText={result.names ? result.names[0] : 'R'}
        right={
          <>
            <span>Name: <span className="font-normal">{result.names}</span></span>
            <span>Roll No: <span className="font-normal">{result.roll_number}</span></span>
            <span>Department: <span className="font-normal">{result.department || ''}</span></span>
          </>
        }
      />
      {/* Mark Cards List */}
      <div className="max-w-xl mx-auto mt-8 mb-4">
        <h1 className="text-3xl font-extrabold text-center mb-6 tracking-wide text-sky-700 drop-shadow">Mark Table</h1>
        <div className="flex flex-col gap-4">
          {[
            { label: 'INTERNAL', value: result.internal },
            { label: 'CIA-1 CQI', value: result.c1_a_cqi },
            { label: 'CIA 2 CQI', value: result.c2_a_cqi },
            { label: 'PT 1', value: result.pt_1 },
            { label: 'PT 2', value: result.pt_2 },
            { label: 'SSA 1', value: result.ssa_1 },
            { label: 'SSA 2', value: result.ssa_2 },
            { label: 'CIA 1', value: result.cia_1 },
            { label: 'CIA 2', value: result.cia_2 },
            { label: 'FA 1', value: result.formative_1 },
            { label: 'FA 2', value: result.formative_2 },
            { label: 'B-CQI I', value: result.b_cqi_i },
            { label: 'B-CQI II', value: result.b_cqi_ii },
            { label: 'ESE MARK', value: result.ese_marks },
          ].map((item) => {
            // Parse value as number for bar calculation
            let score = parseFloat(item.value || '0');
            let maxScore = 100;
            let percent = !isNaN(score) && maxScore > 0 ? Math.min(100, Math.max(0, (score / maxScore) * 100)) : 0;
            // Color logic for number and bar, but keep card bg as before
            let cardBg = 'from-blue-100 via-blue-200 to-cyan-100 border-blue-200';
            let numberColor = 'text-emerald-700';
            let barBg = 'from-emerald-500 via-teal-400 to-green-400';
            if (!isNaN(score)) {
              if (score < 58) {
                numberColor = 'text-red-600';
                barBg = 'from-red-400 via-rose-400 to-red-300';
              } else if (score === 58) {
                numberColor = 'text-amber-600';
                barBg = 'from-orange-400 via-amber-400 to-yellow-300';
              }
            }
            return (gt
              <div
                key={item.label}
                className={`w-full rounded-2xl shadow-lg px-8 py-5 flex flex-col bg-gradient-to-r ${cardBg} border hover:shadow-xl transition-all duration-200`}
                style={{ fontFamily: 'Segoe UI, Arial, sans-serif', minWidth: '320px' }}
              >
                <div className="flex flex-row items-center justify-between w-full">
                  <span className="text-lg md:text-xl font-semibold text-emerald-900 tracking-wide drop-shadow-sm text-left">
                    {item.label}
                  </span>
                  <span className={`text-2xl md:text-3xl font-bold drop-shadow text-right min-w-[48px] ${numberColor}`}>
                    {item.value || '--'}
                  </span>
                </div>
                <div className="mt-2 w-full flex flex-row items-center gap-2">
                  <span className="text-xs text-gray-400 font-semibold w-6 text-left select-none">0</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barBg} transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 font-semibold w-8 text-right select-none">{item.value || '--'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="fixed bottom-0 left-0 w-full z-50">
        <StudentTabBar />
      </div>
    </div>
  );
};

export default StudentResults;
