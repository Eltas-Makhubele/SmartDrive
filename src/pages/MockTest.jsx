import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

// --- K53 Question Bank (Keep your existing 64 questions here) ---
const rulesOfTheRoad = [
    { id: 1, question: "What is the maximum speed limit in a residential area in South Africa?", options: ["40 km/h", "60 km/h", "80 km/h", "100 km/h"], correctAnswer: "60 km/h", explanation: "The general speed limit in urban/residential areas is 60 km/h unless otherwise indicated." },
    { id: 2, question: "When are you allowed to overtake another vehicle on the left?", options: ["Never", "If the car in front is turning right", "On a single-lane road", "If you are in a hurry"], correctAnswer: "If the car in front is turning right", explanation: "You may pass on the left only if the vehicle ahead is signaling to turn right, or in specific multi-lane situations." },
    { id: 3, question: "What is the legal blood alcohol limit for a professional driver?", options: ["0.05%", "0.02%", "0.00%", "0.08%"], correctAnswer: "0.02%", explanation: "Professional drivers (like those with PrDPs) have a stricter limit of 0.02%." },
    { id: 4, question: "What is the safe following distance in good weather conditions?", options: ["1 second", "2 seconds", "3 seconds", "4 seconds"], correctAnswer: "2 seconds", explanation: "A 2-second following distance is the general rule in good weather." },
    { id: 5, question: "At a four-way stop, who has the right of way?", options: ["The vehicle on the right", "The vehicle on the left", "The vehicle that arrived first", "The vehicle that arrived last"], correctAnswer: "The vehicle that arrived first", explanation: "The first vehicle to come to a complete stop has the right of way." },
    { id: 6, question: "What does a solid white line on the left side of the road mean?", options: ["You may park there", "The edge of the roadway", "You may overtake", "A cycle lane"], correctAnswer: "The edge of the roadway", explanation: "A solid white line marks the edge of the driving surface." },
    { id: 7, question: "When may you drive in a lane marked with a red cross?", options: ["Never", "During peak hours", "If you are turning right", "If the lane is empty"], correctAnswer: "Never", explanation: "A red cross indicates a lane that is closed to traffic." },
    { id: 8, question: "What should you do if your brakes fail while driving?", options: ["Pull the handbrake immediately", "Pump the brakes and use engine braking", "Swerve off the road", "Accelerate to gain control"], correctAnswer: "Pump the brakes and use engine braking", explanation: "Pumping the brakes can build pressure, and shifting to a lower gear helps slow the vehicle." },
    { id: 9, question: "What is the purpose of a yellow line on the side of the road?", options: ["It marks a bus stop", "It marks a no-parking zone", "It indicates a cycle lane", "It shows the road edge"], correctAnswer: "It marks a no-parking zone", explanation: "A solid yellow line along the kerb means no parking." },
    { id: 10, question: "When are you required to use your headlights?", options: ["Only at night", "From sunset to sunrise and in poor visibility", "Only in rain", "Only on highways"], correctAnswer: "From sunset to sunrise and in poor visibility", explanation: "Headlights must be used at night and when visibility is reduced (e.g., fog, heavy rain)." },
    { id: 11, question: "What does a green traffic light mean?", options: ["Proceed with caution", "Stop", "Proceed if the way is clear", "Yield to pedestrians"], correctAnswer: "Proceed if the way is clear", explanation: "A green light allows you to proceed, but you must still ensure the intersection is clear." },
    { id: 12, question: "What is the maximum speed limit on a highway?", options: ["100 km/h", "120 km/h", "140 km/h", "80 km/h"], correctAnswer: "120 km/h", explanation: "The general speed limit on a South African highway is 120 km/h." },
    { id: 13, question: "When is overtaking on a blind rise prohibited?", options: ["Always", "Only at night", "Only when there is a solid line", "When visibility is limited"], correctAnswer: "Always", explanation: "Overtaking on a blind rise is extremely dangerous and prohibited." },
    { id: 14, question: "What does a flashing red traffic light mean?", options: ["Proceed with caution", "Stop and wait for a green light", "Stop, then proceed when safe", "Traffic light is broken"], correctAnswer: "Stop, then proceed when safe", explanation: "A flashing red light is treated as a stop sign." },
    { id: 15, question: "What should you do when an emergency vehicle approaches with sirens on?", options: ["Speed up to get out of the way", "Pull over to the side of the road and stop", "Stop in the middle of the road", "Ignore it"], correctAnswer: "Pull over to the side of the road and stop", explanation: "You must yield to emergency vehicles." },
    { id: 16, question: "What is the purpose of a roundabout?", options: ["To slow down traffic", "To allow vehicles to turn around", "To keep traffic moving without traffic lights", "To provide a parking area"], correctAnswer: "To keep traffic moving without traffic lights", explanation: "Roundabouts improve traffic flow and reduce accidents." },
    { id: 17, question: "When must you yield to pedestrians?", options: ["Only at zebra crossings", "Always when they are on the road", "Only when they are at a traffic light", "When they wave at you"], correctAnswer: "Always when they are on the road", explanation: "Pedestrians have the right of way when crossing at designated crossings or when they are already on the road." },
    { id: 18, question: "What does a solid yellow line in the centre of the road mean?", options: ["Overtaking is permitted", "Overtaking is prohibited", "Parking is allowed", "There is a cycle lane"], correctAnswer: "Overtaking is prohibited", explanation: "A solid yellow line separates traffic and means you cannot cross it to overtake." },
    { id: 19, question: "What is the correct action when you see a stop sign?", options: ["Slow down and proceed", "Stop only if there is traffic", "Come to a complete stop behind the line", "Honk and proceed"], correctAnswer: "Come to a complete stop behind the line", explanation: "A stop sign requires a full stop, regardless of traffic." },
    { id: 20, question: "How should you approach a railway crossing?", options: ["Speed up to cross quickly", "Stop, look both ways, and listen", "Ignore the crossing if the boom is up", "Honk to warn the train"], correctAnswer: "Stop, look both ways, and listen", explanation: "Always ensure the crossing is clear before proceeding." },
    { id: 21, question: "What is the meaning of a broken white line in the centre of the road?", options: ["Overtaking is prohibited", "You may cross it to overtake when safe", "It marks the edge of the road", "It is a parking line"], correctAnswer: "You may cross it to overtake when safe", explanation: "A broken white line means you can cross to overtake if it is safe to do so." },
    { id: 22, question: "What should you do if you are being tailgated?", options: ["Brake suddenly to warn them", "Speed up", "Maintain a steady speed and allow them to pass", "Swerve to the side"], correctAnswer: "Maintain a steady speed and allow them to pass", explanation: "Do not provoke the driver; maintain your speed and let them overtake when safe." },
    { id: 23, question: "What is the correct following distance at night?", options: ["Same as daytime", "Slightly less", "At least 3 seconds", "1 second"], correctAnswer: "At least 3 seconds", explanation: "At night, visibility is reduced, so you need a larger following distance." },
    { id: 24, question: "What does a 'No Entry' sign look like?", options: ["A red circle with a white horizontal bar", "A blue square", "A yellow triangle", "A green circle"], correctAnswer: "A red circle with a white horizontal bar", explanation: "The 'No Entry' sign is a red circle with a white bar across the middle." },
    { id: 25, question: "When can you use the hooter (horn) in a residential area?", options: ["Whenever you want", "Only to warn of danger", "To greet friends", "Only at night"], correctAnswer: "Only to warn of danger", explanation: "The hooter should only be used to warn others of imminent danger." },
    { id: 26, question: "What is the purpose of a traffic circle?", options: ["To park cars", "To slow down traffic", "To facilitate traffic flow", "To mark a school zone"], correctAnswer: "To facilitate traffic flow", explanation: "Traffic circles keep vehicles moving without the need for traffic lights." },
    { id: 27, question: "What should you do if you miss your turn-off on a highway?", options: ["Reverse to the turn-off", "Make a U-turn", "Continue to the next exit", "Stop on the shoulder"], correctAnswer: "Continue to the next exit", explanation: "Never reverse on a highway; proceed to the next exit." },
    { id: 28, question: "What is the meaning of a 'Yield' sign?", options: ["Stop completely", "Give way to traffic on the main road", "Proceed with caution", "Park here"], correctAnswer: "Give way to traffic on the main road", explanation: "The yield sign means you must give way to other traffic." }
];

