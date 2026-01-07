import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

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
    <div className="min-h-screen bg-background flex flex-col">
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
        <h1 className="text-2xl font-semibold text-center mb-6 tracking-tight text-foreground">Mark Table</h1>
        <div className="flex flex-col gap-3">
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
            // Color logic for number and bar
            let numberColor = 'text-success';
            let barBg = 'bg-success';
            if (!isNaN(score)) {
              if (score < 58) {
                numberColor = 'text-destructive';
                barBg = 'bg-destructive';
              } else if (score === 58) {
                numberColor = 'text-warning';
                barBg = 'bg-warning';
              }
            }
            return (
              <Card
                key={item.label}
                className="w-full shadow-sm"
              >
                <div className="px-6 py-4 space-y-3">
                  <div className="flex flex-row items-center justify-between w-full">
                    <span className="text-sm font-medium text-foreground text-left">{item.label}</span>
                    <span className={`text-xl font-semibold text-right min-w-[48px] ${numberColor}`}>{item.value || '--'}</span>
                  </div>
                  <div className="w-full">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${barBg} transition-all duration-300`} style={{ width: `${percent}%` }} />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                      <span>0</span>
                      <span>{item.value || '--'}</span>
                    </div>
                  </div>
                </div>
              </Card>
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
