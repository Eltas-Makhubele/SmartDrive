import { useState, useEffect, useRef } from 'react';
import Toast from './Toast';

function ChatModal({ currentUser, otherUser, API_URL, onClose }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [toast, setToast] = useState(null);
    const messagesEndRef = useRef(null);

    const fetchMessages = () => {
        if (!currentUser?.id || !otherUser?.id) return;
        fetch(`${API_URL}/backend/auth/get_messages.php?user1=${currentUser.id}&user2=${otherUser.id}`)
            .then(res => res.json())
            .then(data => { if (data.status === 'success') setMessages(data.messages); })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [currentUser.id, otherUser.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const response = await fetch(`${API_URL}/backend/auth/send_message.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sender_id: currentUser.id,
                    receiver_id: otherUser.id,
                    message: newMessage
                })
            });
            const result = await response.json();

            if (result.status === 'success') {
                setNewMessage(''); // Clear input ONLY on success
                fetchMessages();
            } else {
                setToast({ message: result.message || "Failed to send message.", type: "error" });
            }
        } catch (err) {
            setToast({ message: "Could not connect to server.", type: "error" });
        }
    };

    return (
        <div className="modal-overlay">
            {toast && <div className="toast-container"><Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /></div>}

            <div className="modal-content" style={{ maxWidth: '500px', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '80vh', maxHeight: '600px' }}>
                <div style={{ padding: '15px 20px', background: '#123b70', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '18px' }}>💬 Chat with {otherUser.name}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>✕</button>
                </div>

                <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {messages.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginTop: '20px' }}>No messages yet. Say hello!</p>
                    ) : (
                        messages.map((msg) => {
                            const isMine = parseInt(msg.sender_id) === parseInt(currentUser.id);
                            return (
                                <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                                    <div style={{
                                        maxWidth: '75%', padding: '10px 15px', borderRadius: '15px',
                                        background: isMine ? '#16a36a' : 'white',
                                        color: isMine ? 'white' : '#334155',
                                        border: isMine ? 'none' : '1px solid #e2e8f0',
                                        borderBottomRightRadius: isMine ? '2px' : '15px',
                                        borderBottomLeftRadius: isMine ? '15px' : '2px',
                                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                                    }}>
                                        <p style={{ margin: 0, fontSize: '14px' }}>{msg.message}</p>
                                        <span style={{ fontSize: '10px', opacity: 0.7, display: 'block', marginTop: '5px', textAlign: isMine ? 'right' : 'left' }}>
                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSend} style={{ padding: '15px', background: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        style={{ flex: 1, padding: '12px', borderRadius: '25px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                    <button type="submit" className="primary-button" style={{ borderRadius: '25px', padding: '0 20px' }}>Send</button>
                </form>
            </div>
        </div>
    );
}

export default ChatModal;