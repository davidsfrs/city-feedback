import type {ComponentProps} from 'react'

type AuthFormFieldProps = ComponentProps<'input'> & {
    id: string
    label: string
}

export default function AuthFormField({
                                          id,
                                          label,
                                          className = '',
                                          ...inputProps
                                      }: AuthFormFieldProps) {
    return (
        <label
            htmlFor={id}
            className="block text-sm font-semibold text-slate-700"
        >
            {label}

            <input
                id={id}
                {...inputProps}
                className={`mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#2457A6] focus:ring-3 focus:ring-blue-100 ${className}`}
            />
        </label>
    )
}