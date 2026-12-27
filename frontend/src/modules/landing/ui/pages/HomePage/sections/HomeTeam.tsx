import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { teamMembers } from './team-members';

export function HomeTeam() {
  return (
    <Box
      component="section"
      aria-labelledby="team-heading"
      sx={{
        py: { xs: 4, md: 6 },
        borderBlock: '1px solid',
        borderColor: 'divider',
        bgcolor: 'rgba(var(--palette-grey-500Channel) / 0.055)',
      }}
    >
      <Container maxWidth="xl">
        <Typography
          id="team-heading"
          component="h2"
          variant="h3"
          sx={{ mb: { xs: 2.5, md: 4 }, letterSpacing: '-0.025em' }}
        >
          cp.uz jamoasi
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 2, sm: 3, lg: 4 },
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              sm: 'repeat(2,minmax(0,1fr))',
              lg: 'repeat(3,minmax(0,1fr))',
            },
          }}
        >
          {teamMembers.map((member) => (
            <Box
              component="article"
              key={member.name}
              sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, md: 2.5 } }}
            >
              <Box
                component="img"
                src={member.image}
                alt={`${member.name} portreti`}
                width={112}
                height={112}
                loading="lazy"
                decoding="async"
                sx={{
                  width: { xs: 68, sm: 80, md: 104 },
                  height: 'auto',
                  aspectRatio: '1 / 1',
                  flexShrink: 0,
                  objectFit: 'cover',
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                }}
              />
              <Box>
                <Typography component="h3" variant="subtitle1">
                  {member.name}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.375, color: 'text.secondary' }}>
                  {member.role}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
