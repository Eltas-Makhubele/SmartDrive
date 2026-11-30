import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('student'); // NEW: Default role is student
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch('http://localhost/smartdrive/backend/auth/register.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password,
                    role: role // NEW: Send role to backend
                }),
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert("Account created successfully! Please sign in.");
                navigate('/login');
            } else {
                setError(result.message);
            }

        } catch (error) {
            console.error("Error connecting to server:", error);
            setError("Could not connect to the server. Is Apache running?");
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h2>Join <span className="logo-highlight">SmartDrive</span></h2>
                <p>Create an account to start your journey.</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Confirm Password</label>
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </div>

                    {/* NEW: Role Selection Dropdown */}
                    <div className="form-group">
                        <label>I am registering as a...</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)} required>
                            <option value="student">Student (I want to learn to drive)</option>
                            <option value="instructor">Instructor (I want to teach driving)</option>
                        </select>
                    </div>

                    <button type="submit" className="primary-button" style={{ width: '100%', marginTop: '10px' }}>
                        Create Account
                    </button>
                </form>

                <p className="login-footer">
                    Already have an account? <Link to="/login">Sign in here</Link>
                </p>
                <Link to="/" className="back-home">← Back to Home</Link>
            </div>
        </div>
    );
}

export default Register;