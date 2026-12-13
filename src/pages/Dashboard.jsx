import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import NotificationBell from '../components/NotificationBell';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SKILLS_LIST = [
    "Parallel Parking",
    "Hill Starts",
    "Highway Driving",
    "Intersections & Turns",
    "Emergency Braking",
    "Reversing"
];

function Dashboard() {
    const [user, setUser] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [instructorLessons, setInstructorLessons] = useState([]);

    // Instructor states
    const [instructorRating, setInstructorRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const [instructorReviews, setInstructorReviews] = useState([]);
    const [instructorEarnings, setInstructorEarnings] = useState(0);
    const [instructorChartData, setInstructorChartData] = useState([]); // NEW: Chart data state

    // Admin states
    const [adminStats, setAdminStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [chartData, setChartData] = useState([]);

    // Common states
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [lessonToDelete, setLessonToDelete] = useState(null);
    const [timeLeft, setTimeLeft] = useState('');
    const navigate = useNavigate();

    // Skills Tracker & Medical states
    const [lessonToComplete, setLessonToComplete] = useState(null);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [studentToView, setStudentToView] = useState(null);
    const [darkMode, setDarkMode] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || '';

    // Check local storage for saved theme on load
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            setDarkMode(true);
            document.body.setAttribute('data-theme', 'dark');
        } else {
            document.body.removeAttribute('data-theme');
        }
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);

            if (parsedUser.role === 'student') {
                fetchStudentLessons(parsedUser.id);
            } else if (parsedUser.role === 'instructor') {
                fetchInstructorLessons(parsedUser.name);
            } else if (parsedUser.role === 'admin') {
                fetchAdminData();
            } else {
                setIsLoading(false);
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const nextLesson = lessons.filter(l => l.status === 'Scheduled').sort((a, b) => new Date(a.lesson_date) - new Date(b.lesson_date))[0];

    useEffect(() => {
        if (!nextLesson) { setTimeLeft(''); return; }
        const timer = setInterval(() => {
            const distance = new Date(nextLesson.lesson_date).getTime() - new Date().getTime();
            if (distance < 0) { setTimeLeft("Lesson has started!"); clearInterval(timer); return; }
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            setTimeLeft(`${days}d ${hours}h ${minutes}m`);
        }, 1000);
        return () => clearInterval(timer);
    }, [nextLesson]);

    const fetchStudentLessons = (userId) => {
        fetch(`${API_URL}/backend/lessons/get_lessons.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setLessons(data.lessons); })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    };

    const fetchInstructorLessons = (instructorName) => {
        fetch(`${API_URL}/backend/lessons/get_instructor_lessons.php?instructor_name=${encodeURIComponent(instructorName)}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    setInstructorLessons(data.lessons);
                    setInstructorRating(data.average_rating);
                    setTotalReviews(data.total_reviews);
                    setInstructorReviews(data.reviews);
                    setInstructorEarnings(data.total_earnings);
                    setInstructorChartData(data.chart_data || []); // Capture chart data
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    };

    const fetchAdminData = () => {
        fetch(`${API_URL}/backend/lessons/get_admin_stats.php`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    setAdminStats(data.stats);
                    setRecentBookings(data.recentBookings);
                    setChartData(data.chartData);
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    };

    const confirmCancel = async () => {
        if (!lessonToDelete) return;
        try {
            const response = await fetch(`${API_URL}/backend/lessons/cancel_lesson.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lesson_id: lessonToDelete.id })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setLessons(lessons.filter(lesson => lesson.id !== lessonToDelete.id));
                setToast({ message: "Lesson cancelled successfully.", type: "success" });
            } else { setToast({ message: result.message, type: "error" }); }
        } catch (error) { setToast({ message: "Could not connect to server.", type: "error" }); }
        finally { setLessonToDelete(null); }
    };

    const handleCompleteClick = (lesson) => {
        setLessonToComplete(lesson);
        setSelectedSkills([]);
    };

    const toggleSkill = (skill) => {
        if (selectedSkills.includes(skill)) {
            setSelectedSkills(selectedSkills.filter(s => s !== skill));
        } else {
            setSelectedSkills([...selectedSkills, skill]);
        }
    };

    const submitCompleteLesson = async () => {
        if (!lessonToComplete) return;
        try {
            const response = await fetch(`${API_URL}/backend/lessons/complete_lesson.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lesson_id: lessonToComplete.id,
                    skills: selectedSkills.join(', ')
                })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setInstructorLessons(instructorLessons.map(l =>
                    l.id === lessonToComplete.id ? { ...l, status: 'Completed', skills_taught: selectedSkills.join(', ') } : l
                ));
                setToast({ message: "Lesson completed and skills saved!", type: "success" });
                setLessonToComplete(null);
            } else { setToast({ message: result.message, type: "error" }); }
        } catch (error) { setToast({ message: "Could not connect to server.", type: "error" }); }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const toggleTheme = () => {
        if (darkMode) {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            setDarkMode(false);
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            setDarkMode(true);
        }
    };

    if (!user || isLoading) return <LoadingSpinner />;

    const DashboardHeader = ({ title, subtitle, icon }) => (
        <div className="dashboard-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ width: '65px', height: '65px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', border: '3px solid #16a36a', flexShrink: 0 }}>
                    {user.avatar ? <img src={`${API_URL}/backend/uploads/${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>👤</div>}
                </div>
                <div>
                    <h1 style={{ margin: 0, fontSize: '28px', color: 'var(--header-text)' }}>{title} {icon}</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '5px', fontSize: '14px' }}>{subtitle}</p>
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button onClick={toggleTheme} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }} title="Toggle Dark Mode">
                    {darkMode ? '🌞' : '🌙'}
                </button>
                <NotificationBell userId={user.id} API_URL={API_URL} />
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
        </div>
    );

    // ==========================================
    // --- ADMIN DASHBOARD VIEW ---
    // ==========================================
    if (user.role === 'admin') {
        return (
            <div className="dashboard-container">
                {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}
                <div className="sidebar">
                    <h2>SmartDrive</h2>
                    <div className="sidebar-nav">
                        <Link to="/dashboard" className="active">Admin Overview</Link>
                        <Link to="/manage-users">Manage Users</Link>
                        <Link to="/manage-documents">Student Docs 📄</Link>
                        <Link to="/manage-fleet">Manage Fleet 🚗</Link>
                        <Link to="/settings">Settings</Link>
                    </div>
                </div>
                <div className="dashboard-content">
                    <div className="dashboard-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ width: '65px', height: '65px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', border: '3px solid #16a36a', flexShrink: 0 }}>
                                {user.avatar ? <img src={`${API_URL}/backend/uploads/${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>👤</div>}
                            </div>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '28px', color: 'var(--header-text)' }}>Admin Portal, {user.name}! 👑</h1>
                                <p style={{ color: 'var(--text-muted)', marginTop: '5px', fontSize: '14px' }}>School Management Dashboard</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <a href={`${API_URL}/backend/lessons/export_reports.php`} target="_blank" rel="noreferrer" className="primary-button" style={{ textDecoration: 'none', background: '#3b82f6', display: 'inline-block' }}>Export CSV 📊</a>
                            <button onClick={toggleTheme} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }} title="Toggle Dark Mode">
                                {darkMode ? '🌞' : '🌙'}
                            </button>
                            <NotificationBell userId={user.id} API_URL={API_URL} />
                            <button onClick={handleLogout} className="logout-btn">Logout</button>
                        </div>
                    </div>
                    <div className="dashboard-cards">
                        <div className="dash-card" style={{ borderTop: '4px solid #3b82f6' }}><h3>🎓 Total Students</h3><h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>{adminStats?.students || 0}</h2></div>
                        <div className="dash-card" style={{ borderTop: '4px solid #16a36a' }}><h3>👨‍🏫 Total Instructors</h3><h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>{adminStats?.instructors || 0}</h2></div>
                        <div className="dash-card" style={{ borderTop: '4px solid #f59e0b' }}><h3>📅 Total Lessons</h3><h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>{adminStats?.lessons || 0}</h2></div>
                        <div className="dash-card" style={{ borderTop: '4px solid #8b5cf6' }}><h3>💰 Total Revenue</h3><h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>R {adminStats?.revenue || 0}</h2></div>
                    </div>
                    <div className="dash-card" style={{ marginTop: '30px', gridColumn: '1 / -1' }}>
                        <h3>📊 Lessons per Instructor</h3>
                        <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
                            <ResponsiveContainer>
                                <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                                    <XAxis dataKey="instructor_name" tick={{fill: 'var(--text-muted)'}} />
                                    <YAxis allowDecimals={false} tick={{fill: 'var(--text-muted)'}} />
                                    <Tooltip cursor={{fill: 'var(--border-color)'}} contentStyle={{ borderRadius: '8px', border: 'none', background: 'var(--bg-card)', color: 'var(--text-main)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="bookings" fill="#16a36a" radius={[4, 4, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="dash-card" style={{ marginTop: '30px', gridColumn: '1 / -1' }}>
                        <h3>📋 Recent Bookings (School Wide)</h3>
                        <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead><tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '14px' }}><th style={{ padding: '10px' }}>Student</th><th style={{ padding: '10px' }}>Instructor</th><th style={{ padding: '10px' }}>Date & Time</th><th style={{ padding: '10px' }}>Status</th></tr></thead>
                                <tbody>
                                {recentBookings.length === 0 ? (<tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No bookings found.</td></tr>) : (
                                    recentBookings.map((booking) => (
                                        <tr key={booking.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                            <td style={{ padding: '10px', fontWeight: 'bold', color: 'var(--header-text)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '30px', height: '30px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', flexShrink: 0 }}>
                                                    {booking.student_avatar ? (
                                                        <img src={`${API_URL}/backend/uploads/${booking.student_avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '14px' }}>👤</div>}
                                                </div>
                                                {booking.student_name}
                                            </td>
                                            <td style={{ padding: '10px', color: '#16a36a', fontWeight: 'bold' }}>{booking.instructor_name}</td>
                                            <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{new Date(booking.lesson_date).toLocaleDateString()} at {new Date(booking.lesson_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                            <td style={{ padding: '10px' }}><span style={{ background: booking.status === 'Completed' ? '#e0f2fe' : '#dcfce7', color: booking.status === 'Completed' ? '#0284c7' : '#16a34a', padding: '3px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }}>{booking.status}</span></td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // --- INSTRUCTOR DASHBOARD VIEW ---
    // ==========================================
    if (user.role === 'instructor') {
        const upcomingLessons = instructorLessons.filter(l => l.status === 'Scheduled');
        const completedLessons = instructorLessons.filter(l => l.status === 'Completed');
        const uniqueStudents = [...new Set(instructorLessons.map(l => l.student_name))];

        return (
            <div className="dashboard-container">
                {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

                {/* Skills Completion Modal */}
                {lessonToComplete && (
                    <div className="modal-overlay">
                        <div className="modal-content" style={{ maxWidth: '500px' }}>
                            <h3>Complete Lesson</h3>
                            <p>What skills did you teach <strong>{lessonToComplete.student_name}</strong> in this lesson?</p>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', margin: '20px 0' }}>
                                {SKILLS_LIST.map(skill => (
                                    <label key={skill} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px', background: selectedSkills.includes(skill) ? '#dcfce7' : 'var(--bg-main)', borderRadius: '8px', border: `1px solid ${selectedSkills.includes(skill) ? '#16a36a' : 'var(--border-color)'}` }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedSkills.includes(skill)}
                                            onChange={() => toggleSkill(skill)}
                                            style={{ width: '18px', height: '18px', accentColor: '#16a36a' }}
                                        />
                                        <span style={{ fontWeight: 'bold', color: selectedSkills.includes(skill) ? '#16a36a' : 'var(--text-main)' }}>{skill}</span>
                                    </label>
                                ))}
                            </div>

                            <div className="modal-actions">
                                <button className="btn-secondary" onClick={() => setLessonToComplete(null)}>Cancel</button>
                                <button className="primary-button" onClick={submitCompleteLesson}>Save & Complete</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Medical Info Modal */}
                {studentToView && (
                    <div className="modal-overlay">
                        <div className="modal-content" style={{ textAlign: 'left' }}>
                            <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>🚑 Medical Profile: {studentToView.student_name}</h3>

                            <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid var(--border-color)' }}>
                                <p style={{ margin: '0 0 10px 0', color: 'var(--text-main)' }}><strong>Blood Type:</strong> {studentToView.blood_type || 'Unknown'}</p>
                                <p style={{ margin: 0, color: 'var(--text-main)' }}><strong>Conditions/Allergies:</strong><br/> {studentToView.medical_conditions || 'None reported'}</p>
                            </div>

                            <div style={{ background: '#fef2f2', padding: '15px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                                <h4 style={{ color: '#dc2626', margin: '0 0 10px 0', fontSize: '14px' }}>IN CASE OF EMERGENCY:</h4>
                                <p style={{ margin: '0 0 5px 0', color: '#7f1d1d' }}><strong>Contact:</strong> {studentToView.emergency_contact_name || 'Not provided'}</p>
                                <p style={{ margin: 0, color: '#7f1d1d' }}><strong>Phone:</strong> {studentToView.emergency_contact_phone || 'Not provided'}</p>
                            </div>

                            <div className="modal-actions" style={{ marginTop: '20px' }}>
                                <button className="primary-button" onClick={() => setStudentToView(null)}>Close</button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="sidebar">
                    <h2>SmartDrive</h2>
                    <div className="sidebar-nav">
                        <Link to="/dashboard" className="active">Instructor Overview</Link>
                        <Link to="/manage-documents">Student Docs 📄</Link>
                        <Link to="/settings">Settings</Link>
                    </div>
                </div>
                <div className="dashboard-content">
                    <DashboardHeader title={`Instructor Portal, ${user.name}!`} subtitle={`Logged in as: ${user.email}`} icon="👨‍🏫" />

                    <div className="dashboard-cards">
                        <div className="dash-card">
                            <h3>📅 Upcoming Lessons</h3>
                            {upcomingLessons.length === 0 ? (
                                <p>You have no upcoming lessons scheduled.</p>
                            ) : (
                                <ul style={{ listStyleType: 'none', padding: 0, marginTop: '10px' }}>
                                    {upcomingLessons.map((lesson) => (
                                        <li key={lesson.id} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <strong style={{ color: '#16a36a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', flexShrink: 0 }}>
                                                        {lesson.student_avatar ? (
                                                            <img src={`${API_URL}/backend/uploads/${lesson.student_avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        ) : <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '14px' }}>👤</div>}
                                                    </div>
                                                    {lesson.student_name}
                                                    <button
                                                        onClick={() => setStudentToView(lesson)}
                                                        style={{ background: '#fee2e2', color: '#ef4444', border: 'none', padding: '2px 8px', borderRadius: '10px', fontSize: '10px', cursor: 'pointer', fontWeight: 'bold' }}
                                                    >
                                                        🚑 Medical Info
                                                    </button>
                                                </strong>
                                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(lesson.lesson_date).toLocaleDateString()} at {new Date(lesson.lesson_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <button onClick={() => handleCompleteClick(lesson)} className="btn-secondary" style={{ padding: '5px 10px', fontSize: '12px' }}>Complete</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="dash-card">
                            <h3>📜 Teaching History</h3>
                            {completedLessons.length === 0 ? (
                                <p>You haven't completed any lessons yet.</p>
                            ) : (
                                <ul style={{ listStyleType: 'none', padding: 0, marginTop: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                                    {completedLessons.map((lesson) => (
                                        <li key={lesson.id} style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div>
                                                    <strong style={{ color: 'var(--header-text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ width: '25px', height: '25px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', flexShrink: 0 }}>
                                                            {lesson.student_avatar ? (
                                                                <img src={`${API_URL}/backend/uploads/${lesson.student_avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                            ) : <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '12px' }}>👤</div>}
                                                        </div>
                                                        {lesson.student_name}
                                                    </strong>
                                                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(lesson.lesson_date).toLocaleDateString()}</span>
                                                    {lesson.skills_taught && (
                                                        <div style={{ marginTop: '5px', display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                                            {lesson.skills_taught.split(', ').map((skill, i) => (
                                                                <span key={i} style={{ background: 'var(--bg-main)', color: 'var(--text-muted)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>{skill}</span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <span style={{ background: '#e0f2fe', color: '#0284c7', padding: '3px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold' }}>Done</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="dash-card" style={{ borderTop: '4px solid #f59e0b' }}>
                            <h3>⭐ My Rating</h3>
                            <h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>{instructorRating} <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>/ 5.0</span></h2>
                            <p style={{ color: '#f59e0b', fontSize: '20px' }}>{'★'.repeat(Math.round(instructorRating))}{'☆'.repeat(5 - Math.round(instructorRating))}</p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}</p>
                        </div>

                        <div className="dash-card" style={{ borderTop: '4px solid #8b5cf6' }}>
                            <h3>💰 My Earnings</h3>
                            <h2 style={{ color: 'var(--header-text)', fontSize: '32px', marginTop: '10px' }}>R {instructorEarnings}</h2>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '5px' }}>Based on {completedLessons.length} completed lessons</p>
                        </div>

                        <div className="dash-card">
                            <h3>🎓 My Students</h3>
                            {uniqueStudents.length === 0 ? (<p>You currently have no assigned students.</p>) : (
                                <ul style={{ listStyleType: 'none', padding: 0, marginTop: '10px' }}>
                                    {uniqueStudents.map((student, index) => (<li key={index} style={{ marginBottom: '8px', fontSize: '14px', color: 'var(--text-main)' }}>👤 {student}</li>))}
                                </ul>
                            )}
                        </div>

                        <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                            <h3>💬 Student Feedback</h3>
                            {instructorReviews.length === 0 ? (<p>No written feedback yet.</p>) : (
                                <div style={{ maxHeight: '250px', overflowY: 'auto', marginTop: '10px' }}>
                                    {instructorReviews.map((review, index) => (
                                        <div key={index} style={{ padding: '15px 0', borderBottom: '1px solid var(--border-color)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                <strong style={{ color: 'var(--header-text)' }}>{review.student_name}</strong>
                                                <span style={{ color: '#f59e0b', fontSize: '14px' }}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                                            </div>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic' }}>"{review.comment || 'No comment provided.'}"</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* NEW: Instructor Earnings Chart */}
                        {instructorChartData.length > 0 && (
                            <div className="dash-card" style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                                <h3>📈 Monthly Earnings & Lessons</h3>
                                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                                    Your completed lessons and earnings grouped by month.
                                </p>
                                <div style={{ width: '100%', height: 300 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={instructorChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                                            <XAxis dataKey="month_label" tick={{fill: 'var(--text-muted)'}} />
                                            <YAxis yAxisId="left" orientation="left" stroke="#8b5cf6" tick={{fill: 'var(--text-muted)'}} />
                                            <YAxis yAxisId="right" orientation="right" stroke="#16a36a" tick={{fill: 'var(--text-muted)'}} />
                                            <Tooltip
                                                cursor={{fill: 'var(--border-color)'}}
                                                contentStyle={{ borderRadius: '8px', border: 'none', background: 'var(--bg-card)', color: 'var(--text-main)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            />
                                            <Bar yAxisId="right" dataKey="earnings" name="Earnings (R)" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                                            <Bar yAxisId="left" dataKey="lessons_count" name="Lessons" fill="#16a36a" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ==========================================
    // --- STUDENT DASHBOARD VIEW ---
    // ==========================================
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(l => l.status === 'Completed').length;
    const progressPercentage = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

    // Calculate skills mastered
    const allSkills = lessons.filter(l => l.status === 'Completed' && l.skills_taught).flatMap(l => l.skills_taught.split(', '));
    const uniqueSkillsMastered = [...new Set(allSkills)];
    const skillsPercentage = Math.round((uniqueSkillsMastered.length / SKILLS_LIST.length) * 100);

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}
            {lessonToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Cancel Lesson?</h3>
                        <p>Are you sure you want to cancel your lesson with <strong>{lessonToDelete.instructor_name}</strong> on {new Date(lessonToDelete.lesson_date).toLocaleString()}?</p>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setLessonToDelete(null)}>Keep It</button>
                            <button className="btn-danger" onClick={confirmCancel}>Yes, Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard" className="active">Overview</Link>
                    <Link to="/book-lesson">Book a Lesson</Link>
                    <Link to="/my-lessons">My Lessons</Link>
                    <Link to="/learner-prep">Learner Prep 🎓</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <DashboardHeader title={`Welcome back, ${user.name}!`} subtitle={`Logged in as: ${user.email}`} icon="🚗" />

                {nextLesson && (
                    <div style={{ background: 'linear-gradient(120deg, #123b70, #16a36a)', color: 'white', padding: '20px', borderRadius: '12px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'normal', opacity: 0.9 }}>Your next lesson with</h2>
                            <h1 style={{ margin: '5px 0 0 0', fontSize: '24px' }}>{nextLesson.instructor_name} 🚗</h1>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontSize: '14px', opacity: 0.9 }}>Starts in:</p>
                            <h2 style={{ margin: '5px 0 0 0', fontSize: '28px', color: '#fef08a' }}>{timeLeft}</h2>
                        </div>
                    </div>
                )}

                <div className="dashboard-cards">
                    <div className="dash-card">
                        <h3>📅 Upcoming Lessons</h3>
                        {lessons.filter(l => l.status === 'Scheduled').length === 0 ? (<p>You have no upcoming lessons scheduled. Book one today!</p>) : (
                            <ul style={{ listStyleType: 'none', padding: 0, marginTop: '10px' }}>
                                {lessons.filter(l => l.status === 'Scheduled').map((lesson) => (
                                    <li key={lesson.id} style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <strong style={{ color: '#16a36a' }}>{lesson.instructor_name}</strong><br/>
                                            <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{new Date(lesson.lesson_date).toLocaleDateString()} at {new Date(lesson.lesson_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <button onClick={() => setLessonToDelete(lesson)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '12px' }}>Cancel</button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="dash-card">
                        <h3>🏆 Skills Mastered</h3>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                            You have mastered <strong>{uniqueSkillsMastered.length}</strong> out of <strong>{SKILLS_LIST.length}</strong> core driving skills.
                        </p>
                        <div style={{ width: '100%', background: 'var(--border-color)', borderRadius: '10px', height: '10px', marginBottom: '15px' }}>
                            <div style={{ width: `${skillsPercentage}%`, background: '#8b5cf6', borderRadius: '10px', height: '10px', transition: '0.3s' }}></div>
                        </div>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                            {uniqueSkillsMastered.map((skill, index) => (
                                <span key={index} style={{ background: '#f0fdf4', color: '#16a36a', border: '1px solid #bbf7d0', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>
                                    ✓ {skill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="dash-card">
                        <h3>📈 Lesson Progress</h3>
                        <p>You have completed <strong>{completedLessons}</strong> out of <strong>{totalLessons}</strong> total lessons.</p>
                        <div style={{ width: '100%', background: 'var(--border-color)', borderRadius: '10px', marginTop: '15px', height: '10px' }}>
                            <div style={{ width: `${progressPercentage}%`, background: '#16a36a', borderRadius: '10px', height: '10px', transition: '0.3s' }}></div>
                        </div>
                        <p style={{ textAlign: 'right', marginTop: '5px', fontSize: '12px', fontWeight: 'bold', color: '#16a36a' }}>{progressPercentage}%</p>
                    </div>

                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <h3>👨‍🏫 Your Instructor</h3>
                        {lessons.filter(l => l.status === 'Scheduled').length > 0 ? (
                            <p>Your next lesson is with <strong style={{ color: '#16a36a', fontSize: '16px' }}>{lessons.filter(l => l.status === 'Scheduled')[0].instructor_name}</strong>.</p>
                        ) : (
                            <p>No upcoming lessons. Book a lesson to see your instructor here.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;