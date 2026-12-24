# MPSC Study Desk content upgrade

This checklist tracks the revised lessons, MCQs and PDFs. The original data in `data.js` retains stable chapter IDs for earlier progress and backup files. The subject and combined PDFs in `books/` are the revised editions.

## Syllabus review

The crosswalk uses the two pages of the Maharashtra Public Service Commission prelim syllabus dated 15 November 2022, reviewed in a [mirrored copy of the commission document](https://mpscmaterial.com/wp-content/uploads/2022/11/MPSC-Non-Gazetted-Group-B-and-C-Prelim-Syllabus.pdf). The [current administration summary](https://mymaharashtra.in/en/shikshan/talathi-bharti-2026-syllabus-mpsc-group-c-exam-pattern-previous-papers-10540) identifies that date as the syllabus cited by MPSC for this prelim. Confirm the current recruitment notice directly before the final release.

The time limit, question count and quarter-mark deduction also appear on the cover of the [official 2024 Group C question paper](https://mpsc.gov.in/web/api/v1/downloadFile/english/10893). The library includes the original Set A booklet and the [MPSC final key](https://mpsc.gov.in/web/api/v1/downloadFile/english/11232).

The legacy corpus contains 522 factual anchors. Across the 3,275 legacy question records, 139 repeat a question stem and its option set after normalising text and ignoring option order. Some other records test the same facts in different forms. Practice sampling deduplicates identical items without changing the IDs used by earlier review records.

## Batch progress

| Batch | Textbook chapters published | Original revised MCQs | Offline chapter PDFs |
| --- | --- | ---: | ---: |
| 1 | Indian Polity 1 | 75 | 2 |
| 2 | Indian Polity 2–3 | 125 | 4 |
| Theory-first continuation, now complete | Indian Polity 4–10 | 350 | Deferred |
| 3 | Indian Polity 11–14 | 200 | Deferred |
| 4 | Indian Polity 15–23 | 450 | Deferred |
| 5 | History 1–4 | 200 | Deferred |
| 6 | History 5–18 | 700 | Deferred |
| 7 | Geography 1–4 | 200 | Deferred |
| 8 | Geography 5–16 | 600 | Deferred |
| 9 | Economics 1–12 | 600 | Deferred |
| 10 | General Science 1–20 | 1,000 | Deferred |
| 11 | Mathematics 1–15 | 750 | Deferred |
| 12 | Reasoning 1–15 | 750 | Deferred |
| 13 | Current Affairs 1–4 | 200 | Deferred |
| 14 | Current Affairs 5–12 | 400 | Deferred |
| Total | 131 of 131 with revised content and MCQs | 6,600 | 6 |

The active exam bank contains 6,600 revised questions. Every chapter has at least 50 original questions with explanations. Two Indian Polity chapters have 75 each.

All eight subjects are complete in the offline app and in the 18 revised subject and combined volumes. Mathematics and Reasoning use worked sample questions and quick methods. All 12 Current Affairs chapters have referenced lessons and 50 explained MCQs each. The content includes dated releases through December 2026.

Run `node verify-upgrade.cjs` for content checks. Pass a Chrome executable path to run browser checks. Use `publish-books.cjs` to stage the 18 subject and combined volumes. `publish-chapter-books.ps1` handles individual chapter PDFs.

| Subject | Legacy chapters | Revised chapters | Priorities for authoring |
| --- | ---: | ---: | --- |
| Indian Polity | 23 | 23 | Theory and MCQs complete. |
| History | 18 | 18 | Theory and MCQs complete. |
| Geography | 16 | 16 | Theory and MCQs complete. |
| Economics | 12 | 12 | Theory and MCQs complete. |
| General Science | 20 | 20 | Theory and MCQs complete. |
| Mathematics | 15 | 15 | Worked examples and MCQs complete. |
| Reasoning | 15 | 15 | Worked examples and MCQs complete. |
| Current Affairs | 12 | 12 | Referenced lessons and MCQs complete. |

## Release milestones

- [x] Inventory the existing eight subjects and 131 chapters and check the supplied reference chapter.
- [x] Publish the first revised chapter, 75 original questions and separate chapter PDFs.
- [x] Publish Chapters 2–3 with 125 original questions, chapter revision sheets and four separate chapter PDFs.
- [x] Preserve existing storage key and legacy question IDs in review lookups.
- [x] Compare the provisional syllabus crosswalk with the commission's 15 November 2022 syllabus document.
- [x] Include the 2024 official question paper and final answer key as offline reference PDFs.
- [ ] Confirm the recruitment notice and any later amendments directly with MPSC before the final release.
- [x] Publish revised study material and MCQs for all 131 chapters.
- [x] Publish at least 50 original, explained MCQs per chapter and check distinct question stems, answer choices and coverage by topic.
- [ ] Verify official past papers against their final keys before importing or labelling any item as a PYQ.
- [x] Regenerate eight subject notes books, eight subject question books and two combined books from the revised content.
- [ ] Verify the final exports, PDF pagination and Marathi text, plus offline navigation, scoring and progress on the finished corpus.

## Chapter inventory

The study status below records the legacy chapter IDs used by progress backups. Chapter numbers in the interface are one-based.

### Indian Polity

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 0-0 | Historical Background of the Indian Constitution | 14 | Revised (75 questions) |
| 0-1 | Making of the Indian Constitution | 22 | Revised (75 questions) |
| 0-2 | Salient Features and Sources of the Constitution | 5 | Revised (50 questions) |
| 0-3 | Preamble and Constitutional Citizenship | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-4 | The Union and Its Territory | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-5 | Citizenship in Depth | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-6 | Fundamental Rights and Equality | 11 | Theory and 50 MCQs revised; PDF deferred |
| 0-7 | Right to Freedom and Constitutional Protections | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-8 | Religious and Cultural Rights and Constitutional Writs | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-9 | Directive Principles and Fundamental Duties | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-10 | President and Vice-President | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-11 | Prime Minister and Council of Ministers | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-12 | Union Executive and Parliament | 5 | Theory and 50 MCQs revised; PDF deferred |
| 0-13 | Parliamentary Houses and Members | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-14 | Parliament and legislative procedure | 3 | Theory and 50 MCQs revised; PDF deferred |
| 0-15 | Judiciary and constitutional bodies | 5 | Theory and 50 MCQs revised; PDF deferred |
| 0-16 | Supreme Court and High Courts | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-17 | State government, federalism and emergencies | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-18 | Governor and state executive | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-19 | State legislature and Maharashtra governance | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-20 | Local self-government | 4 | Theory and 50 MCQs revised; PDF deferred |
| 0-21 | Schedules and elections | 3 | Theory and 50 MCQs revised; PDF deferred |
| 0-22 | Constitutional amendments and special provisions | 4 | Theory and 50 MCQs revised; PDF deferred |

### History

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 1-0 | Ancient Maharashtra and Deccan | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-1 | Ancient India: Indus, Vedic and religions | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-2 | Maurya, Gupta and early medieval India | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-3 | Medieval Maharashtra and Bhakti | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-4 | Delhi Sultanate and Mughals | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-5 | Maratha state | 6 | Theory and 50 MCQs revised; PDF deferred |
| 1-6 | Shivaji Maharaj: administration | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-7 | Maratha expansion and Peshwas | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-8 | British expansion and 1857 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-9 | Colonial land revenue and economy | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-10 | Revolt of 1857 and resistance | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-11 | Reform movements across India | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-12 | Maharashtra social reform | 7 | Theory and 50 MCQs revised; PDF deferred |
| 1-13 | Publications and movements in Maharashtra | 3 | Theory and 50 MCQs revised; PDF deferred |
| 1-14 | Early Congress and Swaraj | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-15 | National movement | 8 | Theory and 50 MCQs revised; PDF deferred |
| 1-16 | Gandhian movements and independence | 4 | Theory and 50 MCQs revised; PDF deferred |
| 1-17 | Maharashtra formation and movements | 4 | Theory and 50 MCQs revised; PDF deferred |

### Geography

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 2-0 | Maharashtra location and divisions | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-1 | Maharashtra districts and administrative geography | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-2 | Sahyadri, plateau and coastal landforms | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-3 | Rivers and dams | 8 | Theory and 50 MCQs revised; PDF deferred |
| 2-4 | Major Indian rivers and basins | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-5 | India: physiography and monsoon | 3 | Theory and 50 MCQs revised; PDF deferred |
| 2-6 | Indian climate and weather | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-7 | Climate, soil and agriculture | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-8 | Soils of India and erosion | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-9 | Cropping seasons and irrigation | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-10 | Population and settlements | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-11 | Minerals, industry and transport | 3 | Theory and 50 MCQs revised; PDF deferred |
| 2-12 | Industries and energy resources | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-13 | Environment and protected areas | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-14 | Natural vegetation and biodiversity | 4 | Theory and 50 MCQs revised; PDF deferred |
| 2-15 | Maps, disasters and environment | 4 | Theory and 50 MCQs revised; PDF deferred |

### Economics

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 3-0 | Basic concepts and national income | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-1 | Demand, supply and market | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-2 | National income accounting | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-3 | Money, banking and inflation | 6 | Theory and 50 MCQs revised; PDF deferred |
| 3-4 | Monetary policy and financial institutions | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-5 | Public budget and deficits | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-6 | Fiscal policy and taxation | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-7 | Money, digital payments and banking | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-8 | Development, agriculture and external sector | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-9 | Public finance, reforms and industry | 4 | Theory and 50 MCQs revised; PDF deferred |
| 3-10 | Poverty, employment and planning | 3 | Theory and 50 MCQs revised; PDF deferred |
| 3-11 | Maharashtra economy and cooperative movement | 4 | Theory and 50 MCQs revised; PDF deferred |

### General Science

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 4-0 | Measurement and scientific method | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-1 | Physics: motion, force and energy | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-2 | Gravitation, pressure and fluids | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-3 | Physics: heat, sound and light | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-4 | Heat and thermodynamics | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-5 | Optics and instruments | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-6 | Waves and sound | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-7 | Physics: electricity and magnetism | 3 | Theory and 50 MCQs revised; PDF deferred |
| 4-8 | Chemistry: matter and atoms | 3 | Theory and 50 MCQs revised; PDF deferred |
| 4-9 | Electricity, circuits and safety concepts | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-10 | Atomic structure and periodic table | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-11 | Chemistry: acids, bases and reactions | 3 | Theory and 50 MCQs revised; PDF deferred |
| 4-12 | Chemical bonding and solutions | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-13 | Biology: cells and human body | 8 | Theory and 50 MCQs revised; PDF deferred |
| 4-14 | Metals, nonmetals and carbon | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-15 | Plant physiology and reproduction | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-16 | Biology: nutrition, disease and ecology | 6 | Theory and 50 MCQs revised; PDF deferred |
| 4-17 | Genetics, evolution and reproduction | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-18 | Scientific units and environment | 4 | Theory and 50 MCQs revised; PDF deferred |
| 4-19 | Human health, immunity and public hygiene | 4 | Theory and 50 MCQs revised; PDF deferred |

### Mathematics

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 5-0 | Number system and simplification | 3 | Worked examples and 50 MCQs; PDF deferred |
| 5-1 | Fractions and decimals | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-2 | HCF, LCM and divisibility | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-3 | Percentages, profit and discount | 3 | Worked examples and 50 MCQs; PDF deferred |
| 5-4 | Ratio and proportion | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-5 | Profit, loss and marked price | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-6 | Ratio, average and mixture | 3 | Worked examples and 50 MCQs; PDF deferred |
| 5-7 | Simple and compound interest | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-8 | Averages and ages | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-9 | Time, work and speed | 3 | Worked examples and 50 MCQs; PDF deferred |
| 5-10 | Time and work, pipes | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-11 | Speed, trains and boats | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-12 | Interest and mensuration | 3 | Worked examples and 50 MCQs; PDF deferred |
| 5-13 | Geometry and mensuration | 2 | Worked examples and 50 MCQs; PDF deferred |
| 5-14 | Data interpretation and basic probability | 2 | Worked examples and 50 MCQs; PDF deferred |

### Reasoning

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 6-0 | Series and analogies | 3 | Worked examples and 50 MCQs; PDF deferred |
| 6-1 | Alphabet series | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-2 | Number series and missing terms | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-3 | Classification and odd one out | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-4 | Analogy | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-5 | Coding and alphabet | 3 | Worked examples and 50 MCQs; PDF deferred |
| 6-6 | Coding-decoding in depth | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-7 | Direction and blood relations | 3 | Worked examples and 50 MCQs; PDF deferred |
| 6-8 | Direction sense and distance | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-9 | Blood relations and family tree | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-10 | Syllogism, ranking and calendar | 3 | Worked examples and 50 MCQs; PDF deferred |
| 6-11 | Ranking and ordering | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-12 | Syllogism and set logic | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-13 | Calendar and clock arithmetic | 2 | Worked examples and 50 MCQs; PDF deferred |
| 6-14 | Seating arrangement and logical conditions | 2 | Worked examples and 50 MCQs; PDF deferred |

### Current Affairs

| ID | Chapter | Legacy anchors | Status |
| --- | --- | ---: | --- |
| 7-0 | Science and technology: 2025–26 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-1 | ISRO missions: 2026 update | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-2 | Science and research: 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-3 | Nuclear energy: 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-4 | National economy and governance updates | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-5 | Union Budget 2026–27: selected announcements | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-6 | Rural employment and schemes 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-7 | International sports 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-8 | Nobel awards 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-9 | Environment: Ramsar updates 2026 | 4 | Theory and 50 MCQs revised; PDF deferred |
| 7-10 | Maharashtra heritage and sports | 3 | Theory and 50 MCQs revised; PDF deferred |
| 7-11 | Maharashtra infrastructure: 2025–26 | 4 | Theory and 50 MCQs revised; PDF deferred |
