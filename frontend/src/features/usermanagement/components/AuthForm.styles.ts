import styled from 'styled-components'

export const Page = styled.div`
    width: min(100% - 2rem, 32rem);
    margin: 4rem auto;
    color: #1d2d49;
`

export const Form = styled.form`
    display: grid;
    gap: 1.25rem;
`

export const Field = styled.div`
    display: grid;
    gap: 0.5rem;
`

export const Label = styled.label`
    font-size: 0.95rem;
    font-weight: 600;
`

export const Input = styled.input`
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

export const SubmitButton = styled.button`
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