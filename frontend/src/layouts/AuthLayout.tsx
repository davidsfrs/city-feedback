import {Outlet} from 'react-router'
import {Sparkles} from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function AuthLayout() {
    return (
        <div className="min-h-screen bg-[#F5F7FA] lg:grid lg:grid-cols-[0.85fr_1.15fr]">
            {/* Linker Branding-Bereich */}
            <section
                className="relative hidden min-h-screen overflow-hidden bg-[#1D4B91] p-12 text-white lg:flex lg:flex-col">
                <div
                    className="pointer-events-none absolute -right-24 -top-20 h-96 w-96 rounded-full border-[70px] border-white/[0.04]"/>

                <div
                    className="pointer-events-none absolute -bottom-40 -left-24 h-[480px] w-[480px] rounded-full bg-[#16A6A1]/20"/>

                <BrandLogo light/>

                <div className="relative my-auto max-w-lg">
                    <div
                        className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
                        <Sparkles size={14}/>
                        Digital. Transparent. Bürgernah.
                    </div>

                    <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                        Ihre Stadt.
                        <br/>
                        Ihre Stimme.
                    </h1>

                    <p className="mt-6 max-w-md text-lg leading-relaxed text-blue-100">
                        Melden Sie Anliegen direkt an Ihre Stadtverwaltung
                        und verfolgen Sie transparent, was daraus wird.
                    </p>

                    <div className="mt-12 grid grid-cols-3 gap-5 border-t border-white/15 pt-8">
                        <div>
                            <div className="text-sm font-bold">
                                Einfach
                            </div>
                            <div className="mt-1 text-xs text-blue-200">
                                Anliegen melden
                            </div>
                        </div>

                        <div>
                            <div className="text-sm font-bold">
                                Transparent
                            </div>
                            <div className="mt-1 text-xs text-blue-200">
                                Status verfolgen
                            </div>
                        </div>

                        <div>
                            <div className="text-sm font-bold">
                                Direkt
                            </div>
                            <div className="mt-1 text-xs text-blue-200">
                                Rückmeldung erhalten
                            </div>
                        </div>
                    </div>
                </div>

                <p className="relative text-xs text-blue-200">
                    CityFeedback · Gemeinsam besser
                </p>
            </section>

            {/* Rechter Formularbereich */}
            <section className="flex min-h-screen items-center justify-center px-5 py-10">
                <div className="w-full max-w-[470px]">
                    <div className="mb-9 lg:hidden">
                        <BrandLogo/>
                    </div>

                    <Outlet/>
                </div>
            </section>
        </div>
    )
}