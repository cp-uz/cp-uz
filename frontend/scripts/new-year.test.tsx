import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import NewYear from '../src/modules/landing/pages/new-year';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

it('greets returning visitors once per page load and keeps the footer replay available', () => {
  vi.useFakeTimers();
  localStorage.setItem('cpuz:new-year:2027:seen', '1');
  const first = render(<NewYear />);
  act(() => vi.advanceTimersByTime(2500));
  expect(screen.getByRole('dialog')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Yopish' }));
  act(() => vi.advanceTimersByTime(500));
  expect(screen.queryByRole('dialog')).toBeNull();

  first.unmount();
  render(<NewYear />);
  act(() => vi.advanceTimersByTime(2500));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Yangi yil tabrigi' }));
  expect(screen.getByRole('dialog')).toBeTruthy();
});
