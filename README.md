<div align="center">

# 📝 Online Notepad

### A polished, production-quality browser-based note taking application  
**Fast • Keyboard-driven • Distraction-free**

<br>

[![GitHub](https://img.shields.io/badge/GitHub-mohamed--Mma-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mohamed-Mma)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=for-the-badge)](LICENSE-APACHE)
[![License: BSD-3](https://img.shields.io/badge/License-BSD%203--Clause-orange.svg?style=for-the-badge)](LICENSE-BSD)
[![License: ISC](https://img.shields.io/badge/License-ISC-green.svg?style=for-the-badge)](LICENSE-ISC)
[![License: MPL 2.0](https://img.shields.io/badge/License-MPL--2.0-orange.svg?style=for-the-badge)](LICENSE-MPL-2.0)
[![License: GPL 3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg?style=for-the-badge)](LICENSE-GPL-3.0)
[![License: LGPL 3.0](https://img.shields.io/badge/License-LGPL--3.0-lightgrey.svg?style=for-the-badge)](LICENSE-LGPL-3.0)

<br>

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TipTap](https://img.shields.io/badge/TipTap-Editor-A8E6CF?style=for-the-badge)](https://tiptap.dev/)
[![Zustand](https://img.shields.io/badge/Zustand-State-FF6B6B?style=for-the-badge)](https://zustand-demo.pmnd.rs/)
[![Dexie](https://img.shields.io/badge/Dexie-IndexedDB-4ECDC4?style=for-the-badge)](https://dexie.org/)

<br>

![Banner](https://img.shields.io/badge/🚀_Fast-⚡_Keyboard_Driven-🎨_Beautiful_UI-1a1a2e?style=for-the-badge&labelColor=0f0f23)

![Local First](https://img.shields.io/badge/🔒_100%25_Local-No_Cloud-No_Account-2d3436?style=for-the-badge)
![Auto Save](https://img.shields.io/badge/💾_Auto_Save-Every_Keystroke-00b894?style=for-the-badge)
![Open Source](https://img.shields.io/badge/💚_Open_Source-Free_Forever-6c5ce7?style=for-the-badge)

</div>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Three-panel layout** | Collapsible sidebar, rich text editor, optional details panel |
| **VS Code-style tabs** | Multiple open notes, reorder, close, restore closed tabs |
| **Rich text editing** | TipTap-powered editor with full formatting toolbar |
| **Auto-save** | Every keystroke saved to IndexedDB (localStorage fallback) |
| **Fuzzy search** | Instant search across titles, content, and tags |
| **Command palette** | `Cmd/Ctrl + P` for quick actions |
| **Templates** | Meeting notes, daily journal, to-do list, and more |
| **Note history** | Automatic snapshots with restore |
| **Trash** | Soft delete with restore and permanent delete |
| **Export / Import** | Markdown, TXT, HTML, PDF, JSON |
| **Themes** | Light, dark, and system |
| **Focus mode** | Zen writing with everything hidden except the editor |
| **Calendar view** | Browse notes by creation date |
| **Wiki links** | `[[Note Title]]` syntax |
| **Tags, favorites, pins, colors** | Full organization |
| **Keyboard shortcuts** | Full shortcut support throughout |

---

## 🛠 Tech Stack

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Components-000000?style=flat-square)
![TipTap](https://img.shields.io/badge/TipTap-Rich_Text-A8E6CF?style=flat-square)
![Dexie](https://img.shields.io/badge/Dexie-IndexedDB-4ECDC4?style=flat-square)
![Zustand](https://img.shields.io/badge/Zustand-State-FF6B6B?style=flat-square)
![Fuse.js](https://img.shields.io/badge/Fuse.js-Search-F7B731?style=flat-square)

</div>

- **Framework**: React + Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Editor**: TipTap (rich text)
- **Storage**: Dexie (IndexedDB)
- **State**: Zustand
- **Search**: Fuse.js

---

## 🌐 Deploy to GitHub Pages

This repository is configured for **Next.js static export**. GitHub Pages serves the generated `out/` directory; it does not run a Next.js server. The app stores notes in the visitor’s browser (IndexedDB with local fallback), so notes do not automatically sync between devices.

1. Push this repository to the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions** (not “Deploy from a branch”).
4. Open the **Actions** tab and wait for **Build and deploy Online Notepad to GitHub Pages** to finish successfully.
5. Visit [https://mohamed-mma.github.io/online-notepad/](https://mohamed-mma.github.io/online-notepad/).

The workflow installs dependencies, builds a static export, verifies `out/index.html`, and deploys only the `out/` directory.

### License selection

The repository contains several alternative license texts for review: MIT (`LICENSE`), Apache-2.0 (`LICENSE-APACHE`), BSD-3-Clause (`LICENSE-BSD`), ISC (`LICENSE-ISC`), MPL-2.0 (`LICENSE-MPL-2.0`), GPL-3.0 (`LICENSE-GPL-3.0`), and LGPL-3.0 (`LICENSE-LGPL-3.0`). **These are alternatives, not cumulative permissions.** Before distributing the project, choose one license as the project’s governing license and clearly identify it here. Third-party dependencies retain their own licenses.

---

## 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/mohamed-Mma/online-notepad.git
cd online-notepad

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build a static version

This project is configured for static export. Run `npm run build`; the deployable website is generated in the `out/` folder.

### Deploy to GitHub Pages

1. Create a GitHub repository named `online-notepad` (or use another repository name).
2. Push this project to its `main` branch. The included GitHub Actions workflow builds the static site and deploys it automatically.
3. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** workflow to finish.

For a project repository, the site URL will be `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. The build automatically configures Next.js `basePath` from the GitHub repository name. For a user/organization site named `YOUR-USERNAME.github.io`, it uses the domain root.

**PowerShell (one command):** after creating an empty repository on GitHub, open PowerShell in the project folder and replace `YOUR-USERNAME` with your GitHub username, then run:

```powershell
git init; git add .; git commit -m "Prepare Online Notepad for GitHub Pages"; git branch -M main; git remote add origin https://github.com/YOUR-USERNAME/online-notepad.git; git push -u origin main
```

If the folder is already a Git repository or already has an `origin` remote, do not run `git init` or `git remote add` again; use `git add .; git commit -m "Update site"; git push` instead.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + N` | New note |
| `⌘/Ctrl + S` | Force save |
| `⌘/Ctrl + F` | Search |
| `⌘/Ctrl + P` | Command palette |
| `⌘/Ctrl + B` | Bold |
| `⌘/Ctrl + I` | Italic |
| `⌘/Ctrl + K` | Insert link |
| `⌘/Ctrl + /` | Shortcuts list |
| `⌘/Ctrl + Shift + T` | Restore closed tab |
| `Alt + ←/→` | Switch tabs |

---

## 💾 Data Storage

All data is stored **locally** in your browser using IndexedDB.  

- No authentication  
- No backend  
- No cloud sync  

Your notes **never leave your device**.  

Automatic backups are created every 5 minutes in localStorage as a safety net.

---

## 📄 Licenses

The original project code authored for this repository is offered under **multiple alternative licenses**. You may choose **one** of the following licenses when using or redistributing that code; you do not combine all of them for a single use. Each license has different conditions, so read its complete text before choosing.

| License option | Full license text | General note |
|---|---|---|
| MIT | [LICENSE](LICENSE) | Short and permissive. |
| Apache 2.0 | [LICENSE-APACHE](LICENSE-APACHE) | Permissive; includes express patent terms. |
| BSD 3-Clause | [LICENSE-BSD](LICENSE-BSD) | Permissive; includes a non-endorsement condition. |
| ISC | [LICENSE-ISC](LICENSE-ISC) | Short and permissive. |
| Mozilla Public License 2.0 | [LICENSE-MPL-2.0](LICENSE-MPL-2.0) | File-level copyleft for covered modifications. |
| GNU GPL 3.0 | [LICENSE-GPL-3.0](LICENSE-GPL-3.0) | Strong copyleft when distributing covered works. |
| GNU LGPL 3.0 | [LICENSE-LGPL-3.0](LICENSE-LGPL-3.0) | Library-oriented weak copyleft; review its conditions carefully. |

**Important:** These options apply only to code for which the repository copyright holder has the right to grant them. Third-party packages, icons, fonts, and other assets remain under their own licenses; see each dependency's license and notices. This README is a practical summary, not legal advice. If you contribute code, you agree that your contribution may be distributed under the license options above unless a contribution agreement says otherwise.

## 👨‍💻 Developed by

<div align="center">

### [github.com/mohamed-Mma](https://github.com/mohamed-Mma)

[![GitHub](https://img.shields.io/badge/Follow-@mohamed--Mma-181717?style=for-the-badge&logo=github)](https://github.com/mohamed-Mma)

**Made with ❤️ by Mohamed-Mma**

</div>

---

<div align="center">

![Stars](https://img.shields.io/github/stars/mohamed-Mma/online-notepad?style=social)
![Forks](https://img.shields.io/github/forks/mohamed-Mma/online-notepad?style=social)
![Issues](https://img.shields.io/github/issues/mohamed-Mma/online-notepad)
![PRs](https://img.shields.io/github/issues-pr/mohamed-Mma/online-notepad)

<br>

**⭐ Star this repo if you find it useful!**

</div>
