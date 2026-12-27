import React from 'react';
import { flushSync } from 'react-dom';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ThemeProvider } from '../src/app/theme/theme-provider';
import { SettingsProvider } from '../src/app/providers/settings/SettingsProvider';
import { defaultSettings } from '../src/app/providers/settings/settings-config';
import PeoplePage from '../src/modules/seasons/ui/pages/PeoplePage';
import { TeamStandings } from '../src/modules/seasons/ui/shared/TeamStandings';
import type { SeasonEvent } from '../src/modules/seasons/domain';

vi.mock('../src/modules/seasons/application', () => ({
  seasonQueries: {
    people: async () =>
      Array.from({ length: 43 }, (_, i) => ({
        slug: `p-${i + 1}`,
        name: `Participant ${i + 1}`,
        highlight: 'IOI',
      })),
  },
}));

vi.mock('../src/modules/seasons/ui/shared/SeasonParticipantDialog', () => ({
  SeasonParticipantDialog: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>Close profile</button>
  ),
}));

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: false,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

function openList(url: string, element = <PeoplePage />) {
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [url] });
  render(
    <SettingsProvider defaultSettings={defaultSettings}>
      <ThemeProvider>
        <RouterProvider
          router={router}
          flushSync={(run) => {
            flushSync(run);
          }}
        />
      </ThemeProvider>
    </SettingsProvider>
  );
  return router;
}

it('restores a linked page after loading and keeps it through profile and history navigation', async () => {
  const router = openList('/people?page=2&ref=test');
  await screen.findByText('Participant 21');
  expect(screen.queryByText('Participant 20')).toBeNull();
  expect(screen.getByRole('link', { name: '3-sahifa' }).getAttribute('href')).toBe(
    '/people?page=3&ref=test'
  );
  fireEvent.click(screen.getByText('Participant 21'));
  fireEvent.click(await screen.findByText('Close profile'));
  await waitFor(() => expect(router.state.location.search).toBe('?page=2&ref=test'));
  fireEvent.click(screen.getByRole('link', { name: '3-sahifa' }));
  await screen.findByText('Participant 43');
  await act(() => router.navigate(-1));
  expect(screen.getByText('Participant 21')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Insonlarni qidirish'), { target: { value: '43' } });
  expect(router.state.location.search).toBe('?ref=test&q=43');
  expect(screen.getByText('Participant 43')).toBeTruthy();
});

it('clamps stale links and closes a directly linked person without leaving the site', async () => {
  const router = openList('/people?page=99&person=p-41');
  await screen.findByText('Participant 41');
  await waitFor(() => expect(router.state.location.search).toBe('?page=3&person=p-41'));
  fireEvent.click(screen.getByText('Close profile'));
  await waitFor(() => expect(router.state.location.search).toBe('?page=3'));
  await act(() => router.navigate('/people?page=-1'));
  await waitFor(() => expect(router.state.location.search).toBe(''));
  expect(screen.getByText('Participant 1')).toBeTruthy();
});

it('resolves an ICPC team link to its actual page and keeps the list filters in other page links', async () => {
  const results = Array.from({ length: 32 }, (_, i) => ({
    id: i + 1,
    rank: i + 1,
    teamName: `Team ${i + 1}`,
    countryCode: i ? 'UZB' : 'KAZ',
    local: i > 0,
  }));
  const event = { results, slug: 'test' } as SeasonEvent;
  const router = openList(
    '/seasons/test?team=Team+17&q=team&local=1',
    <TeamStandings
      event={event}
      selected={event.results[16]}
      onSelect={vi.fn()}
      onMember={vi.fn()}
    />
  );
  await waitFor(() => expect(router.state.location.search).toContain('page=2'));
  expect(screen.getByRole('link', { name: '1-sahifa' }).getAttribute('href')).toBe(
    '/seasons/test?q=team&local=1'
  );
  fireEvent.click(screen.getByRole('link', { name: '3-sahifa' }));
  await screen.findByText('Team 32');
  expect(router.state.location.search).toBe('?q=team&local=1&page=3');
});
