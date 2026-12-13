import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [userToDelete, setUserToDelete] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setCurrentUser(parsedUser);
            if (parsedUser.role !== 'admin') {
                navigate('/dashboard');
                return;
            }
            fetchUsers();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const fetchUsers = () => {
        fetch(`${API_URL}/backend/auth/get_all_users.php`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') setUsers(data.users);
            })
            .catch(err => console.error("Error fetching users:", err))
            .finally(() => setIsLoading(false));
    };

    const handleRoleChange = async (userId, newRole) => {
        if (userId === currentUser.id) {
            setToast({ message: "You cannot change your own role.", type: "error" });
            return;
        }

        try {
            const response = await fetch(`${API_URL}/backend/auth/update_user_role.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId, role: newRole })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
                setToast({ message: "User role updated successfully!", type: "success" });
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    const confirmDeleteUser = async () => {
        if (!userToDelete) return;

        try {
            const response = await fetch(`${API_URL}/backend/auth/delete_user.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userToDelete.id })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setUsers(users.filter(u => u.id !== userToDelete.id));
                setToast({ message: "User deleted successfully.", type: "success" });
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        } finally {
            setUserToDelete(null);
        }
    };

    if (isLoading) return <LoadingSpinner />;

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            {userToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Delete User?</h3>
                        <p>Are you sure you want to permanently delete <strong>{userToDelete.name}</strong>? All of their booked lessons will also be deleted. This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setUserToDelete(null)}>Cancel</button>
                            <button className="btn-danger" onClick={confirmDeleteUser}>Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard">Admin Overview</Link>
                    <Link to="/manage-users" className="active">Manage Users</Link>
                    <Link to="/manage-documents">Student Docs 📄</Link>
                    <Link to="/manage-fleet">Manage Fleet 🚗</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h1>Manage Users 👥</h1>
                        <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>View, promote, or remove registered accounts.</p>
                    </div>
                </div>

                <div className="dash-card" style={{ overflowX: 'auto' }}>

                    <div style={{ marginBottom: '20px' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', maxWidth: '400px', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)', fontSize: '15px' }}
                        />
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '14px' }}>
                            <th style={{ padding: '15px 10px' }}>ID</th>
                            <th style={{ padding: '15px 10px' }}>User</th>
                            <th style={{ padding: '15px 10px' }}>Email</th>
                            <th style={{ padding: '15px 10px' }}>Role</th>
                            <th style={{ padding: '15px 10px' }}>Change Role</th>
                            <th style={{ padding: '15px 10px' }}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredUsers.length === 0 ? (
                            <tr><td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No users found matching "{searchTerm}"</td></tr>
                        ) : (
                            filteredUsers.map((u) => (
                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                                    <td style={{ padding: '15px 10px', color: 'var(--text-muted)' }}>#{u.id}</td>

                                    {/* Added Avatar to Manage Users */}
                                    <td style={{ padding: '15px 10px', fontWeight: 'bold', color: 'var(--header-text)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', overflow: 'hidden', background: 'var(--border-color)', flexShrink: 0 }}>
                                            {u.avatar ? (
                                                <img src={`${API_URL}/backend/uploads/${u.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '16px' }}>👤</div>}
                                        </div>
                                        {u.name} {u.id === currentUser.id && "(You)"}
                                    </td>

                                    <td style={{ padding: '15px 10px', color: 'var(--text-muted)' }}>{u.email}</td>
                                    <td style={{ padding: '15px 10px' }}>
                                            <span style={{ background: u.role === 'admin' ? '#fef08a' : u.role === 'instructor' ? '#dcfce7' : '#e0f2fe', color: u.role === 'admin' ? '#854d0e' : u.role === 'instructor' ? '#16a34a' : '#0284c7', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', textTransform: 'capitalize' }}>
                                                {u.role}
                                            </span>
                                    </td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <select value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value)} disabled={u.id === currentUser.id} style={{ padding: '5px', borderRadius: '5px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-main)', cursor: u.id === currentUser.id ? 'not-allowed' : 'pointer' }}>
                                            <option value="student">Student</option>
                                            <option value="instructor">Instructor</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <button onClick={() => setUserToDelete(u)} disabled={u.id === currentUser.id} style={{ background: u.id === currentUser.id ? 'var(--border-color)' : '#ef4444', color: u.id === currentUser.id ? 'var(--text-muted)' : 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: u.id === currentUser.id ? 'not-allowed' : 'pointer', fontSize: '12px' }}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ManageUsers;