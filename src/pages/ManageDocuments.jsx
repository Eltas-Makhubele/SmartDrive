import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

function ManageDocuments() {
    const [user, setUser] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role !== 'admin' && parsedUser.role !== 'instructor') {
            navigate('/dashboard');
            return;
        }
        setUser(parsedUser);
        fetchDocuments();
    }, [navigate]);

    const fetchDocuments = () => {
        fetch(`${API_URL}/backend/auth/get_documents.php`) // No user_id fetches ALL documents
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') setDocuments(data.documents);
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    };

    if (!user || isLoading) return <LoadingSpinner />;

    return (
        <div className="dashboard-container">
            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    {user.role === 'admin' ? (
                        <>
                            <Link to="/dashboard">Admin Overview</Link>
                            <Link to="/manage-users">Manage Users</Link>
                            <Link to="/manage-documents" className="active">Student Docs 📄</Link>
                            <Link to="/settings">Settings</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/dashboard">Instructor Overview</Link>
                            <Link to="/manage-documents" className="active">Student Docs 📄</Link>
                            <Link to="/settings">Settings</Link>
                        </>
                    )}
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Student Documents 📄</h1>
                    <p style={{ color: '#64748b', marginTop: '5px' }}>Review documents uploaded by learners for their K53 test.</p>
                </div>

                <div className="dash-card" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '14px' }}>
                            <th style={{ padding: '15px 10px' }}>Student</th>
                            <th style={{ padding: '15px 10px' }}>Document Type</th>
                            <th style={{ padding: '15px 10px' }}>Date Uploaded</th>
                            <th style={{ padding: '15px 10px' }}>Status</th>
                            <th style={{ padding: '15px 10px' }}>Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {documents.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No documents uploaded yet.</td></tr>
                        ) : (
                            documents.map(doc => (
                                <tr key={doc.id} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '14px' }}>
                                    <td style={{ padding: '15px 10px' }}>
                                        <strong style={{ color: '#123b70' }}>{doc.student_name}</strong><br/>
                                        <span style={{ fontSize: '12px', color: '#64748b' }}>{doc.student_email}</span>
                                    </td>
                                    <td style={{ padding: '15px 10px', fontWeight: 'bold' }}>{doc.doc_type}</td>
                                    <td style={{ padding: '15px 10px', color: '#64748b' }}>{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <span style={{ background: '#fef08a', color: '#854d0e', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>{doc.status}</span>
                                    </td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <a
                                            href={`${API_URL}/backend/uploads/documents/${doc.file_name}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{ background: '#3b82f6', color: 'white', padding: '6px 12px', borderRadius: '5px', fontSize: '12px', textDecoration: 'none', fontWeight: 'bold' }}
                                        >
                                            View File
                                        </a>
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

export default ManageDocuments;