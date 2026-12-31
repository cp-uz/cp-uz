# Olimpiada mavsumlari canonical content formati

Bu katalog cp.uz season timeline, olimpiadalar va mahalliy ishtirokchilar uchun tahrir
qilinadigan yagona manba. Har bir mavsum, olimpiada va ishtirokchi alohida JSON faylda
saqlanadi; bazadagi satrlar `import_seasons` orqali deterministik va idempotent yaratiladi.

## Tuzilma

```text
content/seasons/
  2025-2026/
    season.json
    events/
      apio-2026.json
      ioi-2026.json
      ...
    participants/
      jahonali-xaydaraliyev.json
      ...
  2026-2027/
    season.json
    events/
      ...
    participants/
      ...
  schema/
    season-content.schema.json
```

- `season.json` — mavsum metadata, route va eventlar orasidagi edge’lar.
- `events/<slug>.json` — bitta olimpiada/bosqich, resurslar, manbalar va natijalar.
- `participants/<slug>.json` — bitta canonical ishtirokchi profili va platforma akkauntlari.
- Event natijasidagi `participant` qiymati profil JSON’ini takrorlamaydi; u participant
  slugiga reference bo‘ladi.
- Katalog va fayl nomlari ichidagi slug bilan aynan teng bo‘lishi shart.

## O‘quvchilar va talabalar

`season.json` ichidagi `audience` maydoni taqvim kimga mo‘ljallanganini bildiradi.
Eski fayllarda qiymat berilmasa, import `school` deb oladi. Talabalar uchun
`university` va `talabalar-2026-2027` kabi alohida slug ishlatiladi. Bitta yilning
ikkita taqvimi mustaqil yuklanadi. Sayt toifani almashtirganda boshlanish yilini
saqlaydi. Mos yil bo‘lmasa, avval ajratib ko‘rsatilgan, so‘nggi tanlov sifatida
eng yangi mavsum ochiladi. Talabalar taqvimida `is_featured: true` bo‘lgan tadbir
birinchi ochiladi. Bosqichlarning tartibini `order` belgilaydi.

Jamoa natijasida `team.school` universitetni, `team.roster` rasmiy jadvalda qanday
berilgan bo‘lsa, shunday tarkibni saqlaydi. Alohida profillar tasdiqlansa,
`team.members` ishlating. Sayt avval shu profillarni ko‘rsatadi. Shaxsiy profili
bo‘lmagan mavsumda ham `participants/.gitkeep` saqlanadi.

```json
{
  "key": "icpc:team:alpha",
  "team": {"name": "Alpha", "school": "Universitet", "roster": "A, B, C"},
  "rank": 1,
  "score": 2,
  "penalty_seconds": 3900,
  "problem_results": "+ +2 -3 ."
}
```

ICPC uchun `score` yechilgan masalalar sonini, `penalty_seconds` jami jarima
vaqtini soniyalarda bildiradi. Daqiqada berilgan jarimani 60 ga ko‘paytiring.
`problem_results`da A dan boshlab har bir masalaga bittadan belgi yoziladi.
`+` yechimni, `+2` ikki xatodan keyingi yechimni, `-3` uchta muvaffaqiyatsiz
urinishni, `.` bo‘sh katakni bildiradi. Import `+` bilan boshlangan kataklar
sonini `score` bilan solishtiradi. Faqat yakuniy natija ma’lum bo‘lsa, masalalar
taqsimotini kiritmang. Noma’lum qiymat va nol alohida saqlanadi.

## Import

Buyruqlar `backend` katalogida bajariladi:

```bash
python manage.py import_seasons --dry-run
python manage.py import_seasons --prune
python manage.py import_seasons --path ../content/seasons --dry-run
```

Default manzil repository’da `content/seasons`, production containerda
`/app/content/seasons`.

- Import bitta tranzaksiyada ishlaydi: xato bo‘lsa hech narsa qisman saqlanmaydi.
- Bir katalogni qayta import qilish dublikat yaratmaydi. Mavsum `slug`, route/event `code`,
  resource/source `url`, participant `slug`, natija esa `key` orqali yangilanadi.
- `--dry-run` validatsiya va importni bajaradi, so‘ng tranzaksiyani rollback qiladi.
- `--prune` canonical fayllardan olib tashlangan season bolalari, natijalar, aliaslar va
  participant platforma akkauntlarini bazadan ham tozalaydi.
- `--clear` import qilinayotgan season sluglarini oldin o‘chirib qayta yaratadi; oddiy deploy
  uchun tavsiya qilinmaydi.
- Eski bitta `season_seed.json` fayli backward compatibility va testlar uchun `--path` orqali
  hali ham qabul qilinadi, lekin editorial manba sifatida ishlatilmaydi.

## Mavsum fayli

```json
{
  "slug": "2026-2027",
  "title": "2026–2027 sport dasturlash mavsumi",
  "summary": "Mavsum tavsifi.",
  "start_date": "2026-09-01",
  "end_date": "2027-09-30",
  "publication_status": "published",
  "verification_status": "pending",
  "is_featured": true,
  "order": 20,
  "routes": [
    {
      "code": "main",
      "title": "Asosiy olimpiada va IOI yo‘li",
      "kind": "official",
      "color": "blue",
      "order": 10
    }
  ],
  "edges": []
}
```

