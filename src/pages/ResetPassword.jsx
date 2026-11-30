import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Toast from '../components/Toast';

function ResetPassword() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [toast, setToast] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [token, setToken] = useState('');

    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Extract the token from the URL (e.g., /reset-password?token=abc123)
        const queryParams = new URLSearchParams(location.search);
        const tokenParam = queryParams.get('token');

        if (!tokenParam) {
            setToast({ message: "Invalid or missing reset token.", type: "error" });
        } else {
            setToken(tokenParam);
        }
    }, [location]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setToast({ message: "Passwords do not match!", type: "error" });
            return;
        }
        if (newPassword.length < 6) {
            setToast({ message: "Password must be at least 6 characters.", type: "error" });
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('http://localhost/smartdrive/backend/auth/reset_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, new_password: newPassword })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setToast({ message: "Password reset successfully! Redirecting...", type: 'success' });
                setTimeout(() => navigate('/login'), 2000);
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
                <h2>Set New Password</h2>
                <p>Enter a strong new password for your account.</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>New Password</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="primary-button" style={{ width: '100%' }} disabled={isLoading || !token}>
                        {isLoading ? 'Resetting...' : 'Reset Password'}
                    </button>
                </form>

                <p className="login-footer">
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ResetPassword;