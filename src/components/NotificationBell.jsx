import { useState, useEffect, useRef } from 'react';

function NotificationBell({ userId, API_URL }) {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const fetchNotifications = () => {
        if (!userId) return;
        fetch(`${API_URL}/backend/auth/get_notifications.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setNotifications(data.notifications); })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchNotifications();
        // Poll every 30 seconds for new notifications
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [userId]);

    // Use Number() to guarantee we are comparing a number, not a string
    const unreadCount = notifications.filter(n => Number(n.is_read) === 0).length;

    const handleToggle = async () => {
        const isOpening = !isOpen;
        setIsOpen(isOpening);

        // If opening the dropdown and there are unread notifications
        if (isOpening && unreadCount > 0) {
            // 1. OPTIMISTIC UI: Instantly hide the badge
            setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));

            // 2. Sync with the database
            try {
                const response = await fetch(`${API_URL}/backend/auth/mark_notifications_read.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_id: userId })
                });
                const result = await response.json();

                if (result.status !== 'success') {
                    console.error("Failed to mark as read:", result.message);
                    // If it fails, fetch the real state from the DB to revert the UI
                    fetchNotifications();
                }
            } catch (err) {
                console.error("Error connecting to server:", err);
                // If it fails, fetch the real state from the DB to revert the UI
                fetchNotifications();
            }
        }
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
            <button onClick={handleToggle} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', position: 'relative', padding: '5px' }}>
                🔔
                {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: '0', right: '0', background: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '10px', fontWeight: 'bold' }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div style={{ position: 'absolute', top: '40px', right: '0', width: '300px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1000, maxHeight: '300px', overflowY: 'auto' }}>
                    <div style={{ padding: '10px', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold', color: 'var(--header-text)' }}>Notifications</div>
                    {notifications.length === 0 ? (
                        <div style={{ padding: '15px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>No notifications.</div>
                    ) : (
                        <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                            {notifications.map(n => (
                                <li key={n.id} style={{
                                    padding: '10px 15px',
                                    borderBottom: '1px solid var(--border-color)',
                                    fontSize: '13px',
                                    background: Number(n.is_read) === 1 ? 'var(--bg-card)' : 'var(--bg-main)',
                                    color: 'var(--text-main)'
                                }}>
                                    {n.message}
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                        {new Date(n.created_at).toLocaleString()}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

export default NotificationBell;