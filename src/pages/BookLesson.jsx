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
                const hh = hour.toString().padStart(2, '0');
                const mm = minute.toString().padStart(2, '0');
                slots.push(`${hh}:${mm}`);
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
                .then(data => {
                    if (data.status === 'success') {
                        setInstructors(data.instructors);
                    }
                })
                .catch(err => console.error("Error fetching instructors:", err));

        } else {
            navigate('/login');
        }
    }, [navigate, API_URL]);

    const handleBooking = async (e) => {
        e.preventDefault();

        if (!date || !time) {
            setToast({ message: "Please select both a date and a time.", type: "error" });
            return;
        }

        const fullDateTime = `${date}T${time}:00`;
        const selectedDate = new Date(fullDateTime);
        const dayOfWeek = selectedDate.getDay();

        if (dayOfWeek === 0 || dayOfWeek === 6) {
            setToast({ message: "Lessons are only available Monday to Friday.", type: "error" });
            return;
        }

        try {
            const response = await fetch(`${API_URL}/backend/lessons/book.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    instructor_name: selectedInstructor,
                    lesson_date: fullDateTime
                }),
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Lesson booked successfully!", type: "success" });
                setTimeout(() => navigate('/dashboard'), 1500);
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    // NEW FILTERING LOGIC
    const availableInstructors = instructors.filter(inst => {
        if (!date) return true;

        const selectedDate = new Date(date);
        const dayOfWeek = selectedDate.getDay();
        const dbDay = dayOfWeek === 0 ? '7' : dayOfWeek.toString();

        // 1. Check working days
        if (inst.working_days && !inst.working_days.split(',').includes(dbDay)) {
            return false;
        }

        // 2. Check blocked dates (Time Off)
        if (inst.blocked_dates && inst.blocked_dates.includes(date)) {
            return false; // The 'date' state is already in YYYY-MM-DD format!
        }

        return true;
    });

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

                <div className="login-card" style={{ margin: '0 auto', maxWidth: '600px', textAlign: 'left' }}>
                    <form onSubmit={handleBooking}>

                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Date (Mon-Fri)</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => {
                                        setDate(e.target.value);
                                        setSelectedInstructor('');
                                    }}
                                    min={getTodayDate()}
                                    required
                                />
                            </div>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Time (15 min slots)</label>
                                <select value={time} onChange={(e) => setTime(e.target.value)} required>
                                    <option value="">-- Time --</option>
                                    {generateTimeSlots().map((slot) => (
                                        <option key={slot} value={slot}>{slot}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Select Instructor</label>
                            <select
                                value={selectedInstructor}
                                onChange={(e) => setSelectedInstructor(e.target.value)}
                                required
                                disabled={!date}
                            >
                                <option value="">{date ? "-- Choose an instructor --" : "Please select a date first"}</option>
                                {availableInstructors.length === 0 && date ? (
                                    <option value="" disabled>No instructors available on this day.</option>
                                ) : (
                                    availableInstructors.map((inst) => (
                                        <option key={inst.id} value={inst.name}>
                                            {inst.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <button type="submit" className="primary-button" style={{ width: '100%', marginTop: '20px' }}>
                            Confirm Booking
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default BookLesson;