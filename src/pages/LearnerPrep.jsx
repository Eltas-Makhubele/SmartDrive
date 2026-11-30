import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

function LearnerPrep() {
    const [user, setUser] = useState(null);
    const [checklist, setChecklist] = useState([]);
    const [documents, setDocuments] = useState([]);

    // Upload states
    const [docType, setDocType] = useState('ID Document');
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [toast, setToast] = useState(null);

    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    const defaultChecklist = [
        { id: 1, text: 'Original ID (Smart Card or Green Book)', checked: false },
        { id: 2, text: 'Proof of Residence (not older than 3 months)', checked: false },
        { id: 3, text: 'Two recent passport-sized photos', checked: false },
        { id: 4, text: 'Completed LL1 Application Form', checked: false },
        { id: 5, text: 'Booking fee (Card only, no cash)', checked: false },
    ];

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        const savedChecklist = localStorage.getItem('learner_checklist');
        if (savedChecklist) setChecklist(JSON.parse(savedChecklist));
        else setChecklist(defaultChecklist);

        fetchDocuments(parsedUser.id);
    }, [navigate]);

    const fetchDocuments = (userId) => {
        fetch(`${API_URL}/backend/auth/get_documents.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') setDocuments(data.documents);
            })
            .catch(err => console.error(err));
    };

    const toggleCheck = (id) => {
        const updated = checklist.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
        setChecklist(updated);
        localStorage.setItem('learner_checklist', JSON.stringify(updated));
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setToast({ message: "Please select a file first.", type: "error" });
            return;
        }
        setIsUploading(true);

        const formData = new FormData();
        formData.append('document', file);
        formData.append('user_id', user.id);
        formData.append('doc_type', docType);

        try {
            const response = await fetch(`${API_URL}/backend/auth/upload_document.php`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Document uploaded successfully!", type: 'success' });
                setFile(null); // Reset file input
                fetchDocuments(user.id); // Refresh list
            } else {
                setToast({ message: result.message, type: 'error' });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: 'error' });
        } finally {
            setIsUploading(false);
        }
    };

    if (!user) return <LoadingSpinner />;

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard">Overview</Link>
                    <Link to="/book-lesson">Book a Lesson</Link>
                    <Link to="/my-lessons">My Lessons</Link>
                    <Link to="/learner-prep" className="active">Learner Prep 🎓</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h1>Learner's Licence Prep 🎓</h1>
                        <p style={{ color: '#64748b', marginTop: '5px' }}>Everything you need to pass your K53 test.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        <Link to="/mock-test" className="primary-button" style={{ marginTop: 0, background: '#f59e0b' }}>Take Mock Test 📝</Link>
                        <Link to="/dashboard" className="back-home" style={{ marginTop: 0 }}>← Back</Link>
                    </div>
                </div>

                <div className="dashboard-cards">
                    {/* Document Checklist */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <h3>📋 Document Checklist</h3>
                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '15px' }}>Check off the items you have ready.</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {checklist.map(item => (
                                <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '15px', background: item.checked ? '#f0fdf4' : '#f8fafc', border: item.checked ? '1px solid #16a36a' : '1px solid #e2e8f0', borderRadius: '8px', transition: '0.2s' }}>
                                    <input type="checkbox" checked={item.checked} onChange={() => toggleCheck(item.id)} style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#16a36a' }} />
                                    <span style={{ fontSize: '16px', textDecoration: item.checked ? 'line-through' : 'none', color: item.checked ? '#16a36a' : '#334155' }}>{item.text}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* NEW: Upload Documents Section */}
                    <div className="dash-card" style={{ gridColumn: '1 / -1' }}>
                        <h3>📤 Upload Documents for Review</h3>
                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '15px' }}>Upload your documents here so your instructor or admin can verify them before your test.</p>

                        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                                <label>Document Type</label>
                                <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                                    <option value="ID Document">ID Document</option>
                                    <option value="Proof of Residence">Proof of Residence</option>
                                    <option value="Passport Photos">Passport Photos</option>
                                    <option value="LL1 Application Form">LL1 Application Form</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                                <label>Select File (JPG, PNG, PDF)</label>
                                <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setFile(e.target.files[0])} style={{ padding: '8px', background: 'white', borderRadius: '7px', border: '1px solid #cbd5e1', width: '100%' }} />
                            </div>
                            <button type="submit" className="primary-button" disabled={isUploading} style={{ padding: '12px 25px' }}>
                                {isUploading ? 'Uploading...' : 'Upload File'}
                            </button>
                        </form>

                        {/* List of uploaded documents */}
                        <div style={{ marginTop: '20px' }}>
                            <h4 style={{ color: '#123b70', marginBottom: '10px' }}>Your Uploaded Documents</h4>
                            {documents.length === 0 ? (
                                <p style={{ fontSize: '14px', color: '#64748b' }}>No documents uploaded yet.</p>
                            ) : (
                                <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {documents.map(doc => (
                                        <li key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                            <div>
                                                <strong style={{ color: '#123b70' }}>{doc.doc_type}</strong>
                                                <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>Uploaded on: {new Date(doc.uploaded_at).toLocaleDateString()}</p>
                                            </div>
                                            <span style={{ background: doc.status === 'Pending' ? '#fef08a' : '#dcfce7', color: doc.status === 'Pending' ? '#854d0e' : '#16a34a', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                                                {doc.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* Study Materials & How to Book (Keep your existing code for these two cards) */}
                    {/* ... */}
                </div>
            </div>
        </div>
    );
}

export default LearnerPrep;