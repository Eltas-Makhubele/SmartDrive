import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

function Settings() {
    const [user, setUser] = useState(null);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [workingDays, setWorkingDays] = useState([]);

    // NEW: Instructor Profile states
    const [bio, setBio] = useState('');
    const [carModel, setCarModel] = useState('');
    const [experience, setExperience] = useState(0);

    // Time Off states
    const [timeOffList, setTimeOffList] = useState([]);
    const [newTimeOffDate, setNewTimeOffDate] = useState('');

    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarUrl, setAvatarUrl] = useState(null);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');

    const [toast, setToast] = useState(null);
    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL || '';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setName(parsedUser.name);
            setEmail(parsedUser.email);

            if (parsedUser.avatar) {
                setAvatarUrl(`${API_URL}/backend/uploads/${parsedUser.avatar}`);
            }

            if (parsedUser.role === 'instructor') {
                const days = parsedUser.working_days ? parsedUser.working_days.split(',') : ['1', '2', '3', '4', '5'];
                setWorkingDays(days);

                // Load new profile fields
                setBio(parsedUser.bio || '');
                setCarModel(parsedUser.car_model || '');
                setExperience(parsedUser.experience_years || 0);

                fetchTimeOff(parsedUser.name);
            }
        } else {
            navigate('/login');
        }
    }, [navigate, API_URL]);

    const fetchTimeOff = (instructorName) => {
        fetch(`${API_URL}/backend/auth/get_time_off.php?instructor_name=${encodeURIComponent(instructorName)}`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setTimeOffList(data.time_off); })
            .catch(err => console.error(err));
    };

    const toggleDay = (dayValue) => {
        if (workingDays.includes(dayValue)) {
            setWorkingDays(workingDays.filter(d => d !== dayValue));
        } else {
            setWorkingDays([...workingDays, dayValue]);
        }
    };

    const handleAddTimeOff = async (e) => {
        e.preventDefault();
        if (!newTimeOffDate) return;

        try {
            const response = await fetch(`${API_URL}/backend/auth/add_time_off.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ instructor_name: user.name, blocked_date: newTimeOffDate })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Time off added!", type: "success" });
                setNewTimeOffDate('');
                fetchTimeOff(user.name);
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const handleDeleteTimeOff = async (id) => {
        try {
            const response = await fetch(`${API_URL}/backend/auth/delete_time_off.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setToast({ message: "Time off removed.", type: "success" });
                fetchTimeOff(user.name);
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const handleAvatarUpload = async (e) => {
        e.preventDefault();
        if (!avatarFile) {
            setToast({ message: "Please select an image first.", type: "error" });
            return;
        }

        const formData = new FormData();
        formData.append('avatar', avatarFile);
        formData.append('user_id', user.id);

        try {
            const response = await fetch(`${API_URL}/backend/auth/upload_avatar.php`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (result.status === 'success') {
                setAvatarUrl(result.avatar_url);
                const fileName = result.avatar_url.split('/').pop();
                const updatedUser = { ...user, avatar: fileName };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                setAvatarFile(null);
                setToast({ message: "Avatar uploaded successfully!", type: "success" });
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const payload = { id: user.id, name: name, email: email };

            if (user.role === 'instructor') {
                payload.working_days = workingDays.join(',');
                payload.bio = bio;
                payload.car_model = carModel;
                payload.experience_years = experience;
            }

            const response = await fetch(`${API_URL}/backend/auth/update_profile.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();

            if (result.status === 'success') {
                const updatedUser = { ...result.user, avatar: user.avatar };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                setToast({ message: "Profile updated successfully!", type: "success" });
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmNewPassword) {
            setToast({ message: "New passwords do not match!", type: "error" });
            return;
        }
        if (newPassword.length < 6) {
            setToast({ message: "New password must be at least 6 characters.", type: "error" });
            return;
        }

        try {
            const response = await fetch(`${API_URL}/backend/auth/change_password.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user.id,
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Password changed successfully!", type: "success" });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    if (!user) return <LoadingSpinner />;

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    {user.role === 'admin' ? (
                        <>
                            <Link to="/dashboard">Admin Overview</Link>
                            <Link to="/manage-users">Manage Users</Link>
                            <Link to="/settings" className="active">Settings</Link>
                        </>
                    ) : user.role === 'instructor' ? (
                        <>
                            <Link to="/dashboard">Instructor Overview</Link>
                            <Link to="/manage-documents">Student Docs 📄</Link>
                            <Link to="/settings" className="active">Settings</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/dashboard">Overview</Link>
                            <Link to="/book-lesson">Book a Lesson</Link>
                            <Link to="/my-lessons">My Lessons</Link>
                            <Link to="/learner-prep">Learner Prep 🎓</Link>
                            <Link to="/settings" className="active">Settings</Link>
                        </>
                    )}
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Account Settings ⚙️</h1>
                </div>

                <div className="login-card" style={{ margin: '0 auto', maxWidth: '600px', textAlign: 'left' }}>

                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <div style={{
                            width: '120px', height: '120px', borderRadius: '50%', margin: '0 auto 15px',
                            background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            overflow: 'hidden', border: '4px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                        }}>
                            {avatarUrl ? (
                                <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <span style={{ fontSize: '40px' }}>👤</span>
                            )}
                        </div>

                        <form onSubmit={handleAvatarUpload} style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setAvatarFile(e.target.files[0])}
                                style={{ fontSize: '12px', maxWidth: '200px' }}
                            />
                            <button type="submit" className="btn-secondary" style={{ padding: '6px 15px', fontSize: '12px' }}>
                                Upload Avatar
                            </button>
                        </form>
                    </div>

                    <div className="settings-divider"></div>

                    <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Profile Information</h2>
                    <form onSubmit={handleUpdateProfile}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>

                        {user.role === 'instructor' && (
                            <>
                                <div className="form-group">
                                    <label>My Working Days</label>
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '5px' }}>
                                        {[
                                            { label: 'Mon', value: '1' }, { label: 'Tue', value: '2' }, { label: 'Wed', value: '3' },
                                            { label: 'Thu', value: '4' }, { label: 'Fri', value: '5' }, { label: 'Sat', value: '6' }, { label: 'Sun', value: '7' }
                                        ].map(day => (
                                            <label key={day.value} style={{
                                                display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer',
                                                background: workingDays.includes(day.value) ? '#dcfce7' : '#f1f5f9',
                                                padding: '8px 12px', borderRadius: '8px', fontSize: '14px',
                                                border: workingDays.includes(day.value) ? '1px solid #16a36a' : '1px solid #e2e8f0',
                                                color: workingDays.includes(day.value) ? '#16a36a' : '#475569',
                                                fontWeight: 'bold', transition: '0.2s'
                                            }}>
                                                <input
                                                    type="checkbox"
                                                    checked={workingDays.includes(day.value)}
                                                    onChange={() => toggleDay(day.value)}
                                                    style={{ display: 'none' }}
                                                />
                                                {day.label}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* NEW: INSTRUCTOR PROFILE DETAILS */}
                                <div className="settings-divider"></div>
                                <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Instructor Profile 🚗</h2>

                                <div style={{ display: 'flex', gap: '15px' }}>
                                    <div className="form-group" style={{ flex: 1 }}>
                                        <label>Car Model</label>
                                        <input
                                            type="text"
                                            value={carModel}
                                            onChange={(e) => setCarModel(e.target.value)}
                                            placeholder="e.g. Toyota Corolla"
                                        />
                                    </div>
                                    <div className="form-group" style={{ flex: 1 }}>
                                        <label>Years of Experience</label>
                                        <input
                                            type="number"
                                            value={experience}
                                            onChange={(e) => setExperience(e.target.value)}
                                            min="0"
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Short Bio</label>
                                    <textarea
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        placeholder="Tell students a bit about yourself and your teaching style..."
                                        style={{ width: '100%', padding: '10px', borderRadius: '7px', border: '1px solid #cbd5e1', minHeight: '80px', fontFamily: 'Arial' }}
                                    ></textarea>
                                </div>
                            </>
                        )}

                        <button type="submit" className="primary-button" style={{ width: '100%', marginTop: '10px' }}>
                            Save Profile
                        </button>
                    </form>

                    {/* TIME OFF SECTION FOR INSTRUCTORS */}
                    {user.role === 'instructor' && (
                        <>
                            <div className="settings-divider"></div>
                            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Time Off & Holidays 🏖️</h2>
                            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '15px' }}>Block specific dates so students cannot book you.</p>

                            <form onSubmit={handleAddTimeOff} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                                <input
                                    type="date"
                                    value={newTimeOffDate}
                                    onChange={(e) => setNewTimeOffDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    required
                                    style={{ flex: 1, padding: '10px', borderRadius: '7px', border: '1px solid #cbd5e1' }}
                                />
                                <button type="submit" className="secondary-button" style={{ padding: '10px 20px' }}>Block Date</button>
                            </form>

                            {timeOffList.length === 0 ? (
                                <p style={{ fontSize: '14px', color: '#64748b' }}>No upcoming time off scheduled.</p>
                            ) : (
                                <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {timeOffList.map(item => (
                                        <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
                                            <span style={{ color: '#dc2626', fontWeight: 'bold' }}>
                                                {new Date(item.blocked_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                            </span>
                                            <button onClick={() => handleDeleteTimeOff(item.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '18px' }}>✕</button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}

                    <div className="settings-divider"></div>

                    <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Change Password</h2>
                    <form onSubmit={handleChangePassword}>
                        <div className="form-group">
                            <label>Current Password</label>
                            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>New Password</label>
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Confirm New Password</label>
                            <input type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="secondary-button" style={{ width: '100%', marginTop: '10px' }}>
                            Update Password
                        </button>
                    </form>

                </div>
            </div>
        </div>
    );
}

export default Settings;