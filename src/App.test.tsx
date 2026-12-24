import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App'

test('mostra a tela inicial', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
})
