import { UiIcon } from 'shared/ui/UiIcon';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { ACCEPTED_ATTACHMENT_TYPES } from '../../../domain/feedback';
import { useFeedbackForm } from '../../../application/use-feedback-form';

export function FeedbackSection() {
  const {
    fileInputRef,
    fullName,
    setFullName,
    contact,
    setContact,
    note,
    setNote,
    attachment,
    attachmentError,
    status,
    submitError,
    selectAttachment,
    removeAttachment,
    submit,
  } = useFeedbackForm();
  return (
    <Box
      component="section"
      id="feedback"
      aria-labelledby="feedback-heading"
      sx={{
        py: { xs: 4, md: 7 },
        contentVisibility: 'auto',
        containIntrinsicSize: 'auto 440px',
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            gap: { xs: 4, md: 8 },
            display: 'grid',
            alignItems: 'start',
            gridTemplateColumns: {
              xs: 'minmax(0,1fr)',
              md: 'minmax(280px, 0.85fr) minmax(0, 1.15fr)',
            },
          }}
        >
          <Box sx={{ maxWidth: 435 }}>
            <Typography
              id="feedback-heading"
              component="h2"
              variant="h3"
              sx={{ letterSpacing: '-0.025em' }}
            >
              Xato yoki taklif bormi?
            </Typography>
            <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
              Maqola nomini yoki havolasini yozing. Qaysi jumla, formula yoki kodni o‘zgartirish
              kerakligini aytsangiz, xatoni tezroq topamiz.
            </Typography>
            <Button
              component="a"
              href="https://github.com/cp-uz/cp-uz"
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<UiIcon icon="mingcute:github-line" width={19} />}
              endIcon={<UiIcon icon="solar:arrow-right-up-linear" width={16} />}
              sx={{ mt: 1.5, px: 0 }}
            >
              GitHub orqali tuzatish taklif qilish
            </Button>
          </Box>

          <Box component="form" onSubmit={submit} noValidate>
            <Box
              sx={{
                gap: 2,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
              }}
            >
              <TextField
                disabled={status === 'submitting'}
                required
                fullWidth
                label="Ism-familiya"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 160 } }}
              />
              <TextField
                disabled={status === 'submitting'}
                fullWidth
                label="Aloqa (ixtiyoriy)"
                placeholder="Telegram, telefon yoki email"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                slotProps={{ htmlInput: { maxLength: 255 } }}
              />
              <TextField
                disabled={status === 'submitting'}
                required
                fullWidth
                multiline
                minRows={4}
                label="Izoh"
                placeholder="Masalan, BFS maqolasidagi ikkinchi misolda…"
                helperText={note.length ? `${note.length} / 3000` : undefined}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                sx={{ gridColumn: '1 / -1' }}
                slotProps={{ htmlInput: { maxLength: 3000 } }}
              />
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              spacing={2}
              sx={{ mt: 1.5 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <input
                  ref={fileInputRef}
                  hidden
                  type="file"
                  disabled={status === 'submitting'}
                  accept={ACCEPTED_ATTACHMENT_TYPES}
                  onChange={selectAttachment}
                />
                {attachment ? (
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minHeight: 44 }}>
                    <UiIcon icon="solar:file-check-linear" width={21} />
                    <Typography variant="body2" sx={{ minWidth: 0, flexGrow: 1 }} noWrap>
                      {attachment.name}
                    </Typography>
                    <Button
                      color="inherit"
                      size="small"
                      disabled={status === 'submitting'}
                      onClick={removeAttachment}
                      sx={{ flexShrink: 0 }}
                    >
                      Olib tashlash
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    color="inherit"
                    disabled={status === 'submitting'}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{ px: 0 }}
                    startIcon={<UiIcon icon="solar:paperclip-linear" width={20} />}
                  >
                    Fayl biriktirish
                  </Button>
                )}
                {attachmentError && (
                  <Typography
                    role="alert"
                    variant="caption"
                    sx={{ display: 'block', mt: 0.5, color: 'error.main' }}
                  >
                    {attachmentError}{' '}
                    <Button type="button" size="small" onClick={removeAttachment}>
                      Faylsiz davom etish
                    </Button>
                  </Typography>
                )}
              </Box>

              <Button
                type="submit"
                size="large"
                variant="contained"
                color="primary"
                disabled={
                  status === 'submitting' ||
                  Boolean(attachmentError) ||
                  !fullName.trim() ||
                  !note.trim()
                }
                endIcon={<UiIcon icon="solar:arrow-right-linear" width={19} />}
                sx={{ flexShrink: 0 }}
              >
                {status === 'submitting' ? 'Yuborilmoqda…' : 'Yuborish'}
              </Button>
            </Stack>
            {status === 'success' && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Rahmat. Murojaatingiz jamoaga yuborildi.
              </Alert>
            )}
            {status === 'error' && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {submitError}
              </Alert>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
