import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";

const AdminElectivePoll = () => {
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [numElectives, setNumElectives] = useState(1);
  // electives: [{ name: string, limit: number }]
  const [electives, setElectives] = useState([{ name: "", limit: 0 }]);
  const [loading, setLoading] = useState(false);
  const [polls, setPolls] = useState<any[]>([]);

  useEffect(() => {
    setElectives(Array(numElectives).fill(0).map((_, i) => electives[i] || { name: "", limit: 0 }));
  }, [numElectives]);

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    const { data } = await supabase
      .from("electives_poll")
      .select("*, votes:elective_votes(*)")
      .order("created_at", { ascending: false });
    setPolls(data || []);
  };

  const handleElectiveNameChange = (idx: number, value: string) => {
    setElectives(electives.map((e, i) => (i === idx ? { ...e, name: value } : e)));
  };
  const handleElectiveLimitChange = (idx: number, value: number) => {
    setElectives(electives.map((e, i) => (i === idx ? { ...e, limit: value } : e)));
  };

  const handleFloat = async () => {
    setLoading(true);
    const options = electives.map(e => e.name);
    const limits = electives.map(e => e.limit);
    const { error } = await supabase.from("electives_poll").insert([
      {
        subject_code: subjectCode,
        subject_name: subjectName,
        options, // array of names
        limits,  // array of limits per elective
        active: true,
      },
    ]);
    setLoading(false);
    if (!error) {
      setSubjectCode("");
      setSubjectName("");
      setNumElectives(1);
      setElectives([{ name: "", limit: 0 }]);
      fetchPolls();
    }
  };

  const getVotesCount = (poll: any, optionIdx: number) => {
    return poll.votes?.filter((v: any) => v.option === optionIdx).length || 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="Float Electives" />
      <main className="container mx-auto px-4 py-8 space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-bold mb-2">Create Elective Poll</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Input placeholder="Subject Code" value={subjectCode} onChange={e => setSubjectCode(e.target.value)} />
            <Input placeholder="Subject Name" value={subjectName} onChange={e => setSubjectName(e.target.value)} />
            <Input type="number" min={1} placeholder="Number of Electives" value={numElectives} onChange={e => setNumElectives(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            {electives.map((el, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <Input
                  placeholder={`Elective ${idx + 1} Name`}
                  value={el.name}
                  onChange={e => handleElectiveNameChange(idx, e.target.value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  min={1}
                  placeholder="Enroll Limit"
                  value={el.limit}
                  onChange={e => handleElectiveLimitChange(idx, Number(e.target.value))}
                  className="w-32"
                />
              </div>
            ))}
          </div>
          <Button
            onClick={handleFloat}
            disabled={loading || !subjectCode || !subjectName || electives.some(e => !e.name || !e.limit)}
          >
            {loading ? "Floating..." : "Float Electives"}
          </Button>
        </Card>
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-bold mb-2">Floated Electives</h2>
          <div className="space-y-4">
            {polls.map(poll => (
              <div key={poll.id} className="border rounded p-4">
                <div className="font-semibold">{poll.subject_code} - {poll.subject_name}</div>
                <div className="text-sm mb-2">Electives:</div>
                <div className="space-y-1">
                  {poll.options.map((opt: string, idx: number) => {
                    const count = getVotesCount(poll, idx);
                    const filled = poll.limits ? count >= poll.limits[idx] : false;
                    return (
                      <div key={idx} className="flex items-center justify-between">
                        <span>{opt}</span>
                        <span className={filled ? "text-red-500" : "text-green-600"}>
                          {filled ? "Filled" : `${count} / ${poll.limits ? poll.limits[idx] : "-"}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="text-xs mt-2">Status: {poll.active ? "Active" : "Closed"}</div>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
};

export default AdminElectivePoll;
