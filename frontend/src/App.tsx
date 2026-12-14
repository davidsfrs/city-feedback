import { Routes, Route } from 'react-router'
import { AuthProvider } from './shared/auth/AuthProvider'

import AuthLayout from './layouts/AuthLayout'
import MainLayout from './layouts/MainLayout'

import LoginPage from './features/usermanagement/pages/LoginPage'
import RegisterPage from './features/usermanagement/pages/RegisterPage'
import ProfilePage from './features/usermanagement/pages/ProfilePage'
import AdminDashboard from './features/usermanagement/pages/AdminDashboard'

import CitizenDashboard from './features/feedbackmanagement/pages/CitizenDashboard'
import StaffDashboard from './features/feedbackmanagement/pages/StaffDashboard'

import HomePage from './shared/pages/HomePage'
import NotFoundPage from './shared/pages/NotFoundPage'

export default function App() {
    return (
        <AuthProvider>
            <Routes>
                {/* Authentifizierung */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Bestehender Anwendungsbereich */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/citizen" element={<CitizenDashboard />} />
                    <Route path="/staff" element={<StaffDashboard />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </AuthProvider>
    )
}