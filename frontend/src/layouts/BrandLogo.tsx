import { Building2 } from 'lucide-react'

type BrandLogoProps = {
    light?: boolean
}

export default function BrandLogo({ light = false }: BrandLogoProps) {
    return (
        <div className="flex items-center gap-3">
            <div
                className={`grid h-10 w-10 place-items-center rounded-xl ${
                    light
                        ? 'bg-white/15 text-white'
                        : 'bg-[#2457A6] text-white'
                }`}
            >
                <Building2 size={22} strokeWidth={2.2} />
            </div>

            <div>
                <div
                    className={`text-[17px] font-bold tracking-tight ${
                        light ? 'text-white' : 'text-[#172B4D]'
                    }`}
                >
                    CityFeedback
                </div>

                <div
                    className={`text-[10px] font-semibold uppercase tracking-widest ${
                        light ? 'text-blue-100' : 'text-slate-400'
                    }`}
                >
                    Gemeinsam besser
                </div>
            </div>
        </div>
    )
}