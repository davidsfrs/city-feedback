import { NavLink, Outlet } from 'react-router'

export default function MainLayout() {
    return (
        <>
            <header>
                <h1>CityFeedback</h1>

                <nav>
                    <NavLink to="/">Home</NavLink>
                    <NavLink to="/login">Login</NavLink>
                    <NavLink to="/register">Register</NavLink>
                    <NavLink to="/citizen">Citizen</NavLink>
                    <NavLink to="/staff">Staff</NavLink>
                    <NavLink to="/admin">Admin</NavLink>
                    <NavLink to="/profile">Profile</NavLink>
                </nav>
            </header>

            <main>
                <Outlet />
            </main>
        </>
    )
}
