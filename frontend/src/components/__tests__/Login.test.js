import React from 'react'
// mock the API module to avoid importing ESM axios in Jest environment
jest.mock('../../services/api', () => ({ default: { post: jest.fn() } }))
import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import Login from '../Login'
import { BrowserRouter } from 'react-router-dom'

test('renders Sign in heading', () => {
    render(<BrowserRouter><Login /></BrowserRouter>)
    const heading = screen.getByRole('heading', { name: /Sign in/i })
    expect(heading).toBeInTheDocument()
})
