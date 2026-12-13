import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BookLesson from './pages/BookLesson';
import MyLessons from './pages/MyLessons';
import Settings from './pages/Settings';
import ManageUsers from './pages/ManageUsers';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import LearnerPrep from './pages/LearnerPrep';
import MockTest from './pages/MockTest';
import ManageDocuments from './pages/ManageDocuments';
import ManageFleet from './pages/ManageFleet';
import AIChatWidget from './components/AIChatWidget';
import './App.css';

function App() {
    // NEW: Apply dark mode globally on app load
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
        } else {
            document.body.removeAttribute('data-theme');
        }
    }, []);

    return (
        <>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/book-lesson" element={<BookLesson />} />
                <Route path="/my-lessons" element={<MyLessons />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/manage-users" element={<ManageUsers />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/learner-prep" element={<LearnerPrep />} />
                <Route path="/mock-test" element={<MockTest />} />
                <Route path="/manage-documents" element={<ManageDocuments />} />
                <Route path="/manage-fleet" element={<ManageFleet />} />
            </Routes>

            <AIChatWidget />
        </>
    );
}

export default App;