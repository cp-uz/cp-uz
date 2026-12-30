import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import NewYear from '../src/modules/landing/pages/new-year';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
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

it('shows the site logo and keeps the greeting and tree in Uzbek without extra controls', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  render(<NewYear />);
  fireEvent.click(screen.getByRole('button', { name: 'Yangi yil tabrigi' }));
  expect(screen.getByRole('img', { name: 'cp.uz' }).getAttribute('src')).toBe(
    '/assets/brand/cpuz-logo-96.webp'
  );
  expect(screen.queryByRole('combobox')).toBeNull();
  expect(screen.queryByRole('button', { name: /English|EN/ })).toBeNull();
  expect(screen.queryByText('Verdikt')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Keyingi tabrik/ }));
  expect(screen.getByRole('heading').textContent).toContain('mo‘risiga');
  fireEvent.click(screen.getByRole('button', { name: 'Kruskal archasi' }));
  expect(screen.queryByText('Kruskal · DSU')).toBeNull();
  expect(screen.getByRole('heading').textContent).toBe('21 yulduzdan bir archa');
  fireEvent.click(screen.getByRole('button', { name: /Tabriklar/ }));
  expect(screen.getByRole('heading').textContent).toContain('mo‘risiga');
});
