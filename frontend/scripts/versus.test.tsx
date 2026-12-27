import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, afterEach, expect, vi, it } from 'vitest';

import { SettingsProvider } from '../src/app/providers/settings/SettingsProvider';
import { defaultSettings } from '../src/app/providers/settings/settings-config';
import { ThemeProvider } from '../src/app/theme/theme-provider';
import VersusPage from '../src/modules/seasons/ui/pages/VersusPage';

const { load, save } = vi.hoisted(() => ({ load: vi.fn(), save: vi.fn() }));
vi.mock('../src/modules/seasons/application', () => ({
  seasonQueries: { versus: load, saveChoice: save },
}));
vi.mock('../src/modules/auth/application', () => ({
  useAuthSession: () => ({ user: { id: 42, isGuest: true } }),
  ensureAuthSession: vi.fn(),
}));
vi.mock('../src/modules/seasons/ui/shared/SeasonParticipantDialog', () => ({
  SeasonParticipantDialog: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>Close</button>
  ),
}));

const [one, two, three] = ['Aziz', 'Dilnoza', 'Jamshid'].map((name) => ({
  name,
  slug: name.toLowerCase(),
  cfHandle: name.toLowerCase(),
  highlight: 'IOI 2023 · Bronza medal',
}));
const pairs = [
  {
    key: 'aziz|dilnoza',
    number: 1,
    weight: 3,
    left: one,
    right: two,
    pick: one,
    reason: 'Birinchi tavsiya',
  },
  {
    key: 'aziz|jamshid',
    number: 2,
    weight: 2,
    left: three,
    right: one,
    pick: three,
    reason: 'Ikkinchi tavsiya',
  },
];
const vote = { 'aziz|dilnoza': 'dilnoza' };
const all = { ...vote, 'aziz|jamshid': 'aziz' };
function open(query = '') {
  const router = createMemoryRouter([{ path: '*', element: <VersusPage /> }], {
    initialEntries: ['/people/versus' + query],
  });
  render(
    <SettingsProvider defaultSettings={defaultSettings}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </SettingsProvider>
  );
  return router;
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: false,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  load.mockResolvedValue({ pairs, choices: {} });
  save.mockReset();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.removeItem('cpuz.versus.hide-advice');
});

it('does not vote from advice or a profile, then saves the actual keyboard choice', async () => {
  save.mockResolvedValue({ choices: vote, conflict: false });
  const router = open('?pair=1');
  await screen.findByText('Birinchi tavsiya');
  expect(screen.queryByText('Juftliklar')).toBeNull();
  expect(screen.queryByText(/Tanlovlar mehmon/)).toBeNull();
  expect(screen.queryByRole('progressbar')).toBeNull();
  click('Yashirish');
  click('Aziz profilini ochish');
  fireEvent.keyDown(document, { key: '1' });
  expect(save).not.toHaveBeenCalled();
  click('Close');
  fireEvent.keyDown(document, { key: '2' });
  await screen.findByRole('article', { name: 'Jamshid' });
  expect(save).toHaveBeenCalledWith(42, { key: pairs[0].key, previous: null, selected: 'dilnoza' });
  expect(router.state.location.search).toBe('');
  expect(screen.queryByText('Ikkinchi tavsiya')).toBeNull();
  click('Oldingi');
  await screen.findByRole('article', { name: 'Dilnoza' });
  expect(router.state.location.search).toBe('?pair=1');
  expect(
    screen.getByRole('button', { name: 'Dilnozani tanlash' }).getAttribute('aria-pressed')
  ).toBe('true');
});

it('draws an unanswered pair and waits for confirmation before completion', async () => {
  load.mockResolvedValue({ pairs, choices: vote });
  let confirm!: (data: unknown) => void;
  save.mockImplementation(
    () =>
      new Promise((resolve) => {
        confirm = resolve;
      })
  );
  open();
  await screen.findByRole('article', { name: 'Jamshid' });
  click('Azizni tanlash');
  fireEvent.keyDown(document, { key: '1' });
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Saqlanmoqda…')).toBeTruthy();
  await act(async () => confirm({ choices: all, conflict: false }));
  await screen.findByText('Barcha tanlovlaringiz saqlandi');
  click('Tanlovlarni ko‘rish');
  fireEvent.keyDown(document, { key: '2' });
  expect(save).toHaveBeenCalledTimes(1);
  click('Tanlanganlar');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '@dilnoza' } });
  expect(screen.queryByText('Jamshid')).toBeNull();
  fireEvent.click(screen.getByText('Aziz'));
  await screen.findByRole('article', { name: 'Dilnoza' });
});

it('skips without saving, retries failures and syncs a newer answer from another tab', async () => {
  save
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce({ choices: vote, conflict: true });
  open('?pair=2');
  await screen.findByRole('article', { name: 'Jamshid' });
  click('O‘tkazib yuborish');
  await screen.findByRole('article', { name: 'Dilnoza' });
  expect(save).not.toHaveBeenCalled();
  click('Azizni tanlash');
  await screen.findByText(/Tanlov saqlanmadi/);
  expect(screen.queryByText('Tanlovni bekor qilish')).toBeNull();
  click('Azizni tanlash');
  await screen.findByText(/boshqa oynada/);
  expect(
    screen.getByRole('button', { name: 'Dilnozani tanlash' }).getAttribute('aria-pressed')
  ).toBe('true');
  save.mockResolvedValue({ choices: {}, conflict: false });
  click('Tanlovni bekor qilish');
  expect(save).toHaveBeenLastCalledWith(42, {
    key: pairs[0].key,
    previous: 'dilnoza',
    selected: null,
  });
  await waitFor(() => expect(screen.queryByText('Tanlovni bekor qilish')).toBeNull());
});
