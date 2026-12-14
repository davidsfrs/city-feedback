import styled from 'styled-components'
import { useState, type SyntheticEvent } from 'react'
import {apiClient} from "../../../shared/api/apiClient.ts";
import { useAuth, type AuthResponse } from '../../../shared/auth/AuthContext'

const Page = styled.main`
  width: min(100% - 2rem, 32rem);
  margin: 4rem auto;
  color: #1d2d49;
`

const Form = styled.form`
  display: grid;
  gap: 1.25rem;
`

const Field = styled.div`
  display: grid;
  gap: 0.5rem;
`

const Label = styled.label`
  font-size: 0.95rem;
  font-weight: 600;
`

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 0.8rem;
  border: 1px solid #dfe5eb;
  border-radius: 0.65rem;
  background: #fff;
  color: #27364d;
  font: inherit;

  &:focus-visible {
    outline: 2px solid #2d5fa8;
    outline-offset: 2px;
  }
`

const SubmitButton = styled.button`
  width: 100%;
  padding: 0.85rem 1rem;
  border: 0;
  border-radius: 0.65rem;
  background: #2d5fa8;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
`

export default function LoginPage() {
    const { login } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loginError, setLoginError] = useState<string | null>(null)

    const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault()
        setLoginError(null)

        try {
            const response = await apiClient.post<AuthResponse>(
                '/api/auth/login',
                { email, password },
            )

            if (response) {
                login(response)
            }
        } catch {
            setLoginError('Anmeldung fehlgeschlagen')
        }
    }

    return (
        <Page>
            <h2>Willkommen zurück</h2>
            <Form onSubmit={handleSubmit}>
                <Field>
                    <Label htmlFor="email">E-Mail-Adresse</Label>
                    <Input id="email"
                           name="email"
                           type="email"
                           autoComplete="email"
                           required
                           value={email}
                           onChange={(event) => setEmail(event.target.value)}
                    />
                </Field>

                <Field>
                    <Label htmlFor="password">Passwort</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </Field>
                {loginError && <p role="alert">{loginError}</p>}
                <SubmitButton type="submit">Sicher anmelden</SubmitButton>
            </Form>
        </Page>
    )
}