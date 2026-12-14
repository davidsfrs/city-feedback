import { useState } from 'react'
import { Outlet } from 'react-router'

import Sidebar from './Sidebar'
import Header from './Header'

export default function DashboardLayout() {
    const [isMobileNavigationOpen, setIsMobileNavigationOpen] =
        useState(false)

    const closeMobileNavigation = () => {
        setIsMobileNavigationOpen(false)
    }

    return (
        <div className="min-h-screen bg-[#F5F7FA]">
            <div className="flex min-h-screen">

                {/* Desktop Sidebar */}
                <div className="hidden lg:block">
                    <Sidebar />
                </div>

                {/* Mobile Sidebar */}
                {isMobileNavigationOpen && (
                    <>
                        <button
                            type="button"
                            aria-label="Navigation schließen"
                            onClick={closeMobileNavigation}
                            className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
                        />

                        <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
                            <Sidebar onNavigate={closeMobileNavigation} />
                        </div>
                    </>
                )}

                {/* Hauptbereich */}
                <div className="min-w-0 flex-1">
                    <Header
                        onMenuClick={() =>
                            setIsMobileNavigationOpen(true)
                        }
                    />

                    <main className="p-5 sm:p-8">
                        <div className="mx-auto max-w-7xl">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    )
}