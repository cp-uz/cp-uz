import Avatar from '@mui/material/Avatar';

import { portraitStyle } from './portrait';

export function MemberAvatar({ name, photo }: { name: string; photo?: string }) {
  return (
    <Avatar
      aria-hidden="true"
      src={photo}
      alt=""
      slotProps={{ img: { loading: 'lazy' } }}
      sx={(theme) => ({
        width: 36,
        height: 36,
        fontWeight: 700,
        fontSize: 13,
        bgcolor: photo ? '#f2f5fa' : 'rgba(var(--palette-primary-mainChannel) / 0.08)',
        color: 'primary.dark',
        boxShadow: `0 0 0 1px ${theme.vars.palette.divider}`,
        '& img': { ...portraitStyle(photo), mixBlendMode: 'multiply' },
        ...theme.applyStyles('dark', { color: 'primary.light' }),
      })}
    >
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')}
    </Avatar>
  );
}
