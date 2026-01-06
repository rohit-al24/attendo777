import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [electivePoll, setElectivePoll] = useState<any>(null);
  const [electiveVotes, setElectiveVotes] = useState<any[]>([]);
  const [myVote, setMyVote] = useState<number|null>(null);
  const [voteLoading, setVoteLoading] = useState(false);
  const [userId, setUserId] = useState<string|null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      // Announcements
      const { data: annData } = await (supabase as any)
        .from("announcements")
        .select("*")
        .in("target", ["students", "both"])
        .order("created_at", { ascending: false });
      setAnnouncements(annData || []);

      // Elective poll (active)
      const { data: pollData } = await supabase
        .from("electives_poll")
        .select("*, votes:elective_votes(*)")
        .eq("active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();
      setElectivePoll(pollData || null);
      setElectiveVotes(pollData?.votes || []);

      // Get user id for voting check
      const session = await supabase.auth.getSession();
      const uid = session.data?.session?.user?.id;
      setUserId(uid || null);
      if (pollData && uid) {
        const my = pollData.votes?.find((v: any) => v.student_id === uid);
        setMyVote(my ? my.option : null);
      } else {
        setMyVote(null);
      }
      setLoading(false);
    };
    fetchAll();
  }, []);

  // Count votes for each option
  const getOptionCount = (idx: number) => {
    return electiveVotes.filter((v: any) => v.option === idx).length;
  };
  const isFilled = (idx: number) => {
    if (!electivePoll) return false;
    return getOptionCount(idx) >= electivePoll.limit;
  };

  const handleVote = async (idx: number) => {
    if (!electivePoll || !userId || myVote !== null || isFilled(idx)) return;
    setVoteLoading(true);
    await supabase.from("elective_votes").insert({
      poll_id: electivePoll.id,
      student_id: userId,
      option: idx
    });
    // Refresh
    const { data: pollData } = await supabase
      .from("electives_poll")
      .select("*, votes:elective_votes(*)")
      .eq("id", electivePoll.id)
      .single();
    setElectivePoll(pollData || null);
    setElectiveVotes(pollData?.votes || []);
    const my = pollData?.votes?.find((v: any) => v.student_id === userId);
    setMyVote(my ? my.option : null);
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
            {/* Elective Poll Announcement */}
            {electivePoll && (
              <Card className="p-4 border-2 border-primary mb-6">
                <div className="font-semibold text-lg mb-2">
                  Elective Poll: {electivePoll.subject_code} - {electivePoll.subject_name}
                </div>
                <div className="mb-2 text-sm">Choose your preferred elective. Once filled, option is closed.</div>
                <div className="space-y-2">
                  {electivePoll.options.map((opt: string, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span>{opt}</span>
                      <span className={isFilled(idx) ? "text-red-500" : "text-green-600"}>
                        {isFilled(idx) ? "Filled" : "Available"}
                      </span>
                      <Button
                        size="sm"
                        disabled={isFilled(idx) || myVote !== null || voteLoading}
                        onClick={() => handleVote(idx)}
                        variant={myVote === idx ? "secondary" : "default"}
                      >
                        {myVote === idx ? "Voted" : isFilled(idx) ? "Filled" : "Vote"}
                      </Button>
                    </div>
                  ))}
                </div>
                {myVote !== null && (
                  <div className="mt-2 text-xs text-primary">You have voted for: {electivePoll.options[myVote]}</div>
                )}
              </Card>
            )}
            {/* Normal Announcements */}
            <ul className="space-y-4">
              {announcements.map(a => (
                <Card key={a.id} className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-lg">{a.message}</span>
                    <span className="text-xs text-muted-foreground">{a.created_at?.slice(0, 10)}</span>
                  </div>
                  {a.image_url && (
                    <img src={a.image_url} alt="Announcement" className="mt-2 max-h-40 rounded" />
                  )}
                  {a.classes && a.classes.length > 0 && (
                    <div className="text-xs text-muted-foreground mt-1">Classes: {a.classes.join(', ')}</div>
                  )}
                  {a.show_in_start && (
                    <div className="text-xs text-primary mt-1">This announcement will show on login</div>
                  )}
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
