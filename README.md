# MPSC Study Desk

MPSC Study Desk is an offline study app for Maharashtra Public Service Commission (MPSC) Group C prelims preparation. Read **131 chapters**, practise **6,600 original MCQs with explanations**, explore **three interactive maps**, and open **18 study and practice books** from the web app or the Android APK.

[Download the ready-to-run Windows ZIP](https://github.com/Abhijeet973/mpsc-study-desk/releases/download/windows-v1.0.6/MPSC-Study-Desk-Windows-x64-1.0.6.zip) · [Download the Android 1.0.6 APK](https://github.com/Abhijeet973/mpsc-study-desk/releases/download/v1.0.6/MPSC-Study-Desk-1.0.6.apk)

## Study material

| Subject | Chapters | Format |
| --- | ---: | --- |
| Indian Polity | 23 | Theory and explained MCQs |
| History | 18 | Theory and explained MCQs |
| Geography | 16 | Theory and explained MCQs |
| Economics | 12 | Theory and explained MCQs |
| General Science | 20 | Theory and explained MCQs |
| Mathematics | 15 | Worked examples, shortcuts, and explained MCQs |
| Reasoning | 15 | Worked examples, shortcuts, and explained MCQs |
| Current Affairs | 12 | Referenced lessons and explained MCQs |
| **Total** | **131** | |

- **Chapter reader.** Switch between **Continuous** and **Pages**. Use the chapter toolbar to return to the subject, bookmark a chapter, turn on focus reading, resize the text, switch between light and dark themes, or print notes. The sidebar also includes note search and a Marathi glossary.
- **Practice exams.** Start with a chapter quiz or select topics and difficulty. The timed mock has **100 questions in 60 minutes** and deducts **0.25 marks** per incorrect answer. Use **Mistake review**, **Bookmarked questions**, and **Exam history** to revisit your work.
- **Interactive maps.** Explore all **36 Maharashtra districts**, India's states and union territories, and selected world geography. Select a region, river, or marker to see the available facts. The maps are drawn locally and work offline.
- **PDF library.** Open subject-wise notes, practice books with explained answer keys, combined volumes, selected chapter PDFs, and the official MPSC 2024 Group C prelim paper and final answer key. Use **Set A** when checking the bundled paper. The original practice questions are labeled separately from the official paper.

See the [syllabus crosswalk and chapter inventory](CONTENT_UPGRADE.md) for the full topic list.

## Run on Windows

1. [Download the portable ZIP for 64-bit Windows (x64)](https://github.com/Abhijeet973/mpsc-study-desk/releases/download/windows-v1.0.6/MPSC-Study-Desk-Windows-x64-1.0.6.zip).
2. Right-click the ZIP and choose **Extract All**. Open the extracted folder.
3. Double-click `OPEN_STUDY_DESK.bat`. It opens the app in your browser at [127.0.0.1:47831](http://127.0.0.1:47831).

The portable ZIP includes Node.js, the app source, and all study material. You can run it offline after extraction without installing Node.js or editing files. External reference links need an internet connection.

To run a Git clone or the [GitHub source ZIP](https://github.com/Abhijeet973/mpsc-study-desk/archive/refs/heads/main.zip), install [Node.js](https://nodejs.org/) for your platform, then run `node study-server.cjs` from the project directory and open the same address. The server only listens on your computer and has no npm dependencies.

## Install on Android

1. On your phone, [download `MPSC-Study-Desk-1.0.6.apk`](https://github.com/Abhijeet973/mpsc-study-desk/releases/download/v1.0.6/MPSC-Study-Desk-1.0.6.apk). If you download it on your computer, copy the APK to your phone.
2. Open the APK from **Downloads** or your phone's file manager and follow the Android installation prompt.
3. Launch **MPSC Study Desk**. To bring over existing progress, use the backup instructions below.

The APK includes the study material for offline use. Use the [v1.0.6 release page](https://github.com/Abhijeet973/mpsc-study-desk/releases/tag/v1.0.6) for the APK and its SHA-256 checksum.

## Back up or move your progress

| Platform | Where progress is saved |
| --- | --- |
| Windows with the launcher | `userdata/progress.json` in your extracted project folder. Clearing browser data leaves this file intact. |
| Android | The app's private storage on your phone. Export a backup before uninstalling the app or clearing its storage. |

1. On your old device, open **Progress backup → Export progress** and save the `.json` file.
2. Copy that file to the new device. For a move from Windows to Android, transfer it separately from the APK.
3. On the new device, open **Progress backup → Restore backup** and select the `.json` file. Check your saved chapters and exam history after restoring.

If you used the older browser-only version, open its original `index.html` in the same browser profile and export your progress there first. Keep the backup private. It contains your study activity.

## Project files

| Path | Purpose |
| --- | --- |
| `index.html`, `app.js`, `reader.js`, `exams.js` | Web interface, chapter reader, and exam tools |
| `data.js`, `textbook.js`, `textbook-questions.js` | Subject data, chapters, and practice questions |
| `atlas.js`, `atlas-data.js`, `atlas-boundaries.js` | Interactive maps and local map data |
| `books/` | Offline PDFs and previous-paper materials |
| `study-server.cjs`, `OPEN_STUDY_DESK.bat` | Local Windows launcher and progress storage |

## Credits and sources

MPSC Study Desk is an independent study project by [Abhijeet Shinde](https://github.com/Abhijeet973). Map source credits and dataset details are in [ATLAS_SOURCES.md](ATLAS_SOURCES.md). The license for the Maharashtra district boundaries is in [ATLAS_DISTRICT_LICENSE.txt](ATLAS_DISTRICT_LICENSE.txt).

See [START_HERE.txt](START_HERE.txt) for the original quick-start guide and [GitHub Issues](https://github.com/Abhijeet973/mpsc-study-desk/issues) to report an issue. Keep progress backups and other personal files out of issue attachments.
