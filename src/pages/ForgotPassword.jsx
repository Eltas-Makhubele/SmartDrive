import { useState } from 'react';
import { Link } from 'react-router-dom';
import Toast from '../components/Toast';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [resetLink, setResetLink] = useState('');
    const [toast, setToast] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setResetLink('');

        try {
            const response = await fetch('http://localhost/smartdrive/backend/auth/forgot_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Reset link generated!", type: "success" });
                setResetLink(result.reset_link); // Display the link for local testing
            } else {
                setToast({ message: result.message, type: "error" });
            }
        } catch (error) {
            setToast({ message: "Could not connect to server.", type: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="login-card">
                <h2>Forgot Password?</h2>
                <p>Enter your email address and we'll generate a reset link for you.</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="primary-button" style={{ width: '100%' }} disabled={isLoading}>
                        {isLoading ? 'Generating...' : 'Send Reset Link'}
                    </button>
                </form>

                {/* Show the reset link on screen for testing */}
                {resetLink && (
                    <div style={{ marginTop: '20px', padding: '15px', background: '#f0fdf4', border: '1px solid #16a36a', borderRadius: '8px', wordBreak: 'break-all' }}>
                        <p style={{ fontSize: '14px', color: '#166534', marginBottom: '10px' }}>Email simulation: Click the link below to reset.</p>
                        <a href={resetLink} style={{ color: '#16a36a', fontWeight: 'bold' }}>Reset My Password</a>
                    </div>
                )}

                <p className="login-footer">
                    Remembered it? <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;