## Event fayli

```json
{
  "code": "G1",
  "slug": "ioi-2027",
  "title": "IOI 2027",
  "type": "international",
  "publication_status": "published",
  "event_status": "scheduled",
  "verification_status": "verified",
  "date_precision": "range",
  "start_date": "2027-09-12",
  "end_date": "2027-09-19",
  "route_memberships": [
    {"route_code": "main", "order": 100, "node_style": "final"}
  ],
  "resources": [],
  "sources": [],
  "results": [
    {
      "key": "G1:participant:jahonali-xaydaraliyev",
      "participant": "jahonali-xaydaraliyev",
      "rank": 12,
      "score": "139.34",
      "medal": "silver",
      "is_local": true,
      "order": 1
    }
  ]
}
```

## Participant fayli

```json
{
  "full_name": "Jahonali Xaydaraliyev",
  "slug": "jahonali-xaydaraliyev",
  "country_code": "UZB",
  "school": "Muhammad al-Xorazmiy nomidagi ixtisoslashtirilgan maktab",
  "photo_url": "/assets/seasons/participants/jahonali-xaydaraliyev.jpg",
  "aliases": ["Jakhonali Khaydaraliev"],
  "platform_accounts": [
    {
      "platform": "codeforces",
      "handle": "JahonaliX",
      "url": "https://codeforces.com/profile/JahonaliX",
      "is_verified": true
    }
  ]
}
```

Hozir qo‘llab-quvvatlanadigan platformalar: `codeforces`, `atcoder`, `kepuz` va
`robocontest`. Har bir akkauntda `handle`, `url`, ixtiyoriy `title`, `is_verified`,
`is_public` va `order` maydonlari mavjud.

## Identifikator va statuslar

- `Season.slug` global va o‘zgarmas: masalan `2025-2026`.
- `Route.code` va `Event.code` mavsum ichida unique.
- `Event.slug` URL va event fayli nomi uchun ishlatiladi.
- Har bir resultga barqaror `key` berish tavsiya qilinadi.
- `publication_status`, `event_status` va `verification_status` bir-biridan mustaqil.
- Sana noma’lum bo‘lsa `date_precision: "tba"` va `start_date/end_date: null` ishlatiladi;
  taxminiy soxta sana qo‘yilmaydi.
- Ism transliteratsiyasi farq qilsa bitta `full_name` va qidiruv uchun `aliases` ishlatiladi.

To‘liq validatsiya qoidalari [`schema/season-content.schema.json`](schema/season-content.schema.json)
faylida. Manba va aniqlik izohlari [`DATA_NOTES.md`](DATA_NOTES.md) da saqlanadi.

## Insonlar

`people.json` ichidagi `order` ro‘yxati kartalarning qo‘lda belgilangan ketma-ketligidir.
Profil o‘rnini o‘zgartirish uchun faqat uning slugini kerakli joyga ko‘chiring.
Har bir slug ro‘yxatda aynan bir marta qatnashadi. Qidiruv va filtrlar tartibni saqlaydi.
Profilning `highlight` matni eng muhim yutuqni, `photo_url` esa ommaviy portretni bildiradi.
Maktab davridagi ishtirokchi mavjud bo‘lsa, aynan o‘sha slugdan foydalaning.

Profilni vaqtincha yashirish uchun admin panelida **Reytingdan yashirish** belgisini
yoqing. Belgini olib tashlasangiz, profil saqlangan o‘rniga qaytadi. Yashirilgan
profil «Insonlar» ro‘yxatida, qidiruvda va Versus juftliklarida ko‘rinmaydi.
Profil havolasi, musobaqa natijalari, jamoa tarkibi va avvalgi ovozlar saqlanadi.

`people.json` ichida ham profilga `"hidden_from_ranking": true` yozish mumkin.
Slug `order` ro‘yxatida qoladi. Import bu qiymat o‘zgargandagina admin tanlovini
yangilaydi. Alohida mahalliy Versus skripti ko‘rinishni shu fayldan oladi.

Jamoaning `roster_slugs` maydoni `roster` dagi ismlar bilan bir xil tartibda yoziladi.
Ishonchli ma’lumot topilmagan o‘ringa `null` qo‘yiladi. Faqat familiyasi bir xil bo‘lgan
odamlar avtomatik bog‘lanmaydi. Musobaqada qatnashgan har bir kishi katalogga kiritilmaydi.

`accounts` ichida ochiq profilning platformasi va taxallusi saqlanadi. Reyting tarixi
bo‘lsa, eng yuqori reyting va o‘sha paytdagi unvonni `max_rating` va `max_title`
maydonlarida birga yozing. Reyting tarixi bo‘lmasa, bu maydonlarni kiritmang.
`as_of` boshlang‘ich ma’lumot olingan kunni bildiradi.
`python manage.py import_seasons` yangi rekordni eski nusxa bilan almashtirmaydi.
`python manage.py sync_platform_ratings` faqat yangilanishi kerak bo‘lgan ochiq profillarni
tekshiradi. `--force` bugun tekshirilgan profillarni ham qayta tekshiradi.
