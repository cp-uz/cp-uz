import { appRoutes } from 'shared/config';

export const navItems = [
  {
    to: appRoutes.seasons,
    label: 'Olimpiada mavsumi',
    icon: 'solar:calendar-mark-linear',
  },
  { to: appRoutes.algorithms, label: 'Algoritmlar', icon: 'cp:miscellaneous' },
  { to: appRoutes.tasks, label: 'Masalalar', icon: 'solar:documents-minimalistic-linear' },
  { to: appRoutes.people, label: 'Insonlar', icon: 'solar:users-group-rounded-linear' },
];

const glossaryItem = {
  to: appRoutes.dictionary,
  label: 'Lug‘at',
  icon: 'solar:notebook-bookmark-linear',
};

export const utilityItems = [
  glossaryItem,
  { to: appRoutes.saved, label: 'Saqlanganlar', icon: 'solar:bookmark-linear' },
  { to: appRoutes.profile, label: 'Mening profilim', icon: 'solar:user-circle-linear' },
];

export const footerItems = [
  ...navItems,
  { to: appRoutes.roadmap, label: 'Yo‘l xaritasi', icon: 'cp:roadmap' },
  glossaryItem,
];

export const isNavItemSelected = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);
