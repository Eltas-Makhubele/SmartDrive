import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';

function BookLesson() {
    const [instructors, setInstructors] = useState([]);
    const [selectedInstructor, setSelectedInstructor] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [user, setUser] = useState(null);
    const [toast, setToast] = useState(null);
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    const getTodayDate = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 10);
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

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
            fetch(`${API_URL}/backend/lessons/get_instructors.php`)
                .then(res => res.json())
                .then(data => { if (data.status === 'success') setInstructors(data.instructors); })
                .catch(err => console.error("Error fetching instructors:", err));
        } else {
            navigate('/login');
        }
    }, [navigate, API_URL]);

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!date || !time) return setToast({ message: "Please select both a date and a time.", type: "error" });

        const fullDateTime = `${date}T${time}:00`;
        const selectedDate = new Date(fullDateTime);
        const dayOfWeek = selectedDate.getDay();

        if (dayOfWeek === 0 || dayOfWeek === 6) return setToast({ message: "Lessons are only available Monday to Friday.", type: "error" });

        try {
            const response = await fetch(`${API_URL}/backend/lessons/book.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id, instructor_name: selectedInstructor, lesson_date: fullDateTime }),
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Lesson booked successfully!", type: "success" });
                setTimeout(() => navigate('/dashboard'), 1500);
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) { setToast({ message: "Could not connect to server.", type: "error" }); }
    };

    const availableInstructors = instructors.filter(inst => {
        if (!date) return true;
        const selectedDate = new Date(date);
        const dayOfWeek = selectedDate.getDay();
        const dbDay = dayOfWeek === 0 ? '7' : dayOfWeek.toString();

        if (inst.working_days && !inst.working_days.split(',').includes(dbDay)) return false;
        if (inst.blocked_dates && inst.blocked_dates.includes(date)) return false;
        return true;
    });

    // Sort so the preferred instructor is at the top
    const sortedInstructors = [...availableInstructors].sort((a, b) => {
        const prefId = user?.preferred_instructor_id;
        if (String(a.id) === String(prefId)) return -1;
        if (String(b.id) === String(prefId)) return 1;
        return 0;
    });

    const selectedInstructorDetails = instructors.find(i => i.name === selectedInstructor);

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard">Overview</Link>
                    <Link to="/book-lesson" className="active">Book a Lesson</Link>
                    <Link to="/my-lessons">My Lessons</Link>
                    <Link to="/learner-prep">Learner Prep 🎓</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Book a Driving Lesson 🚗</h1>
                    <Link to="/dashboard" className="back-home" style={{ marginTop: 0 }}>← Back to Dashboard</Link>
                </div>

                <div className="login-card" style={{ margin: '0 auto', maxWidth: '600px', textAlign: 'left', background: 'var(--bg-card)' }}>
                    <form onSubmit={handleBooking}>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Date (Mon-Fri)</label>
                                <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setSelectedInstructor(''); }} min={getTodayDate()} required />
                            </div>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Time (15 min slots)</label>
                                <select value={time} onChange={(e) => setTime(e.target.value)} required>
                                    <option value="">-- Time --</option>
                                    {generateTimeSlots().map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Select Instructor</label>
                            <select value={selectedInstructor} onChange={(e) => setSelectedInstructor(e.target.value)} required disabled={!date}>
                                <option value="">{date ? "-- Choose an instructor --" : "Please select a date first"}</option>
                                {sortedInstructors.length === 0 && date ? (
                                    <option value="" disabled>No instructors available on this day.</option>
                                ) : (
                                    sortedInstructors.map((inst) => (
                                        <option key={inst.id} value={inst.name}>
                                            {String(inst.id) === String(user?.preferred_instructor_id) ? '⭐ ' : ''}{inst.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        {selectedInstructorDetails && (
                            <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '15px', marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center' }}>

                                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--border-color)', color: '#16a36a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0, overflow: 'hidden' }}>
                                    {selectedInstructorDetails.avatar ? (
                                        <img src={`${API_URL}/backend/uploads/${selectedInstructorDetails.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : '👨‍🏫'}
                                </div>

                                <div>
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--header-text)', fontSize: '16px' }}>{selectedInstructorDetails.name}</h4>

                                    {selectedInstructorDetails.make && selectedInstructorDetails.model ? (
                                        <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                                            🚗 Will be driving: <strong>{selectedInstructorDetails.make} {selectedInstructorDetails.model}</strong> ({selectedInstructorDetails.registration}) • {selectedInstructorDetails.transmission}
                                        </p>
                                    ) : selectedInstructorDetails.car_model ? (
                                        <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                                            🚗 Drives a <strong>{selectedInstructorDetails.car_model}</strong>
                                        </p>
                                    ) : null}

                                    {selectedInstructorDetails.experience_years > 0 && (
                                        <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                                            ⭐ {selectedInstructorDetails.experience_years} years of experience
                                        </p>
                                    )}

                                    {selectedInstructorDetails.bio && (
                                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-main)', fontStyle: 'italic' }}>"{selectedInstructorDetails.bio}"</p>
                                    )}
                                </div>
                            </div>
                        )}

                        <button type="submit" className="primary-button" style={{ width: '100%', marginTop: '10px' }}>
                            Confirm Booking
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default BookLesson;