const roadSigns = [
    { id: 29, question: "What shape is a 'Yield' (Give Way) sign?", options: ["Circle", "Triangle", "Square", "Octagon"], correctAnswer: "Triangle", explanation: "A yield sign is an inverted triangle with a red border." },
    { id: 30, question: "What does a red traffic light mean?", options: ["Slow down and proceed", "Stop completely and wait for green", "Yield to oncoming traffic", "Speed up"], correctAnswer: "Stop completely and wait for green", explanation: "A red light means you must bring your vehicle to a complete stop." },
    { id: 31, question: "What does a red circle with a white horizontal bar mean?", options: ["Stop", "No Entry", "Yield", "Speed limit"], correctAnswer: "No Entry", explanation: "This is the universal 'No Entry' sign." },
    { id: 32, question: "What does a yellow diamond-shaped sign indicate?", options: ["A warning", "A speed limit", "A stop sign", "A parking area"], correctAnswer: "A warning", explanation: "Yellow diamond signs are warning signs." },
    { id: 33, question: "What does a blue circular sign with a white arrow mean?", options: ["Proceed in the direction of the arrow", "Stop", "Yield", "Parking allowed"], correctAnswer: "Proceed in the direction of the arrow", explanation: "Blue circles with arrows are mandatory direction signs." },
    { id: 34, question: "What does a red octagonal sign mean?", options: ["Stop", "Yield", "No parking", "Speed limit"], correctAnswer: "Stop", explanation: "The octagonal shape is reserved for stop signs." },
    { id: 35, question: "What does a sign with a red border and a white background mean?", options: ["Warning", "Prohibitory", "Mandatory", "Information"], correctAnswer: "Prohibitory", explanation: "Signs with a red border indicate something you must not do." },
    { id: 36, question: "What does a sign with a blue background and white symbol mean?", options: ["Warning", "Prohibitory", "Mandatory", "Information"], correctAnswer: "Mandatory", explanation: "Blue signs with white symbols are mandatory signs." },
    { id: 37, question: "What does a sign with a green background and white text mean?", options: ["Warning", "Prohibitory", "Information/Guidance", "Mandatory"], correctAnswer: "Information/Guidance", explanation: "Green signs provide information and guidance." },
    { id: 38, question: "What does a sign with a yellow background and black symbol mean?", options: ["Warning", "Prohibitory", "Mandatory", "Information"], correctAnswer: "Warning", explanation: "Yellow signs are generally warning signs." },
    { id: 39, question: "What does a sign with a white background and a red border with a black symbol mean?", options: ["Warning", "Prohibitory", "Mandatory", "Information"], correctAnswer: "Prohibitory", explanation: "These signs tell you what you are not allowed to do." },
    { id: 40, question: "What does a sign with a brown background and white text mean?", options: ["Tourist information", "Warning", "Prohibitory", "Mandatory"], correctAnswer: "Tourist information", explanation: "Brown signs indicate tourist attractions and information." },
    { id: 41, question: "What does a sign with a red triangle and a yellow background mean?", options: ["Warning", "Prohibitory", "Mandatory", "Information"], correctAnswer: "Warning", explanation: "A red triangle with a yellow background is a warning sign." },
    { id: 42, question: "What does a sign with a red circle and a diagonal line through a symbol mean?", options: ["You must not do what the symbol shows", "You must do what the symbol shows", "It is a warning", "It is information"], correctAnswer: "You must not do what the symbol shows", explanation: "The diagonal line negates the symbol, meaning it is prohibited." },
    { id: 43, question: "What does a sign with a white arrow pointing down on a red circle mean?", options: ["You must give way", "You must stop", "You must proceed", "You must turn"], correctAnswer: "You must give way", explanation: "A white downward arrow on a red circle is a yield sign." },
    { id: 44, question: "What does a sign with a black 'X' on a yellow background mean?", options: ["Railway crossing", "No parking", "Stop", "Yield"], correctAnswer: "Railway crossing", explanation: "This sign warns of a railway crossing ahead." },
    { id: 45, question: "What does a sign with a black pedestrian on a yellow triangle mean?", options: ["Pedestrian crossing ahead", "No pedestrians allowed", "Pedestrian zone", "Yield to pedestrians"], correctAnswer: "Pedestrian crossing ahead", explanation: "This sign warns of a pedestrian crossing." },
    { id: 46, question: "What does a sign with a red circle and a black '40' mean?", options: ["Minimum speed is 40 km/h", "Maximum speed is 40 km/h", "You must travel at exactly 40 km/h", "Speed limit ends"], correctAnswer: "Maximum speed is 40 km/h", explanation: "A red circle with a number is a maximum speed limit sign." },
    { id: 47, question: "What does a sign with a blue circle and a white number '50' mean?", options: ["Minimum speed is 50 km/h", "Maximum speed is 50 km/h", "You must travel at exactly 50 km/h", "Speed limit ends"], correctAnswer: "Minimum speed is 50 km/h", explanation: "A blue circle with a white number is a minimum speed limit sign." },
    { id: 48, question: "What does a sign with a red circle and a black 'P' with a line through it mean?", options: ["Parking allowed", "No parking", "Parking for disabled", "Paid parking"], correctAnswer: "No parking", explanation: "A line through the 'P' means parking is prohibited." },
    { id: 49, question: "What does a sign with a green background and white 'N1' mean?", options: ["National route", "Provincial route", "Local route", "Street name"], correctAnswer: "National route", explanation: "Green signs with white text and numbers indicate national routes." },
    { id: 50, question: "What does a sign with a blue background and white 'M1' mean?", options: ["National route", "Provincial route", "Local route", "Street name"], correctAnswer: "Provincial route", explanation: "Blue signs with white text and numbers indicate provincial routes." },
    { id: 51, question: "What does a sign with a red circle and a black car symbol mean?", options: ["No cars allowed", "Cars only", "Warning: cars ahead", "Parking for cars"], correctAnswer: "No cars allowed", explanation: "A red circle with a car symbol means no motor vehicles are allowed." },
    { id: 52, question: "What does a sign with a red circle and a black motorcycle symbol mean?", options: ["No motorcycles allowed", "Motorcycles only", "Warning: motorcycles ahead", "Parking for motorcycles"], correctAnswer: "No motorcycles allowed", explanation: "This sign means motorcycles are prohibited." },
    { id: 53, question: "What does a sign with a red circle and a black truck symbol mean?", options: ["No trucks allowed", "Trucks only", "Warning: trucks ahead", "Truck parking"], correctAnswer: "No trucks allowed", explanation: "This sign means trucks are prohibited." },
    { id: 54, question: "What does a sign with a red circle and a black bicycle symbol mean?", options: ["No bicycles allowed", "Bicycles only", "Warning: bicycles ahead", "Cycle lane"], correctAnswer: "No bicycles allowed", explanation: "This sign means bicycles are prohibited." },
    { id: 55, question: "What does a sign with a blue circle and a white bicycle symbol mean?", options: ["No bicycles allowed", "Bicycles only", "Warning: bicycles ahead", "Cycle lane ends"], correctAnswer: "Bicycles only", explanation: "A blue circle with a bicycle symbol is a mandatory cycle lane." },
    { id: 56, question: "What does a sign with a red circle and a black 'U' with a line through it mean?", options: ["No U-turn", "U-turn allowed", "Warning: U-turn ahead", "One-way street"], correctAnswer: "No U-turn", explanation: "A line through the 'U' symbol means U-turns are prohibited." }
];

