import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

function MyLessons() {
    const [user, setUser] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState(null);

    // Review Modal States
    const [lessonToReview, setLessonToReview] = useState(null);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewComment, setReviewComment] = useState('');

    // Reschedule Modal States
    const [lessonToReschedule, setLessonToReschedule] = useState(null);
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');

    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchLessons(parsedUser.id);
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const fetchLessons = (userId) => {
        fetch(`${API_URL}/backend/lessons/get_lessons.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    setLessons(data.lessons);
                }
            })
            .catch(err => console.error("Error fetching lessons:", err))
            .finally(() => setIsLoading(false));
    };

    const handleComplete = async (lessonId) => {
        try {
            const response = await fetch(`${API_URL}/backend/lessons/complete_lesson.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lesson_id: lessonId })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setLessons(lessons.map(lesson =>
                    lesson.id === lessonId ? { ...lesson, status: 'Completed' } : lesson
                ));
                setToast({ message: "Lesson marked as completed!", type: "success" });
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (reviewRating === 0) {
            setToast({ message: "Please select a star rating.", type: "error" });
            return;
        }

        try {
            const response = await fetch(`${API_URL}/backend/lessons/submit_review.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lesson_id: lessonToReview.id,
                    student_id: user.id,
                    instructor_name: lessonToReview.instructor_name,
                    rating: reviewRating,
                    comment: reviewComment
                })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setLessons(lessons.map(l =>
                    l.id === lessonToReview.id ? { ...l, rating: reviewRating } : l
                ));
                setToast({ message: "Review submitted successfully!", type: "success" });
                setLessonToReview(null);
                setReviewRating(0);
                setReviewComment('');
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    // Handle the date change and check for weekends
    const handleDateChange = (e) => {
        const selectedDate = e.target.value;
        if (!selectedDate) {
            setNewDate('');
            return;
        }

        // Force local timezone to avoid timezone shifting bugs
        const dateObj = new Date(selectedDate + 'T00:00:00');
        const dayOfWeek = dateObj.getDay();

        // 0 = Sunday, 6 = Saturday
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            setToast({ message: "Weekends are not allowed. Please select a weekday.", type: "error" });
            setNewDate(''); // Instantly clear the invalid date
        } else {
            setNewDate(selectedDate);
        }
    };

    const handleReschedule = async (e) => {
        e.preventDefault();
        if (!newDate || !newTime) {
            setToast({ message: "Please select a new date and time.", type: "error" });
            return;
        }

        const fullDateTime = `${newDate}T${newTime}:00`;

        try {
            const response = await fetch(`${API_URL}/backend/lessons/reschedule_lesson.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lesson_id: lessonToReschedule.id,
                    new_lesson_date: fullDateTime
                })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setLessons(lessons.map(l =>
                    l.id === lessonToReschedule.id ? { ...l, lesson_date: result.new_date, end_time: result.new_end } : l
                ));
                setToast({ message: "Lesson rescheduled successfully!", type: "success" });
                setLessonToReschedule(null);
                setNewDate('');
                setNewTime('');
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const generateTimeSlots = () => {
        const slots = [];
        for (let hour = 8; hour < 18; hour++) {
            for (let minute = 0; minute < 60; minute += 15) {
                slots.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
            }
        }
        return slots;
    };

    if (!user || isLoading) return <LoadingSpinner />;

    // Determine if the submit button should be disabled
    const isWeekend = newDate ? [0, 6].includes(new Date(newDate + 'T00:00:00').getDay()) : false;
    const isSubmitDisabled = !newDate || !newTime || isWeekend;

    const filteredLessons = lessons.filter(lesson =>
        lesson.instructor_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            {/* REVIEW MODAL */}
            {lessonToReview && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Rate Your Lesson</h3>
                        <p>How was your lesson with <strong>{lessonToReview.instructor_name}</strong>?</p>

                        <div style={{ fontSize: '40px', cursor: 'pointer', margin: '15px 0', display: 'flex', justifyContent: 'center', gap: '5px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    onClick={() => setReviewRating(star)}
                                    style={{ color: star <= reviewRating ? '#f59e0b' : '#cbd5e1', transition: '0.2s' }}
                                >
                                    ★
                                </span>
                            ))}
                        </div>

                        <div className="form-group" style={{ textAlign: 'left' }}>
                            <label>Leave a comment (optional)</label>
                            <textarea
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="How was the instructor? Did you learn a lot?"
                                style={{ width: '100%', padding: '10px', borderRadius: '7px', border: '1px solid #cbd5e1', minHeight: '80px', fontFamily: 'Arial' }}
                            ></textarea>
                        </div>

                        <div className="modal-actions" style={{ marginTop: '20px' }}>
                            <button className="btn-secondary" onClick={() => setLessonToReview(null)}>Cancel</button>
                            <button className="primary-button" onClick={handleSubmitReview}>Submit Review</button>
                        </div>
                    </div>
                </div>
            )}

            {/* RESCHEDULE MODAL */}
            {lessonToReschedule && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reschedule Lesson</h3>
                        <p>Pick a new date and time for your lesson with <strong>{lessonToReschedule.instructor_name}</strong>.</p>

                        <form onSubmit={handleReschedule}>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <div className="form-group" style={{ flex: 1, marginBottom: 0, textAlign: 'left' }}>
                                    <label>New Date</label>
                                    <input
                                        type="date"
                                        value={newDate}
                                        onChange={handleDateChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                        style={{ width: '100%', padding: '10px' }}
                                    />
                                </div>
                                <div className="form-group" style={{ flex: 1, marginBottom: 0, textAlign: 'left' }}>
                                    <label>New Time</label>
                                    <select
                                        value={newTime}
                                        onChange={(e) => setNewTime(e.target.value)}
                                        required
                                        style={{ width: '100%', padding: '10px' }}
                                    >
                                        <option value="">-- Time --</option>
                                        {generateTimeSlots().map((slot) => (
                                            <option key={slot} value={slot}>{slot}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="modal-actions" style={{ marginTop: '20px' }}>
                                <button type="button" className="btn-secondary" onClick={() => setLessonToReschedule(null)}>Cancel</button>
                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={isSubmitDisabled}
                                    style={{ opacity: isSubmitDisabled ? 0.5 : 1, cursor: isSubmitDisabled ? 'not-allowed' : 'pointer' }}
                                >
                                    Confirm New Time
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard">Overview</Link>
                    <Link to="/book-lesson">Book a Lesson</Link>
                    <Link to="/my-lessons" className="active">My Lessons</Link>
                    <Link to="/learner-prep">Learner Prep 🎓</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h1>My Lessons 📅</h1>
                        <p style={{ color: '#64748b', marginTop: '5px' }}>Here is the history of your driving lessons.</p>
                    </div>
                    <Link to="/book-lesson" className="primary-button">+ Book New Lesson</Link>
                </div>

                <div className="dash-card" style={{ maxWidth: '800px', margin: '0 auto' }}>

                    <div style={{ marginBottom: '20px' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search by instructor name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px' }}
                        />
                    </div>

                    {filteredLessons.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                            {searchTerm ? `No lessons found matching "${searchTerm}".` : "You haven't booked any lessons yet."}
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {filteredLessons.map((lesson) => (
                                <div key={lesson.id} style={{ padding: '20px', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                                    <div>
                                        <h3 style={{ color: '#123b70', marginBottom: '5px' }}>Instructor: {lesson.instructor_name}</h3>
                                        <p style={{ color: '#64748b', fontSize: '14px' }}>
                                            <strong>Time:</strong> {new Date(lesson.lesson_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            {' - '}
                                            {lesson.end_time ? new Date(lesson.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                            {' '} on {new Date(lesson.lesson_date).toLocaleDateString()}
                                        </p>
                                        {lesson.rating && (
                                            <p style={{ color: '#f59e0b', marginTop: '5px', fontSize: '16px' }}>
                                                {'★'.repeat(lesson.rating)}{'☆'.repeat(5 - lesson.rating)}
                                            </p>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                                        <span style={{
                                            background: lesson.status === 'Completed' ? '#e0f2fe' : '#dcfce7',
                                            color: lesson.status === 'Completed' ? '#0284c7' : '#16a34a',
                                            padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
                                        }}>
                                            {lesson.status}
                                        </span>

                                        {lesson.status === 'Scheduled' && (
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button
                                                    onClick={() => setLessonToReschedule(lesson)}
                                                    className="btn-secondary"
                                                    style={{ padding: '5px 10px', fontSize: '12px', background: '#3b82f6', color: 'white', border: 'none' }}
                                                >
                                                    Reschedule
                                                </button>
                                                <button onClick={() => handleComplete(lesson.id)} className="btn-secondary" style={{ padding: '5px 10px', fontSize: '12px' }}>
                                                    Mark Completed
                                                </button>
                                            </div>
                                        )}

                                        {lesson.status === 'Completed' && !lesson.rating && (
                                            <button
                                                onClick={() => setLessonToReview(lesson)}
                                                className="primary-button"
                                                style={{ padding: '5px 10px', fontSize: '12px', background: '#f59e0b' }}
                                            >
                                                Leave Review
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MyLessons;