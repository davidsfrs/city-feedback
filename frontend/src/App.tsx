import { Routes, Route } from 'react-router'
import { AuthProvider } from './shared/auth/AuthProvider'

import LoginPage from './features/usermanagement/pages/LoginPage'
import RegisterPage from './features/usermanagement/pages/RegisterPage'
import ProfilePage from './features/usermanagement/pages/ProfilePage'
import AdminDashboard from './features/usermanagement/pages/AdminDashboard'

import CitizenDashboard from './features/feedbackmanagement/pages/CitizenDashboard'
import StaffDashboard from './features/feedbackmanagement/pages/StaffDashboard'

import HomePage from './shared/pages/HomePage'
import NotFoundPage from './shared/pages/NotFoundPage'

import MainLayout from './layouts/MainLayout'

export default function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/citizen" element={<CitizenDashboard />} />
                    <Route path="/staff" element={<StaffDashboard />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </AuthProvider>
    )
}