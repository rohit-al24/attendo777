import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  // Poll and votes from DB
  const [electivePoll, setElectivePoll] = useState<any>(null);
  const [subElectivesList, setSubElectivesList] = useState<any[]>([]);
  const [electiveVotes, setElectiveVotes] = useState<any[]>([]);
  const [myVote, setMyVote] = useState<number | null>(null);
  const [voteLoading, setVoteLoading] = useState(false);
  // no-auth: roll number for identifying student
  const [rollNumber, setRollNumber] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      // Announcements
      try {
        const { data: anns } = await supabase
          .from("announcements")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(20);
        setAnnouncements(anns || []);
      } catch (e) {
        setAnnouncements([]);
      }
      // no-auth: do not load students list

      // Load latest open elective poll
      try {
        const { data: polls } = await supabase
          .from("elective_polls")
          .select("id, elective_id")
          .eq("is_open", true)
          .order("created_at", { ascending: false })
          .limit(1);
        if (polls && polls.length > 0) {
          const poll = polls[0];
          // fetch sub_electives for this elective
          const { data: subs } = await supabase
            .from("sub_electives")
            .select("id, name, code, seat_count")
            .eq("elective_id", poll.elective_id)
            .order("created_at", { ascending: true });
          setSubElectivesList(subs || []);
          // fetch votes for this poll
          const { data: votes } = await supabase
            .from("elective_votes")
            .select("student_id, sub_elective_id")
            .eq("poll_id", poll.id);
          const voteRows = votes || [];
          const mappedVotes = voteRows.map((v: any) => ({ student_id: v.student_id, sub_elective_id: v.sub_elective_id }));
          setElectiveVotes(mappedVotes);
          // do not infer my vote without auth; show after successful vote
          setMyVote(null);
          setElectivePoll({ id: poll.id, elective_id: poll.elective_id });
        } else {
          setElectivePoll(null);
          setSubElectivesList([]);
          setElectiveVotes([]);
          setMyVote(null);
        }
      } catch (e) {
        setElectivePoll(null);
        setSubElectivesList([]);
        setElectiveVotes([]);
        setMyVote(null);
      }

      setLoading(false);
    };
    load();
  }, []);

  // no myVote inference without auth; set only after voting

  // Count votes for each option
  const getOptionCount = (idx: number) => {
    const sub = subElectivesList[idx];
    if (!sub) return 0;
    return electiveVotes.filter((v: any) => v.sub_elective_id === sub.id).length;
  };
  const isFilled = (idx: number) => {
    const sub = subElectivesList[idx];
    if (!sub) return false;
    const count = getOptionCount(idx);
    return sub.seat_count != null && count >= sub.seat_count;
  };

  const handleVote = async (idx: number) => {
    if (!electivePoll || myVote !== null || isFilled(idx)) return;
    if (!rollNumber) {
      alert('Enter your roll number to vote');
      return;
    }
    const sub = subElectivesList[idx];
    if (!sub) return;
    setVoteLoading(true);
    try {
      // Call RPC to vote by roll number (security definer)
      const { error } = await supabase.rpc('vote_with_roll_number', {
        p_poll_id: electivePoll.id,
        p_roll_number: rollNumber,
        p_sub_elective_id: sub.id,
      });
      if (error) {
        alert(error.message || 'Could not submit vote');
      } else {
        setMyVote(idx);
        // refresh votes to update filled statuses
        const { data: votes } = await supabase
          .from('elective_votes')
          .select('student_id, sub_elective_id')
          .eq('poll_id', electivePoll.id);
        setElectiveVotes((votes || []).map((v: any) => ({ student_id: v.student_id, sub_elective_id: v.sub_elective_id })));
      }
    } catch (e: any) {
      alert(e?.message || 'Vote failed');
    }
    setVoteLoading(false);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="Announcements" />
      <main className="container mx-auto px-4 py-8 space-y-6 pb-20">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <>
            {/* Roll number input for voting (no auth) */}
            <div className="mb-4 max-w-xs">
              <label className="block text-sm font-medium mb-1">Roll number</label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value.trim().toUpperCase())}
                placeholder="e.g., REG001"
                className="border rounded px-3 py-2 w-full"
              />
            </div>

            {electivePoll && subElectivesList.length > 0 && (
              <Card className="p-4 border-2 border-primary mb-6">
                <div className="font-semibold text-lg mb-2">Elective Poll</div>
                <div className="mb-2 text-sm">Choose your preferred option. Once filled, option is closed.</div>
                <div className="space-y-2">
                  {subElectivesList.map((opt: any, idx: number) => (
                    <div key={opt.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">
                          {opt.name}
                          {opt.code ? ` (${opt.code})` : ""}
                        </div>
                        <div className="text-xs text-muted-foreground">Seats: {opt.seat_count ?? "—"}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={isFilled(idx) ? "text-red-500" : "text-green-600"}>
                          {isFilled(idx) ? 'Filled' : 'Available'}
                        </div>
                        <Button
                          size="sm"
                          disabled={isFilled(idx) || myVote !== null || voteLoading}
                          onClick={() => handleVote(idx)}
                          variant={myVote === idx ? "secondary" : "default"}
                        >
                          {myVote === idx ? "Voted" : isFilled(idx) ? "Filled" : "Vote"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                {myVote !== null && <div className="mt-2 text-xs text-primary">You have voted for: {subElectivesList[myVote]?.name}</div>}
              </Card>
            )}
            
            {/* Normal Announcements */}
            <ul className="space-y-4">
              {announcements.map((a) => (
                <Card key={a.id} className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-lg">{a.message}</span>
                    <span className="text-xs text-muted-foreground">{a.created_at?.slice(0, 10)}</span>
                  </div>
                  {a.image_url && <img src={a.image_url} alt="Announcement" className="mt-2 max-h-40 rounded" />}
                  {a.classes && a.classes.length > 0 && <div className="text-xs text-muted-foreground mt-1">Classes: {a.classes.join(", ")}</div>}
                  {a.show_in_start && <div className="text-xs text-primary mt-1">This announcement will show on login</div>}
                </Card>
              ))}
            </ul>
          </>
        )}
      </main>
      <div className="fixed bottom-0 left-0 w-full z-50">
        <StudentTabBar />
      </div>
    </div>
  );
};

export default StudentAnnouncements;
