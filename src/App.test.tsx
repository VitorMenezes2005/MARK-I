import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'

test('mostra o título MARK I', () => {
  render(<App />)
  expect(
    screen.getByRole('heading', { level: 1, name: 'MARK I' }),
  ).toBeInTheDocument()
})
