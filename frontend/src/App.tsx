import { Routes, Route } from 'react-router'
import { AuthProvider } from './shared/auth/AuthProvider'
import AuthLayout from './layouts/AuthLayout'
import DashboardLayout from './layouts/DashboardLayout'
import LoginPage from './features/usermanagement/pages/LoginPage'
import RegisterPage from './features/usermanagement/pages/RegisterPage'
import ProfilePage from './features/usermanagement/pages/ProfilePage'
import AdminDashboard from './features/usermanagement/pages/AdminDashboard'
import AdminUserManagementPage from './features/usermanagement/pages/AdminUserManagementPage'
import CategoryManagementPage from './features/feedbackmanagement/pages/CategoryManagementPage'
import CitizenDashboard from './features/feedbackmanagement/pages/CitizenDashboard'
import StaffDashboard from './features/feedbackmanagement/pages/StaffDashboard'
import NotFoundPage from './shared/pages/NotFoundPage'
import ProtectedRoute from './shared/auth/ProtectedRoute'
import RootRedirect from './shared/auth/RootRedirect'
import CreateFeedbackPage from './features/feedbackmanagement/pages/CreateFeedbackPage'
import FeedbackDetailPage from './features/feedbackmanagement/pages/FeedbackDetailPage'
import MyFeedbackPage from './features/feedbackmanagement/pages/MyFeedbackPage'
import StaffFeedbackDetailPage from './features/feedbackmanagement/pages/StaffFeedbackDetailPage.tsx'
import StaffFeedbackListPage from './features/feedbackmanagement/pages/StaffFeedbackListPage'

export default function App() {
    return (
        <AuthProvider>
            <Routes>
                {/* Authentifizierung */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Einstiegspunkt */}
                <Route path="/" element={<RootRedirect />} />

                {/* Dashboard */}
                <Route element={<DashboardLayout />}>
                    {/* Profil bleibt für alle angemeldeten Benutzer erreichbar. */}
                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={['CITIZEN', 'STAFF', 'ADMIN']}
                            />
                        }
                    >
                        <Route path="/profile" element={<ProfilePage />} />
                    </Route>

                    {/* Bürgerbereich */}
                    <Route element={<ProtectedRoute allowedRoles={['CITIZEN']} />}>
                        <Route path="/citizen" element={<CitizenDashboard />} />
                        <Route
                            path="/citizen/feedback/new"
                            element={<CreateFeedbackPage />}
                        />
                        <Route
                            path="/citizen/feedback/:feedbackId"
                            element={<FeedbackDetailPage />}
                        />
                        <Route
                            path="/citizen/feedback"
                            element={<MyFeedbackPage />}
                        />
                    </Route>

                    {/* Mitarbeiterbereich */}
                    <Route element={<ProtectedRoute allowedRoles={['STAFF']} />}>
                        <Route path="/staff" element={<StaffDashboard />} />
                        <Route path="/staff/feedback" element={<StaffFeedbackListPage />} />
                        <Route
                            path="/staff/feedback/:feedbackId"
                            element={<StaffFeedbackDetailPage />}
                        />
                    </Route>

                    {/* Administration */}
                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route
                            path="/admin/users"
                            element={<AdminUserManagementPage />}
                        />
                        <Route
                            path="/admin/categories"
                            element={<CategoryManagementPage />}
                        />
                    </Route>
                </Route>

                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </AuthProvider>
    )
}
