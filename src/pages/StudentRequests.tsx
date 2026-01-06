import React, { useEffect, useState } from "react";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { supabase } from "@/integrations/supabase/client";

const StudentRequests: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const userProfile = (() => {
    try {
      const str = sessionStorage.getItem("student");
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  })();

  useEffect(() => {
    if (!userProfile?.id) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const { data, error } = await supabase
        .from("student_credit_requests")
        .select("id,status,approved_at,created_at,subset_id:credit_subsets(id,name,marks)")
        .eq("student_id", userProfile.id)
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Failed to load requests", error);
      } else {
        setRequests(data ?? []);
      }
      setLoading(false);
    };
    load();
  }, [userProfile]);

  return (
    <div className="min-h-screen bg-[#f6f8fa] pb-24">
      <MobileHeader title="My Requests" />
      <main className="max-w-xl mx-auto p-4 pt-6">
        <div className="rounded-xl bg-white p-6 shadow">
          <h1 className="text-2xl font-bold mb-3 text-slate-800">My Credit Requests</h1>
          {loading ? (
            <div>Loading…</div>
          ) : requests.length === 0 ? (
            <div className="text-sm text-slate-600">You have no requests yet.</div>
          ) : (
            <ul className="space-y-3">
              {requests.map((r: any) => (
                <li key={r.id} className="p-3 border rounded">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{r.subset_id?.name ?? 'Unknown Parameter'}</div>
                      <div className="text-xs text-slate-500">Submitted: {new Date(r.created_at).toLocaleString()}</div>
                    </div>
                    <div className="text-sm">
                      <div className={r.status === 'approved' ? 'text-green-600' : r.status === 'rejected' ? 'text-red-600' : 'text-amber-600'}>
                        {r.status}
                      </div>
                      {r.approved_at && <div className="text-xs text-slate-500 mt-1">Approved: {new Date(r.approved_at).toLocaleString()}</div>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <div className="fixed bottom-0 left-0 w-full z-50">
        <StudentTabBar />
      </div>
    </div>
  );
};

export default StudentRequests;
