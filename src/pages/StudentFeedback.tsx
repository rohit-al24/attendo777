import React, { useEffect, useState } from "react";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Star } from "lucide-react";

const StudentFeedback: React.FC = () => {
	const [student, setStudent] = useState<any>(null);
	const [courses, setCourses] = useState<any[]>([]);
	const [feedback, setFeedback] = useState<{ [attendanceId: string]: number }>({});
	const [submitting, setSubmitting] = useState(false);
	const [submitted, setSubmitted] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [showValidationPopup, setShowValidationPopup] = useState(false);
	const [missingIds, setMissingIds] = useState<string[]>([]);

	useEffect(() => {
		// Get student from sessionStorage
		try {
			const str = sessionStorage.getItem("student");
			setStudent(str ? JSON.parse(str) : null);
		} catch {
			setStudent(null);
		}
	}, []);

	useEffect(() => {
		if (!student) return;
		// Fetch attended courses from attendance_records table
		const fetchCourses = async () => {
			// Get all attendance records for this student, join with faculty
			const { data, error } = await supabase
				.from("attendance_records")
				.select("id, subject, faculty_id, faculty:faculty_id(full_name)")
				.eq("student_id", student.id);
			if (error) {
				setError("Failed to fetch attendance records.");
				return;
			}
			// Group by subject + faculty_id (unique pairs)
			const unique: { [key: string]: any } = {};
			(data || []).forEach((rec: any) => {
				if (!rec.subject || !rec.faculty_id) return;
				const key = rec.subject + "_" + rec.faculty_id;
				if (!unique[key]) {
					unique[key] = {
						attendanceId: rec.id,
						subject: rec.subject,
						facultyId: rec.faculty_id,
						facultyName: rec.faculty?.full_name || "(Unknown Incharge)",
					};
				}
			});
			setCourses(Object.values(unique));
		};
		fetchCourses();
	}, [student]);

	const handleStarClick = (attendanceId: string, rating: number) => {
		setFeedback(fb => ({ ...fb, [attendanceId]: rating }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitting(true);
		setError(null);
		try {
			// Validate: all courses must have ratings
			const missing: string[] = [];
			for (const course of courses) {
				const rating = feedback[course.attendanceId];
				if (!rating) missing.push(course.attendanceId);
			}
			if (missing.length > 0) {
				setMissingIds(missing);
				setShowValidationPopup(true);
				setSubmitting(false);
				return;
			}
			// Submit feedback for each course
			for (const course of courses) {
				const rating = feedback[course.attendanceId];
				if (!rating) continue;
				// Upsert feedback (one per student+faculty+subject)
				await supabase.from("faculty_feedback").upsert({
					student_id: student.id,
					faculty_id: course.facultyId,
					subject: course.subject,
					rating,
				}, { onConflict: ["student_id", "faculty_id"] });
			}
			setSubmitted(true);
		} catch (err) {
			setError("Failed to submit feedback.");
		}
		setSubmitting(false);
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
			<MobileHeader title="Feedback" />
			<main className="container mx-auto px-4 py-6 pb-20">
				<h2 className="text-xl font-bold mb-4">Course Feedback</h2>
				{error && <div className="text-red-600 mb-2">{error}</div>}
				{submitted ? (
					<div className="p-6 text-green-700 font-semibold text-center">Thank you for your feedback!</div>
				) : (
					<form onSubmit={handleSubmit} className="space-y-6">
						{courses.length === 0 && (
							<div className="p-6 text-neutral-500">No attended courses found.</div>
						)}
						{courses.map((course, idx) => (
							<div
								key={course.attendanceId}
								className={`bg-white rounded-xl shadow p-4 flex flex-col gap-2 border ${missingIds.includes(course.attendanceId) ? 'border-red-300 ring-2 ring-red-200' : 'border-neutral-100'}`}
							>
								<div className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
									<div className="font-semibold text-base text-blue-900">{course.subject}</div>
									<div className="text-sm text-neutral-600">Incharge: <span className="font-medium text-blue-700">{course.facultyName}</span></div>
								</div>
								<div className="flex items-center gap-1 mt-1">
									{[1,2,3,4,5].map(star => (
										<button
											type="button"
											key={star}
											className={`p-1 ${feedback[course.attendanceId] >= star ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-500 transition-colors`}
											onClick={() => handleStarClick(course.attendanceId, star)}
											aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
										>
											<Star className="w-7 h-7" fill={feedback[course.attendanceId] >= star ? '#facc15' : 'none'} />
										</button>
									))}
									<span className="ml-2 text-xs text-neutral-500">
										{feedback[course.attendanceId] === 1 && 'Very Poor'}
										{feedback[course.attendanceId] === 2 && 'Poor'}
										{feedback[course.attendanceId] === 3 && 'Average'}
										{feedback[course.attendanceId] === 4 && 'Good'}
										{feedback[course.attendanceId] === 5 && 'Excellent'}
									</span>
									{missingIds.includes(course.attendanceId) && (
										<span className="ml-3 text-xs font-semibold text-red-600">Please rate this course</span>
									)}
								</div>
							</div>
						))}
						{courses.length > 0 && (
							<Button type="submit" className="w-full mt-2" disabled={submitting}>
								{submitting ? 'Submitting...' : 'Submit Feedback'}
							</Button>
						)}
					</form>
				)}
			</main>
			<StudentTabBar />
			{/* Validation Popup */}
			<Dialog open={showValidationPopup} onOpenChange={setShowValidationPopup}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Incomplete Feedback</DialogTitle>
					</DialogHeader>
					<div className="text-sm text-neutral-700">
						Please rate all course incharges before submitting. Missing items are highlighted in red.
					</div>
					<div className="mt-4 flex justify-end">
						<Button variant="outline" onClick={() => setShowValidationPopup(false)}>Okay</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default StudentFeedback;
