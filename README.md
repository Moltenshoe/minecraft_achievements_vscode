# Minecraft Achievements for VS Code

This project gamifies your VS Code workflow with achievements and subtitles inspired by Minecraft. It's a hybrid system that uses a real VS Code extension for reliability and a custom script for the UI.

This repository contains both parts of the system:
1.  **The "Brain" (Extension):** The `extension.js` file, which contains the official extension.
2.  **The "UI" (Script):** The `tweak.js` file, which contains the custom CSS and JavaScript for the pop-ups.

---

## How It Works

This is a hybrid system that gets the best of both worlds:

1.  **The "Brain" (`extension.js`)**: A real VS Code extension that uses the official API to reliably detect events like `onDidSaveTextDocument`, `onDidCreateFiles`, `onDidStartDebugSession`, etc. This means **no false triggers** when idle.
2.  **The "UI" (`tweak.js`)**: A separate JavaScript file that contains all the CSS and rendering logic for the custom Minecraft-style pop-ups. This file is injected into VS Code by the **"Custom CSS and JS Loader"** extension (a required dependency).
3.  **The "Bridge" (Status Bar)**: The "Brain" and "UI" cannot talk to each other directly. We use the **Status Bar** as an invisible "bridge."
    * When the "Brain" detects an achievement, it creates a temporary, hidden Status Bar item with the text `🏆 Achievement Title: Description`.
    * The "UI" script uses a `MutationObserver` to watch the Status Bar. When it sees our `🏆` item (or `💬` for subtitles), it reads the text, triggers the custom pop-up, and keeps the Status Bar item hidden.

---

## Installation Guide (For Users)

You **must** follow these 5 steps to get the custom UI working.

### 1. Install the "UI Loader" Extension
Go to the VS Code Extensions sidebar and install the **"Custom CSS and JS Loader"** extension.

### 2. Install This Extension
* Go to the [Releases page](https://github.com/your-username/your-repo-name/releases) of this repository. *(<-- Change this link)*
* Download the latest `.vsix` file.
* Go to the Extensions sidebar in VS Code, click the `...` at the top, and select **"Install from VSIX..."**.
* Find and select the `.vsix` file you just downloaded.

### 3. Get the "UI" File
* Download the `tweak.js` file from this repository.
* Place this `tweak.js` file in a permanent folder. The best place is right inside your project folder: `C:\Users\HP\Desktop\Projects\minecraft-achievements\tweak.js`

### 4. Update Your `settings.json`
You must tell the "Custom CSS and JS Loader" where to find your `tweak.js` file.
1.  Open the Command Palette (`Ctrl+Shift+P`).
2.  Type `Preferences: Open User Settings (JSON)` and select it.
3.  Add the following lines to your `settings.json` file, using the correct `file:///` path from Step 3.

    ```json
    "vscode_custom_css.imports": [
        "file:///path-to-tweak.js"
    ]
    ```
    *(Remember to use forward slashes `/` for the path.)*

### 5. Reload VS Code
1.  Run `Developer: Reload Window` from the Command Palette.
2.  This is required. You will likely see an `[Unsupported]` message on VS Code, which is normal for the "Custom CSS and JS Loader".

---

## Features

A full list of all achievements and subtitles detected by this extension.

### Achievements (Top-Right Pop-up)
* **Time to Mine!**: Open VS Code for the first time.
* **A New Beginning**: Create a new file.
* **Building Blocks**: Create a new folder.
* **Into the Void**: Delete a file or folder.
* **Well Done!**: Save a file 5 times within one minute.
* **Polyglot**: Save files in 3 different languages.
* **Getting Wood**: Type over 100 characters in a file.
* **Novelist**: Type over 1,000 characters in a file.
* **Hot Swap**: Switch between 5 different tabs.
* **Serious Dedication**: Keep the IDE open for one hour.
* **Bug Squasher!**: Start the debugger.
* **Setting a Trap**: Add a breakpoint.
* **The Command Line**: Open a new terminal.
* **Tinkerer**: Change a VS Code setting.
* **Night Owl**: Save a file after midnight.
* **Early Bird**: Save a file before 7 AM.
* **Multitasker**: Open a second editor in a split view.
* **Quick Fix**: Use a "Quick Fix" (the lightbulb icon).
* **Code Whisperer**: Accept an autocompletion suggestion.
* **Web Weaver**: Have an HTML, CSS, and JS file open at the same time.
* **The Architect**: Your workspace has 10 folders.
* **The Librarian**: Your workspace has 25 files.

### Subtitles (Bottom-Right Stack)
* **Typing...**: Appears when you type or backspace.
* **File saved.**: Appears on any save.
* **Copying...**
* **Pasting...**
* **Switched tab.**
* **File closed.**
* **Debugger started.** / **Debugger stopped.**
* **Terminal opened.**
* **Breakpoint added.**
* **Settings changed.**

---

## Development Setup

Want to contribute or run the project from source?

1.  Clone this repository.
2.  Run `npm install` inside this folder to install extension dependencies.
3.  Set up your UI file:
    * Get your Base64 icon string and paste it into `tweak.js` (at the `PASTE_YOUR_BASE64...` placeholder).
    * Open your main VS Code's `settings.json` and point the `vscode_custom_css.imports` to the `tweak.js` file in *this* project directory (e.g., `file:///C:/Users/YourName/path/to/this/repo/tweak.js`).
    * Run `Developer: Reload Window` in your main VS Code to load the `tweak.js` script.
4.  Launch the Extension:
    * Press `F5` in your main window.
    * This will start the "Extension Development Host" (a new VS Code window).
    * Your extension ("Brain") and your UI script ("UI") will both be running in the new window.