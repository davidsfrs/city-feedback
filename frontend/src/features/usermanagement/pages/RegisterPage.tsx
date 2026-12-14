export default function RegisterPage() {
    return (
        <div>
            <h2>Register</h2>
            <form onSubmit={(event) => event.preventDefault()}>
                <div>
                    <label htmlFor="firstName">Vorname</label>
                    <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="lastName">Nachname</label>
                    <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="email">E-Mail-Adresse</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="password">Passwort</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />
                </div>
                <button type="submit">Registrieren</button>
            </form>
        </div>
    )
}