const vehicleControls = [
    { id: 57, question: "What is the purpose of the clutch pedal?", options: ["To accelerate", "To brake", "To engage and disengage the engine from the wheels", "To change gears"], correctAnswer: "To engage and disengage the engine from the wheels", explanation: "The clutch connects and disconnects the engine from the transmission." },
    { id: 58, question: "What does the brake pedal do?", options: ["Accelerates the car", "Slows down or stops the car", "Changes gears", "Turns on the headlights"], correctAnswer: "Slows down or stops the car", explanation: "The brake pedal is used to slow down or stop the vehicle." },
    { id: 59, question: "What is the function of the accelerator pedal?", options: ["Increases engine speed", "Decreases engine speed", "Changes gears", "Engages the clutch"], correctAnswer: "Increases engine speed", explanation: "The accelerator (gas pedal) increases engine speed." },
    { id: 60, question: "What is the purpose of the gear lever?", options: ["To steer the car", "To change gears", "To brake the car", "To accelerate"], correctAnswer: "To change gears", explanation: "The gear lever allows you to select different gears." },
    { id: 61, question: "What does the handbrake do?", options: ["Slows the car down gradually", "Locks the rear wheels to keep the car stationary", "Turns the car", "Accelerates the car"], correctAnswer: "Locks the rear wheels to keep the car stationary", explanation: "The handbrake is a parking brake that locks the rear wheels." },
    { id: 62, question: "What is the steering wheel used for?", options: ["Changing gears", "Controlling the direction of the car", "Braking", "Accelerating"], correctAnswer: "Controlling the direction of the car", explanation: "The steering wheel controls the direction of the vehicle." },
    { id: 63, question: "What does the indicator lever do?", options: ["Signals turns", "Turns on the wipers", "Honks the horn", "Turns on the lights"], correctAnswer: "Signals turns", explanation: "The indicator lever is used to signal your intention to turn." },
    { id: 64, question: "What is the purpose of the wiper lever?", options: ["To clean the windscreen", "To signal turns", "To honk the horn", "To turn on the lights"], correctAnswer: "To clean the windscreen", explanation: "The wiper lever controls the windscreen wipers." }
];

