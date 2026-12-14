import type { ComponentProps } from 'react'
import { Field, Label, Input } from './AuthForm.styles'

type AuthFormFieldProps = ComponentProps<'input'> & {
    id: string
    label: string
}

export default function AuthFormField({
                                          id,
                                          label,
                                          ...inputProps
                                      }: AuthFormFieldProps) {
    return (
        <Field>
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} {...inputProps} />
        </Field>
    )
}