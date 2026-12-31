// Keep one source image per published photo and frame it consistently at every avatar size.
export function portraitStyle(url?: string) {
  if (url?.endsWith('/azamat-rustamov-msitf-2024.jpg')) {
    return { objectPosition: 'center top', transform: 'scale(3.3) translate(-1.5%, -1.5%)' };
  }
  if (url?.endsWith('/it-park-cup-jamoa.png#jamshidxon')) {
    return { objectPosition: 'right center', transform: 'scale(4.7) translate(7.8%, -2.5%)' };
  }
  if (url?.endsWith('/murodjon-davronov-jamoa.png#murodjon')) {
    return { objectPosition: 'left center', transform: 'scale(7.35) translate(33.7%, 14%)' };
  }
  if (url?.endsWith('/tatu-urganch-jamoa.png#islom')) {
    return { objectPosition: 'left center', transform: 'scale(3.48) translate(-3.6%, 25.4%)' };
  }
  if (url?.endsWith('/tatu-urganch-jamoa.png#shavkat')) {
    return { objectPosition: 'center', transform: 'scale(3.26) translate(-11.2%, 21.5%)' };
  }
  if (url?.endsWith('/tatu-urganch-jamoa.png#qudrat')) {
    return { objectPosition: 'right center', transform: 'scale(3.28) translate(-22%, 26.6%)' };
  }
  if (url?.endsWith('/temurbek-khujaev.jpg')) {
    return { transform: 'scale(2.8) translate(-0.6%, 1%)' };
  }
  if (url?.endsWith('/asadullo-ganiev-it-park.jpg')) {
    return { objectPosition: 'center', transform: 'scale(2.18) translate(6%, -1%)' };
  }
  if (url?.endsWith('/behruz-azam-it-park.png')) {
    return { transform: 'scale(1.91) translateY(22.4%)' };
  }
  if (url?.endsWith('/bobosher-musurmonov-newuu.jpg')) {
    return { transform: 'scale(4.78) translate(-0.9%, 38.1%)' };
  }
  if (url?.endsWith('/ozodbek-xaydaraliyev.png')) {
    return { objectPosition: 'center top', transform: 'scale(2.4) translate(-2.5%, -3.5%)' };
  }
  if (url?.endsWith('/ravshan-rahmiddinov.png')) {
    return { objectPosition: 'center' };
  }
  if (url?.endsWith('/ioi-2026-natijalar.jpg#jahonali')) {
    return { objectPosition: 'left center', transform: 'scale(5.25) translate(29.6%, 3.7%)' };
  }
  if (url?.endsWith('/xorazmiy-toshkent-2026.jpg#muhammadqodir')) {
    return { transform: 'scale(3.55) translate(19.5%, 9%)' };
  }
  if (url?.endsWith('/timur-kadirbergenov.jpg')) {
    return { objectPosition: 'center top', transform: 'scale(2.04) translate(-22.4%, 5%)' };
  }
  if (url?.endsWith('/jahongirshoh-avazxonov.jpg') || url?.endsWith('/ulugbek-raxmatullayev.jpg')) {
    return { objectPosition: 'center top' };
  }
  if (url?.endsWith('/xorazmiy-informatika-2026.jpg#behruzbek')) {
    return { transform: 'scale(4.12) translate(32.6%, 7.5%)' };
  }
  if (url?.endsWith('/xorazmiy-informatika-2026.jpg#isamatdin')) {
    return { transform: 'scale(4.12) translate(-32.6%, 7.5%)' };
  }
  if (url?.endsWith('/javohir-toshtemirov.jpg')) {
    return { objectPosition: 'center top', transform: 'scale(2.25) translate(7.5%, 19%)' };
  }
  if (url?.endsWith('/icpc-husayn-hasanov-tuit.jpg')) {
    return { transform: 'scale(1.55) translate(-5%, 13%)' };
  }
  if (url?.endsWith('/izzat-akbarov.jpg')) {
    return { transform: 'scale(2.65) translateY(21%)' };
  }
  if (url?.endsWith('/icpc-rafael-ashrapov.jpg')) {
    // The university's embedded thumbnail has no EXIF orientation of its own.
    return { transform: 'rotate(90deg) scale(4.1) translate(6%, -1.6%)' };
  }
  if (url?.endsWith('/azizbek-marufjonov-webinar.png')) {
    return { objectPosition: 'left center', transform: 'translate(2%, -12%) scale(2.95)' };
  }
  if (url?.endsWith('/sunatullo-hojiyev-it-park.jpg')) {
    return { objectPosition: '76% center', transform: 'translateY(19%) scale(2.58)' };
  }
  return { objectPosition: 'center 20%' };
}
