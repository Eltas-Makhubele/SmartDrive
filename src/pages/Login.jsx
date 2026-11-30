import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [toast, setToast] = useState(null); // Using Toast now instead of alert
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost/smartdrive/backend/auth/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                }),
            });

            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Welcome back, " + result.user.name + "!", type: "success" });

                // Save the user data to the browser's memory
                localStorage.setItem('user', JSON.stringify(result.user));

                // Wait a brief moment so they can see the toast before redirecting
                setTimeout(() => navigate('/dashboard'), 1000);
            } else {
                setToast({ message: result.message, type: "error" });
            }

        } catch (error) {
            console.error("Error connecting to server:", error);
            setToast({ message: "Could not connect to the server. Is Apache running?", type: "error" });
        }
    };

    return (
        <div className="login-page">
            {/* Toast Notification */}
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="login-card">
                <h2>Welcome Back to <span className="logo-highlight">SmartDrive</span></h2>
                <p>Sign in to manage your lessons.</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {/* NEW: Forgot Password Link */}
                    <div style={{ textAlign: 'right', marginBottom: '15px' }}>
                        <Link to="/forgot-password" style={{ fontSize: '13px', color: '#64748b', fontWeight: 'bold' }}>
                            Forgot Password?
                        </Link>
                    </div>

                    <button type="submit" className="primary-button" style={{ width: '100%' }}>
                        Sign In
                    </button>
                </form>

                <p className="login-footer">
                    Don't have an account? <Link to="/register">Register here</Link>
                </p>
                <Link to="/" className="back-home">← Back to Home</Link>
            </div>
        </div>
    );
}

export default Login;