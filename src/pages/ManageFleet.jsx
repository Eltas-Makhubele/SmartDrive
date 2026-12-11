import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

function ManageFleet() {
    const [user, setUser] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [vehicleToDelete, setVehicleToDelete] = useState(null);

    // Form states
    const [make, setMake] = useState('');
    const [model, setModel] = useState('');
    const [registration, setRegistration] = useState('');
    const [transmission, setTransmission] = useState('Manual');

    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL || '';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser.role !== 'admin') { navigate('/dashboard'); return; }
            setUser(parsedUser);
            fetchVehicles();
            fetchInstructors();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const fetchVehicles = () => {
        fetch(`${API_URL}/backend/lessons/get_vehicles.php`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setVehicles(data.vehicles); })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false));
    };

    const fetchInstructors = () => {
        fetch(`${API_URL}/backend/lessons/get_instructors.php`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setInstructors(data.instructors); });
    };

    const handleAddVehicle = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_URL}/backend/lessons/add_vehicle.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ make, model, registration, transmission })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setToast({ message: "Vehicle added!", type: "success" });
                setMake(''); setModel(''); setRegistration(''); setTransmission('Manual');
                fetchVehicles();
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (err) { setToast({ message: "Server error.", type: "error" }); }
    };

    const handleAssign = async (vehicleId, instructorId) => {
        try {
            const response = await fetch(`${API_URL}/backend/lessons/assign_vehicle.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vehicle_id: vehicleId, instructor_id: instructorId })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setToast({ message: "Vehicle assigned!", type: "success" });
                fetchVehicles();
            }
        } catch (err) { setToast({ message: "Server error.", type: "error" }); }
    };

    const confirmDelete = async () => {
        if (!vehicleToDelete) return;
        try {
            const response = await fetch(`${API_URL}/backend/lessons/delete_vehicle.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: vehicleToDelete.id })
            });
            const result = await response.json();
            if (result.status === 'success') {
                setVehicles(vehicles.filter(v => v.id !== vehicleToDelete.id));
                setToast({ message: "Vehicle removed.", type: "success" });
            }
        } catch (err) { setToast({ message: "Server error.", type: "error" }); }
        finally { setVehicleToDelete(null); }
    };

    if (!user || isLoading) return <LoadingSpinner />;

    return (
        <div className="dashboard-container">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            {vehicleToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Delete Vehicle?</h3>
                        <p>Are you sure you want to remove <strong>{vehicleToDelete.make} {vehicleToDelete.model} ({vehicleToDelete.registration})</strong> from the fleet?</p>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setVehicleToDelete(null)}>Cancel</button>
                            <button className="btn-danger" onClick={confirmDelete}>Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="sidebar">
                <h2>SmartDrive</h2>
                <div className="sidebar-nav">
                    <Link to="/dashboard">Admin Overview</Link>
                    <Link to="/manage-users">Manage Users</Link>
                    <Link to="/manage-documents">Student Docs 📄</Link>
                    <Link to="/manage-fleet" className="active">Manage Fleet 🚗</Link>
                    <Link to="/settings">Settings</Link>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Vehicle Fleet 🚗</h1>
                    <p style={{ color: '#64748b', marginTop: '5px' }}>Add cars to your school's fleet and assign them to instructors.</p>
                </div>

                {/* Add Vehicle Form */}
                <div className="dash-card" style={{ marginBottom: '30px' }}>
                    <h3>➕ Add New Vehicle</h3>
                    <form onSubmit={handleAddVehicle} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '15px' }}>
                        <div className="form-group" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }}>
                            <label>Make</label>
                            <input type="text" value={make} onChange={e => setMake(e.target.value)} placeholder="e.g. Toyota" required />
                        </div>
                        <div className="form-group" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }}>
                            <label>Model</label>
                            <input type="text" value={model} onChange={e => setModel(e.target.value)} placeholder="e.g. Corolla" required />
                        </div>
                        <div className="form-group" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }}>
                            <label>Registration</label>
                            <input type="text" value={registration} onChange={e => setRegistration(e.target.value)} placeholder="e.g. CA 123-456" required />
                        </div>
                        <div className="form-group" style={{ flex: 1, minWidth: '150px', marginBottom: 0 }}>
                            <label>Transmission</label>
                            <select value={transmission} onChange={e => setTransmission(e.target.value)}>
                                <option value="Manual">Manual</option>
                                <option value="Automatic">Automatic</option>
                            </select>
                        </div>
                        <button type="submit" className="primary-button" style={{ padding: '12px 25px', alignSelf: 'flex-end' }}>Add Vehicle</button>
                    </form>
                </div>

                {/* Vehicle List */}
                <div className="dash-card" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                        <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '14px' }}>
                            <th style={{ padding: '15px 10px' }}>Vehicle</th>
                            <th style={{ padding: '15px 10px' }}>Registration</th>
                            <th style={{ padding: '15px 10px' }}>Transmission</th>
                            <th style={{ padding: '15px 10px' }}>Assigned Instructor</th>
                            <th style={{ padding: '15px 10px' }}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {vehicles.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No vehicles in the fleet yet.</td></tr>
                        ) : (
                            vehicles.map(v => (
                                <tr key={v.id} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '14px' }}>
                                    <td style={{ padding: '15px 10px', fontWeight: 'bold', color: '#123b70' }}>{v.make} {v.model}</td>
                                    <td style={{ padding: '15px 10px' }}>{v.registration}</td>
                                    <td style={{ padding: '15px 10px' }}>{v.transmission}</td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <select
                                            value={v.assigned_instructor_id || ''}
                                            onChange={(e) => handleAssign(v.id, e.target.value)}
                                            style={{ padding: '6px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                                        >
                                            <option value="">-- Unassigned --</option>
                                            {instructors.map(inst => (
                                                <option key={inst.id} value={inst.id}>{inst.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td style={{ padding: '15px 10px' }}>
                                        <button
                                            onClick={() => setVehicleToDelete(v)}
                                            style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '5px', cursor: 'pointer', fontSize: '12px' }}
                                        >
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

export default ManageFleet;