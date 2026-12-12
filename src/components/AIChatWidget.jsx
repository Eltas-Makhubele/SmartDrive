import { useState, useEffect, useRef } from 'react';

// --- SKETCH 1: Gears & Pedals ---
const CarInteriorSketch = () => (
    <div style={{ background: 'white', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #e2e8f0' }}>
        <svg viewBox="0 0 400 250" width="100%" height="auto" style={{ display: 'block' }}>
            <rect width="400" height="250" fill="#f8fafc" rx="10" />
            <circle cx="200" cy="50" r="35" fill="none" stroke="#334155" strokeWidth="8" />
            <line x1="200" y1="15" x2="200" y2="85" stroke="#334155" strokeWidth="5" />
            <line x1="165" y1="50" x2="235" y2="50" stroke="#334155" strokeWidth="5" />
            <g transform="translate(200, 160)">
                <circle cx="0" cy="0" r="45" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                <rect x="-5" y="-20" width="10" height="40" fill="#475569" rx="3" />
                <circle cx="0" cy="-20" r="12" fill="#123b70" />
                <text x="-25" y="-25" fill="#64748b" fontSize="12" fontWeight="bold">1</text>
                <text x="-25" y="30" fill="#64748b" fontSize="12" fontWeight="bold">2</text>
                <text x="0" y="-30" fill="#64748b" fontSize="12" fontWeight="bold">3</text>
                <text x="0" y="35" fill="#64748b" fontSize="12" fontWeight="bold">4</text>
                <text x="25" y="-25" fill="#64748b" fontSize="12" fontWeight="bold">5</text>
                <text x="25" y="30" fill="#64748b" fontSize="12" fontWeight="bold">R</text>
            </g>
            <rect x="60" y="170" width="30" height="50" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <text x="75" y="240" fill="#475569" fontSize="12" textAnchor="middle" fontWeight="bold">Clutch</text>
            <rect x="110" y="170" width="30" height="50" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <text x="125" y="240" fill="#475569" fontSize="12" textAnchor="middle" fontWeight="bold">Brake</text>
            <rect x="160" y="170" width="30" height="50" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <text x="175" y="240" fill="#475569" fontSize="12" textAnchor="middle" fontWeight="bold">Gas</text>
        </svg>
    </div>
);

// --- SKETCH 2: Dashboard Dials ---
const CarDashboardSketch = () => (
    <div style={{ background: 'white', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #e2e8f0' }}>
        <svg viewBox="0 0 400 200" width="100%" height="auto" style={{ display: 'block' }}>
            <rect width="400" height="200" fill="#1e293b" rx="10" />
            <g transform="translate(100, 90)">
                <circle cx="0" cy="0" r="55" fill="none" stroke="#64748b" strokeWidth="4" />
                <path d="M -35 35 A 50 50 0 1 1 35 35" fill="none" stroke="#3b82f6" strokeWidth="6" />
                <text x="0" y="-5" fill="white" fontSize="22" textAnchor="middle" fontWeight="bold">80</text>
                <text x="0" y="15" fill="#94a3b8" fontSize="12" textAnchor="middle">km/h</text>
                <line x1="0" y1="0" x2="-15" y2="-25" stroke="#ef4444" strokeWidth="3" />
                <circle cx="0" cy="0" r="5" fill="#ef4444" />
                <text x="0" y="70" fill="#cbd5e1" fontSize="14" textAnchor="middle" fontWeight="bold">Speedometer</text>
            </g>
            <g transform="translate(300, 90)">
                <circle cx="0" cy="0" r="55" fill="none" stroke="#64748b" strokeWidth="4" />
                <path d="M -35 35 A 50 50 0 1 1 35 35" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="8 4" />
                <text x="0" y="-5" fill="white" fontSize="22" textAnchor="middle" fontWeight="bold">2</text>
                <text x="0" y="15" fill="#94a3b8" fontSize="12" textAnchor="middle">RPM</text>
                <line x1="0" y1="0" x2="10" y2="-25" stroke="#ef4444" strokeWidth="3" />
                <circle cx="0" cy="0" r="5" fill="#ef4444" />
                <text x="0" y="70" fill="#cbd5e1" fontSize="14" textAnchor="middle" fontWeight="bold">Tachometer</text>
            </g>
            <g transform="translate(200, 165)">
                <rect x="-40" y="-8" width="80" height="16" fill="#334155" rx="4" />
                <rect x="-35" y="-4" width="30" height="8" fill="#10b981" rx="2" />
                <text x="-50" y="4" fill="#94a3b8" fontSize="12" textAnchor="end">E</text>
                <text x="50" y="4" fill="#94a3b8" fontSize="12" textAnchor="start">F</text>
                <text x="0" y="-12" fill="#cbd5e1" fontSize="12" textAnchor="middle" fontWeight="bold">Fuel</text>
            </g>
        </svg>
    </div>
);

// --- SKETCH 3: Steering Wheel & Stalks ---
const CarSteeringSketch = () => (
    <div style={{ background: 'white', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #e2e8f0' }}>
        <svg viewBox="0 0 400 220" width="100%" height="auto" style={{ display: 'block' }}>
            <rect width="400" height="220" fill="#f8fafc" rx="10" />
            {/* Steering Wheel */}
            <circle cx="200" cy="110" r="70" fill="none" stroke="#334155" strokeWidth="15" />
            <circle cx="200" cy="110" r="25" fill="#475569" />
            <text x="200" y="115" fill="white" fontSize="12" textAnchor="middle" fontWeight="bold">HORN</text>
            {/* Left Stalk (Indicators) */}
            <rect x="90" y="100" width="30" height="10" fill="#64748b" rx="3" />
            <circle cx="80" cy="105" r="8" fill="#3b82f6" />
            <text x="80" y="85" fill="#475569" fontSize="12" textAnchor="middle" fontWeight="bold">Indicators</text>
            <text x="80" y="130" fill="#64748b" fontSize="10" textAnchor="middle">(Left)</text>
            {/* Right Stalk (Wipers) */}
            <rect x="280" y="100" width="30" height="10" fill="#64748b" rx="3" />
            <circle cx="320" cy="105" r="8" fill="#10b981" />
            <text x="320" y="85" fill="#475569" fontSize="12" textAnchor="middle" fontWeight="bold">Wipers</text>
            <text x="320" y="130" fill="#64748b" fontSize="10" textAnchor="middle">(Right)</text>
        </svg>
    </div>
);

// --- SKETCH 4: Pre-Trip Inspection ---
const CarInspectionSketch = () => (
    <div style={{ background: 'white', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #e2e8f0' }}>
        <svg viewBox="0 0 400 250" width="100%" height="auto" style={{ display: 'block' }}>
            <rect width="400" height="250" fill="#f8fafc" rx="10" />
            {/* Car Body Outline */}
            <path d="M 120 50 L 280 50 L 320 120 L 320 200 L 80 200 L 80 120 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" rx="20" />
            <rect x="130" y="60" width="140" height="40" fill="#cbd5e1" rx="5" /> {/* Windshield */}

            {/* Checkpoints (Outside) */}
            {/* Tyres */}
            <rect x="70" y="80" width="20" height="40" fill="#334155" rx="5" />
            <rect x="310" y="80" width="20" height="40" fill="#334155" rx="5" />
            <rect x="70" y="150" width="20" height="40" fill="#334155" rx="5" />
            <rect x="310" y="150" width="20" height="40" fill="#334155" rx="5" />

            {/* Arrows pointing to tyres */}
            <text x="50" y="105" fill="#16a36a" fontSize="16" fontWeight="bold">✓</text>
            <text x="340" y="105" fill="#16a36a" fontSize="16" fontWeight="bold">✓</text>
            <text x="50" y="175" fill="#16a36a" fontSize="16" fontWeight="bold">✓</text>
            <text x="340" y="175" fill="#16a36a" fontSize="16" fontWeight="bold">✓</text>

            {/* Headlights */}
            <circle cx="110" cy="55" r="8" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
            <circle cx="290" cy="55" r="8" fill="#fef08a" stroke="#eab308" strokeWidth="2" />

            {/* Taillights */}
            <circle cx="100" cy="195" r="8" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
            <circle cx="300" cy="195" r="8" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />

            {/* Text Labels */}
            <text x="200" y="25" fill="#123b70" fontSize="14" textAnchor="middle" fontWeight="bold">OUTSIDE INSPECTION</text>
            <text x="200" y="230" fill="#64748b" fontSize="11" textAnchor="middle">Check tyres, lights & body for damage</text>

            {/* Inside Checkpoints (Overlay) */}
            <rect x="160" y="110" width="80" height="60" fill="white" stroke="#123b70" strokeWidth="2" strokeDasharray="4 2" rx="5" />
            <text x="200" y="135" fill="#123b70" fontSize="12" textAnchor="middle" fontWeight="bold">INSIDE</text>
            <text x="200" y="150" fill="#64748b" fontSize="10" textAnchor="middle">Mirrors, Seatbelt,</text>
            <text x="200" y="162" fill="#64748b" fontSize="10" textAnchor="middle">Gear in Neutral</text>
        </svg>
    </div>
);

function AIChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hi there! 👋 I'm the SmartDrive Assistant. How can I help you today?", isBot: true }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    const getBotResponse = (userMessage) => {
        const msg = userMessage.toLowerCase();

        // --- SKETCHES & VISUALS ---

        // Inspection
        if (msg.includes('inspection') || msg.includes('pre-trip') || msg.includes('check the car') || msg.includes('outside') || msg.includes('inside')) {
            return {
                text: "Before driving, you must do a pre-trip inspection:\n\n" +
                    "OUTSIDE:\n• Check tyres for tread, pressure, and cuts.\n• Check all lights (headlights, brake lights, indicators).\n• Look under the car for fluid leaks.\n• Check bodywork for new damage.\n\n" +
                    "INSIDE:\n• Adjust seat and mirrors.\n• Ensure gear is in Neutral and handbrake is up.\n• Fasten seatbelt.\n• Check dashboard warning lights.",
                sketchType: 'inspection'
            };
        }

        // Steering & Stalks
        if (msg.includes('steering') || msg.includes('indicator') || msg.includes('wiper')) {
            return {
                text: "Here is a sketch of the steering wheel and stalks. The left stalk controls your indicators, and the right stalk controls your wipers. The center is the horn.",
                sketchType: 'steering'
            };
        }

        // Dashboard
        if (msg.includes('dashboard') || msg.includes('speedometer') || msg.includes('fuel gauge') || msg.includes('dials')) {
            return {
                text: "Here is a sketch of the car dashboard. The left dial is your speedometer (speed), the right dial is your tachometer (RPM), and the bottom bar is your fuel gauge.",
                sketchType: 'dashboard'
            };
        }

        // Gears & Pedals
        if (msg.includes('pedal') || msg.includes('gear') || msg.includes('layout') || msg.includes('interior')) {
            return {
                text: "Here is a sketch of the interior layout for a manual car. Remember: Left foot for clutch, right foot for brake and gas!",
                sketchType: 'interior'
            };
        }

        // --- DRIVING BASICS ---
        if (msg.includes('start the car') || msg.includes('start car') || msg.includes('ignition')) {
            return "To start a manual car safely:\n1. Press the clutch all the way down with your left foot.\n2. Ensure the gear is in Neutral.\n3. Turn the key while keeping the clutch pressed.\n4. Release the handbrake and you are ready to go!";
        }
        if (msg.includes('reverse') || msg.includes('back up')) {
            return "How to reverse safely:\n1. Press the clutch and select Reverse gear.\n2. Check your mirrors and look over your left shoulder.\n3. Release the handbrake.\n4. Slowly lift the clutch to the 'biting point' until the car moves.\n5. Steer in the direction you want the back of the car to go.";
        }

        // --- GENERAL APP QUESTIONS ---
        if (msg.includes('price') || msg.includes('cost') || msg.includes('how much')) return "Our driving lessons are R250.00 per 15-minute session. You can book them directly on the 'Book a Lesson' page!";
        if (msg.includes('book') || msg.includes('appointment')) return "To book a lesson, go to the 'Book a Lesson' page in your sidebar. Select a date, time, and choose an available instructor.";
        if (msg.includes('cancel')) return "You can cancel a booked lesson by going to 'My Lessons' and clicking the red 'Cancel' button next to your scheduled lesson.";
        if (msg.includes('reschedule') || msg.includes('change')) return "To change your lesson time, go to 'My Lessons' and click the blue 'Reschedule' button.";
        if (msg.includes('test') || msg.includes('k53') || msg.includes('exam')) return "You can prepare for your learner's test on the 'Learner Prep' page! We have a document checklist, study materials, and a full 64-question K53 mock test.";
        if (msg.includes('material') || msg.includes('theory') || msg.includes('study')) return "For theory and study materials, please go to the 'Learner Prep 🎓' page in your sidebar.";
        if (msg.includes('holiday') || msg.includes('weekend')) return "We do not offer lessons on weekends or public holidays. Our instructors are only available Monday to Friday from 08:00 to 18:00.";
        if (msg.includes('instructor') || msg.includes('teacher')) return "You can see your instructor's details (including the car they drive) when you book a lesson. If you need to speak to them, use the '💬 Message' button on the 'My Lessons' page.";
        if (msg.includes('practical') || msg.includes('master') || msg.includes('improve')) return "To master your practical driving:\n1. Book regular lessons.\n2. Check your 'Skills Mastered' card.\n3. Focus on one skill at a time.\n4. Track your 'Lesson Progress' bar.\n5. Message your instructor for specific tips.";
        if (msg.includes('hi') || msg.includes('hello')) return "Hello! How can I assist you with your driving lessons today?";
        if (msg.includes('thank')) return "You're very welcome! Drive safely. 🚗";

        return "I'm not sure about that one! 🤔 Since your instructor might be busy driving, I recommend using the '💬 Message' button on the 'My Lessons' page to ask them directly.";
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
        setInput('');
        setIsTyping(true);

        setTimeout(() => {
            const botReply = getBotResponse(userMsg);
            if (typeof botReply === 'string') {
                setMessages(prev => [...prev, { text: botReply, isBot: true }]);
            } else {
                setMessages(prev => [...prev, { text: botReply.text, isBot: true, sketchType: botReply.sketchType }]);
            }
            setIsTyping(false);
        }, 1000);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed', bottom: '30px', right: '30px', width: '60px', height: '60px',
                    borderRadius: '50%', background: '#16a36a', color: 'white', border: 'none',
                    fontSize: '28px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}
            >
                {isOpen ? '✕' : '🤖'}
            </button>

            {isOpen && (
                <div style={{
                    position: 'fixed', bottom: '100px', right: '30px', width: '380px', height: '550px',
                    background: 'white', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                    display: 'flex', flexDirection: 'column', zIndex: 9999, overflow: 'hidden',
                    border: '1px solid #e2e8f0'
                }}>
                    <div style={{ background: '#123b70', color: 'white', padding: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '24px' }}>🤖</span>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px' }}>SmartDrive Assistant</h3>
                            <p style={{ margin: 0, fontSize: '11px', opacity: 0.8 }}>Always online</p>
                        </div>
                    </div>

                    <div style={{ flex: 1, padding: '15px', overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {messages.map((msg, index) => (
                            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.isBot ? 'flex-start' : 'flex-end' }}>
                                <div style={{
                                    maxWidth: '90%', padding: '10px 15px', borderRadius: '15px',
                                    background: msg.isBot ? 'white' : '#16a36a',
                                    color: msg.isBot ? '#334155' : 'white',
                                    border: msg.isBot ? '1px solid #e2e8f0' : 'none',
                                    borderBottomLeftRadius: msg.isBot ? '2px' : '15px',
                                    borderBottomRightRadius: msg.isBot ? '15px' : '2px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                    fontSize: '14px', lineHeight: '1.5',
                                    whiteSpace: 'pre-line'
                                }}>
                                    {msg.text}

                                    {/* Render Sketches based on message type */}
                                    {msg.sketchType === 'interior' && <CarInteriorSketch />}
                                    {msg.sketchType === 'dashboard' && <CarDashboardSketch />}
                                    {msg.sketchType === 'steering' && <CarSteeringSketch />}
                                    {msg.sketchType === 'inspection' && <CarInspectionSketch />}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div style={{ color: '#94a3b8', fontSize: '12px', fontStyle: 'italic', marginLeft: '5px' }}>
                                Assistant is typing...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSend} style={{ padding: '10px', background: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me anything..."
                            style={{ flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                        />
                        <button type="submit" style={{ background: '#16a36a', color: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            ➤
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}

export default AIChatWidget;