const allQuestions = [...rulesOfTheRoad, ...roadSigns, ...vehicleControls];

function MockTest() {
    const [user, setUser] = useState(null);
    const [testStarted, setTestStarted] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState({ rules: 0, signs: 0, controls: 0 });
    const [selectedOption, setSelectedOption] = useState(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
    }, [navigate]);

    if (!user) return <LoadingSpinner />;

    const currentQ = allQuestions[currentQuestion];
    const section = currentQuestion < 28 ? 'rules' : currentQuestion < 56 ? 'signs' : 'controls';

    const handleOptionClick = (option) => {
        if (isAnswered) return;
        setSelectedOption(option);
        setIsAnswered(true);

        if (option === currentQ.correctAnswer) {
            setScore(score + 1);
            setAnswers(prev => ({ ...prev, [section]: prev[section] + 1 }));
        }
    };

    const handleNextQuestion = () => {
        if (currentQuestion < allQuestions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
        }
    };

    const handleRestart = () => {
        setTestStarted(false);
        setCurrentQuestion(0);
        setScore(0);
        setAnswers({ rules: 0, signs: 0, controls: 0 });
        setSelectedOption(null);
        setIsAnswered(false);
        setShowResult(false);
    };

    const rulesPassed = answers.rules >= 22;
    const signsPassed = answers.signs >= 23;
    const controlsPassed = answers.controls >= 6;
    const overallPassed = rulesPassed && signsPassed && controlsPassed;
    const progressPercentage = ((currentQuestion + 1) / allQuestions.length) * 100;

    return (
        <div className="dashboard-container">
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
                    <h1>K53 Mock Test 📝</h1>
                    <Link to="/learner-prep" className="back-home" style={{ marginTop: 0 }}>← Back to Prep</Link>
                </div>

                <div className="login-card" style={{ margin: '0 auto', maxWidth: '650px', textAlign: 'left', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>

                    {/* PROFESSIONAL START SCREEN */}
                    {!testStarted && !showResult ? (
                        <div>
                            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                                <div style={{ fontSize: '50px', marginBottom: '10px' }}>📝</div>
                                <h2 style={{ fontSize: '26px', color: '#123b70', marginBottom: '10px' }}>K53 Learner's Mock Test</h2>
                                <p style={{ color: '#64748b', fontSize: '15px' }}>
                                    This mock test simulates the official South African K53 exam. You must pass <strong>all three sections</strong> to pass the overall test.
                                </p>
                            </div>

                            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '30px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                    <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        <th style={{ padding: '15px' }}>Section</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Questions</th>
                                        <th style={{ padding: '15px', textAlign: 'right' }}>Pass Mark</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '15px', color: '#334155', fontWeight: '500' }}>Rules of the Road</td>
                                        <td style={{ padding: '15px', textAlign: 'center', color: '#64748b' }}>28</td>
                                        <td style={{ padding: '15px', textAlign: 'right', color: '#16a36a', fontWeight: 'bold' }}>22 correct</td>
                                    </tr>
                                    <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                                        <td style={{ padding: '15px', color: '#334155', fontWeight: '500' }}>Road Signs & Markings</td>
                                        <td style={{ padding: '15px', textAlign: 'center', color: '#64748b' }}>28</td>
                                        <td style={{ padding: '15px', textAlign: 'right', color: '#16a36a', fontWeight: 'bold' }}>23 correct</td>
                                    </tr>
                                    <tr>
                                        <td style={{ padding: '15px', color: '#334155', fontWeight: '500' }}>Vehicle Controls</td>
                                        <td style={{ padding: '15px', textAlign: 'center', color: '#64748b' }}>8</td>
                                        <td style={{ padding: '15px', textAlign: 'right', color: '#16a36a', fontWeight: 'bold' }}>6 correct</td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>

                            <button onClick={() => setTestStarted(true)} className="primary-button" style={{ width: '100%', padding: '18px', fontSize: '18px', borderRadius: '10px', boxShadow: '0 4px 12px rgba(22, 163, 106, 0.3)' }}>
                                Start Mock Test Now 🚀
                            </button>
                        </div>
                    ) : showResult ? (
                        /* RESULTS SCREEN */
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            <h2 style={{ fontSize: '28px', color: '#123b70', marginBottom: '20px' }}>Test Complete! 🎉</h2>
                            <div style={{ fontSize: '60px', margin: '20px 0' }}>
                                {overallPassed ? '🏆' : '📚'}
                            </div>
                            <h3 style={{ fontSize: '24px', marginBottom: '10px', color: overallPassed ? '#16a36a' : '#ef4444' }}>
                                {overallPassed ? 'PASSED!' : 'NOT PASSED'}
                            </h3>
                            <div style={{ textAlign: 'left', marginBottom: '30px' }}>
                                <p style={{ fontSize: '16px', marginBottom: '15px' }}>Overall Score: <strong>{score} / {allQuestions.length}</strong></p>

                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: rulesPassed ? '#f0fdf4' : '#fef2f2', border: `1px solid ${rulesPassed ? '#bbf7d0' : '#fecaca'}`, borderRadius: '8px', marginBottom: '10px' }}>
                                    <span style={{ fontWeight: 'bold', color: rulesPassed ? '#16a36a' : '#dc2626' }}>Rules of the Road</span>
                                    <span style={{ color: rulesPassed ? '#16a36a' : '#dc2626' }}>{answers.rules} / 28 (Pass: 22)</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: signsPassed ? '#f0fdf4' : '#fef2f2', border: `1px solid ${signsPassed ? '#bbf7d0' : '#fecaca'}`, borderRadius: '8px', marginBottom: '10px' }}>
                                    <span style={{ fontWeight: 'bold', color: signsPassed ? '#16a36a' : '#dc2626' }}>Road Signs</span>
                                    <span style={{ color: signsPassed ? '#16a36a' : '#dc2626' }}>{answers.signs} / 28 (Pass: 23)</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: controlsPassed ? '#f0fdf4' : '#fef2f2', border: `1px solid ${controlsPassed ? '#bbf7d0' : '#fecaca'}`, borderRadius: '8px' }}>
                                    <span style={{ fontWeight: 'bold', color: controlsPassed ? '#16a36a' : '#dc2626' }}>Vehicle Controls</span>
                                    <span style={{ color: controlsPassed ? '#16a36a' : '#dc2626' }}>{answers.controls} / 8 (Pass: 6)</span>
                                </div>
                            </div>
                            <button onClick={handleRestart} className="primary-button" style={{ width: '100%', maxWidth: '300px', padding: '15px' }}>
                                Try Again
                            </button>
                        </div>
                    ) : (
                        /* TEST QUESTIONS SCREEN */
                        <>
                            <div style={{ marginBottom: '25px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#64748b', marginBottom: '8px', fontWeight: 'bold' }}>
                                    <span>Question {currentQuestion + 1} of {allQuestions.length}</span>
                                    <span style={{ color: '#16a36a' }}>Score: {score}</span>
                                </div>
                                <div style={{ width: '100%', background: '#e2e8f0', borderRadius: '10px', height: '8px' }}>
                                    <div style={{ width: `${progressPercentage}%`, background: '#16a36a', borderRadius: '10px', height: '8px', transition: '0.3s' }}></div>
                                </div>
                                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '5px', textTransform: 'capitalize' }}>
                                    Section: {section.replace(/([A-Z])/g, ' $1').trim()}
                                </div>
                            </div>

                            <h2 style={{ fontSize: '20px', color: '#123b70', marginBottom: '20px', lineHeight: '1.4' }}>{currentQ.question}</h2>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {currentQ.options.map((option, index) => {
                                    let bgColor = '#f8fafc';
                                    let borderColor = '#cbd5e1';
                                    let textColor = '#334155';

                                    if (isAnswered) {
                                        if (option === currentQ.correctAnswer) {
                                            bgColor = '#dcfce7'; borderColor = '#16a36a'; textColor = '#16a36a';
                                        } else if (option === selectedOption) {
                                            bgColor = '#fee2e2'; borderColor = '#ef4444'; textColor = '#ef4444';
                                        }
                                    }

                                    return (
                                        <button key={index} onClick={() => handleOptionClick(option)} disabled={isAnswered}
                                                style={{ padding: '15px 20px', borderRadius: '8px', border: `2px solid ${borderColor}`, background: bgColor, color: textColor, fontSize: '16px', textAlign: 'left', cursor: isAnswered ? 'default' : 'pointer', transition: '0.2s', fontWeight: isAnswered && (option === currentQ.correctAnswer || option === selectedOption) ? 'bold' : 'normal' }}
                                        >
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>

                            {isAnswered && (
                                <div style={{ marginTop: '20px', padding: '15px', background: '#eff6ff', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                                    <p style={{ fontSize: '14px', color: '#1e3a8a', margin: 0 }}>
                                        <strong>Explanation:</strong> {currentQ.explanation}
                                    </p>
                                </div>
                            )}

                            {isAnswered && (
                                <button onClick={handleNextQuestion} className="primary-button" style={{ width: '100%', marginTop: '20px', padding: '15px' }}>
                                    {currentQuestion === allQuestions.length - 1 ? 'See Results' : 'Next Question'}
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MockTest;