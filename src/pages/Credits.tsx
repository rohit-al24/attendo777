import React, { useEffect, useState } from "react";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const Credits = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [subsets, setSubsets] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubset, setSelectedSubset] = useState<string | null>(null);
  // Replace missing useAuth by reading persisted student profile (consistent with other pages)
  const [authLoading] = useState(false);
  const userProfile = (() => {
    try {
      const str = sessionStorage.getItem("student");
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  })();
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successQuote, setSuccessQuote] = useState<string | null>(null);
  const [successParamName, setSuccessParamName] = useState<string | null>(null);

  const MOTIVATIONAL_QUOTES = [
    "Keep going — small steps lead to big wins.",
    "Believe in yourself and your work.",
    "Great work — your efforts make a difference!",
    "Stay curious, keep learning.",
    "All the best — aim high and be kind to yourself."
  ];

  // categories and subsets are loaded from the DB

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    if (!f) {
      setFile(null);
      return;
    }
    // Basic client-side validation: disallow audio/video MIME types
    if (f.type.startsWith('audio') || f.type.startsWith('video')) {
      alert('Audio and video files are not allowed. Please upload PDF, image, or DOCX.');
      e.target.value = '';
      setFile(null);
      return;
    }
    setFile(f);
  }

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from('credit_categories').select('*').order('name');
      if (error) {
        console.error('Failed to load categories', error);
        return;
      }
      setCategories(data ?? []);
    };
    load();
  }, []);

  useEffect(() => {
    if (!selectedCategory) {
      setSubsets([]);
      return;
    }
    const loadSubsets = async () => {
      const { data, error } = await supabase.from('credit_subsets').select('*').eq('category_id', selectedCategory).order('name');
      if (error) {
        console.error('Failed to load subsets', error);
        return;
      }
      setSubsets(data ?? []);
    };
    loadSubsets();
  }, [selectedCategory]);

  const handleSubmit = async () => {
    if (authLoading) return;
    if (!userProfile || !userProfile.id) {
      alert('Unable to identify student profile. Please login again.');
      return;
    }
    if (!selectedSubset) {
      alert('Please select a PBAS parameter (one).');
      return;
    }
    setSubmitting(true);

    try {
      let file_url: string | null = null;

      // If a file is selected, upload it to Supabase Storage (bucket: "credits")
      if (file) {
        const ext = file.name.split('.').pop() ?? '';
        const uniqueName = `${userProfile.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
        const { data: uploadData, error: uploadError } = await supabase.storage.from('credits').upload(uniqueName, file, {
          cacheControl: '3600',
          upsert: false,
        });
        if (uploadError) {
          console.error('File upload failed', uploadError);
          alert('File upload failed: ' + uploadError.message);
          setSubmitting(false);
          return;
        }
        file_url = uploadData?.path || null;
      }

      // prepare payload for credits_requests (store names for category/subset)
      const categoryObj = categories.find(c => c.id === selectedCategory);
      const subsetObj = subsets.find(s => s.id === selectedSubset);
      const payload: any = {
        student_id: userProfile.id,
        category: categoryObj?.name ?? null,
        subset: subsetObj?.name ?? null,
        subsubset: null,
        file_path: file_url,
        file_name: file?.name ?? null,
        file_mime: file?.type ?? null,
        status: 'pending'
      };

      const { error } = await supabase.from('credits_requests').insert([payload]);
      setSubmitting(false);
      if (error) {
        console.error('Failed to submit request', error);
        alert('Submission failed: ' + (error.message || 'Unknown error'));
        return;
      }
      // success modal: show green tick, quote and done button
      // reuse subsetObj computed above (do not redeclare)
      setSuccessParamName(subsetObj?.name ?? null);
      setSuccessQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
      setShowSuccessModal(true);
      // reset selections
      setFile(null);
      setSelectedCategory(null);
      setSelectedSubset(null);
    } catch (err: any) {
      console.error('Submission error', err);
      alert('Submission failed: ' + (err?.message || String(err)));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fa] pb-24">
      <MobileHeader title="Credits" right={
        <Button size="sm" variant="outline" onClick={() => navigate('/student/profile')}>Profile</Button>
      } />

      <main className="max-w-xl mx-auto p-4 pt-6">
        <div className="rounded-xl bg-white p-6 shadow">
          <h1 className="text-2xl font-bold mb-3 text-slate-800">Credits</h1>
          <p className="text-sm text-slate-600 mb-4">Upload supporting files and categorize them below.</p>

          <div className="space-y-4">
            <div>
              <label htmlFor="file-upload" className="block text-sm font-medium text-slate-700 mb-2">Upload a file (PDF, Image, DOCX)</label>
              <input
                id="file-upload"
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.bmp"
                onChange={handleFileChange}
                className="block w-full border border-slate-200 rounded px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {file && <div className="text-sm text-slate-600 mt-2">Selected: {file.name}</div>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Part (Category)</label>
              <select value={selectedCategory ?? ""} onChange={e => { setSelectedCategory(e.target.value || null); setSelectedSubset(null); }} className="w-full border border-slate-200 rounded px-3 py-2 bg-white text-sm">
                <option value="">Choose Part...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Parameter (Select exactly one)</label>
              <select value={selectedSubset ?? ""} onChange={e => setSelectedSubset(e.target.value || null)} disabled={!selectedCategory} className="w-full border border-slate-200 rounded px-3 py-2 bg-white text-sm">
                <option value="">Choose parameter...</option>
                {subsets.map(s => (
                  <option key={s.id} value={s.id}>{s.name} {s.marks ? `— ${s.marks} pts` : ''}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</Button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-slate-600">
          <p>This app was developed by the Attendo Team.</p>
          <p className="mt-2">Special thanks to all contributors, faculty, and students who helped shape this platform.</p>
          <p className="mt-2 text-muted-foreground">For feedback or support, contact <a href="mailto:support@attendo.edu" className="underline text-primary">support@attendo.edu</a></p>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full z-50">
        <StudentTabBar />
      </div>
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSuccessModal(false)} />
          <div className="relative bg-white rounded-xl shadow-lg max-w-md w-full p-6 mx-4 z-10">
            <div className="flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-bold">Submitted</h3>
              {successParamName && <div className="text-sm text-slate-600">Parameter: <span className="font-medium">{successParamName}</span></div>}
              <p className="text-sm italic text-slate-700 text-center">"{successQuote}"</p>
              <div className="text-sm text-slate-600">All the best!</div>
              <div className="w-full flex justify-center mt-2">
                <Button onClick={() => { setShowSuccessModal(false); navigate('/student-dashboard'); }}>Done</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Credits;
