import { render, screen } from '@testing-library/react';
import App from './App';

test('renders social media app heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/social media app/i);
  expect(headingElement).toBeInTheDocument();
});
