// The module 'vscode' contains the VS Code extensibility API
const vscode = require('vscode');

// --- Global State Trackers ---
let saveStreakCount = 0;
let lastSaveTime = 0;
let startTime = Date.now();
let tabSwitchCount = 0;
const achievementsCompleted = new Set(); // Tracks one-time achievements

/**
 * This is the "bridge" function for achievements.
 * @param {string} title The title of the achievement
 * @param {string} desc The description
 */
function showAchievement(title, desc) {
	let achievementItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 9999);
	achievementItem.text = `🏆 ${title}: ${desc}`;
	achievementItem.accessibilityInformation = { label: `🏆 ${title}: ${desc}` };
	achievementItem.show();
	setTimeout(() => achievementItem.dispose(), 5500);
}

/**
 * This is the "bridge" function for subtitles.
 * @param {string} text The status text to show
 */
function showSubtitle(text) {
	let subtitleItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 9998);
	subtitleItem.text = `💬 ${text}`;
	subtitleItem.accessibilityInformation = { label: `💬 ${text}` };
	subtitleItem.show();
	setTimeout(() => subtitleItem.dispose(), 3000);
}

/**
 * Helper function to show an achievement only once.
 * @param {string} id A unique ID for the achievement
 * @param {string} title The title
 * @param {string} desc The description
 */
function showAchievementOnce(id, title, desc) {
	if (!achievementsCompleted.has(id)) {
		showAchievement(title, desc);
		achievementsCompleted.add(id);
	}
}


/**
 * This 'activate' function is called when your extension is first loaded
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {

	console.log('Congratulations, "Minecraft Achievements" is now active!');

	// --- 1. On VS Code Startup ---
	setTimeout(() => {
		showAchievementOnce("timeToMine", "Time to Mine!", "Welcome to the VS Code world.");
	}, 2000);

	// --- 2. On Save (Save Streak, Polyglot, Night Owl, Early Bird) ---
	const savedLanguages = new Set();
	context.subscriptions.push(vscode.workspace.onDidSaveTextDocument(document => {
		showSubtitle("File saved."); // SUBTITLE

		// --- Save Streak Logic ---
		const now = Date.now();
		if (now - lastSaveTime > 60000) { saveStreakCount = 1; } else { saveStreakCount++; }
		lastSaveTime = now;
		if (saveStreakCount >= 5) {
			showAchievement("Well Done!", "Saved 5 times within 1 minute.");
			saveStreakCount = 0;
		}

		// --- Polyglot Logic ---
		const langId = document.languageId;
		if (langId && !savedLanguages.has(langId)) {
			savedLanguages.add(langId);
			if (savedLanguages.size >= 3) {
				showAchievementOnce("polyglot", "Polyglot", "Saved files in 3 different languages.");
			}
		}

		// --- NEW: Night Owl / Early Bird Logic ---
		const currentHour = new Date().getHours();
		if (currentHour >= 0 && currentHour < 4) { // Midnight to 4 AM
			showAchievementOnce("nightOwl", "Night Owl", "Saved a file after midnight.");
		}
		if (currentHour >= 4 && currentHour < 7) { // 4 AM to 7 AM
			showAchievementOnce("earlyBird", "Early Bird", "Saved a file before 7 AM.");
		}
	}));

	// --- 3. On File/Folder Create ---
	context.subscriptions.push(vscode.workspace.onDidCreateFiles(event => {
		event.files.forEach(file => {
			const filename = file.path.split('/').pop();
			if (filename.includes('.')) {
				showAchievement("A New Beginning", `Created file: ${filename}`);
			} else {
				showAchievement("Building Blocks", `Created folder: ${filename}`);
			}
		});
	}));

	// --- 4. On File/Folder Delete ---
	context.subscriptions.push(vscode.workspace.onDidDeleteFiles(event => {
		event.files.forEach(file => {
			const filename = file.path.split('/').pop();
			showAchievement("Into the Void", `Deleted: ${filename}`);
		});
	}));

	// --- 5. NEW: On File Close ---
	context.subscriptions.push(vscode.workspace.onDidCloseTextDocument(() => {
		showSubtitle("File closed.");
	}));

	// --- 6. On Debug Session Start ---
	context.subscriptions.push(vscode.debug.onDidStartDebugSession(() => {
		showSubtitle("Debugger started.");
		showAchievementOnce("bugSquasher", "Bug Squasher!", "Started the debugger.");
	}));

	// --- 7. NEW: On Debug Session Stop ---
	context.subscriptions.push(vscode.debug.onDidTerminateDebugSession(() => {
		showSubtitle("Debugger stopped.");
	}));

	// --- 8. On Breakpoint Add ---
	context.subscriptions.push(vscode.debug.onDidChangeBreakpoints((e) => {
		if (e.added.length > 0) {
			showSubtitle("Breakpoint added.");
			showAchievementOnce("settingTrap", "Setting a Trap", "You set a breakpoint.");
		}
	}));

	// --- 9. On Terminal Open ---
	context.subscriptions.push(vscode.window.onDidOpenTerminal(() => {
		showSubtitle("Terminal opened.");
		showAchievementOnce("commandLine", "The Command Line", "Opened a new terminal.");
	}));

	// --- 10. On Config Change ---
	context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((e) => {
		showSubtitle("Settings changed.");
		showAchievementOnce("tinkerer", "Tinkerer", "Changed a VS Code setting.");
	}));

	// --- 11. NEW: On Tab Switch / File Open ---
	context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor((editor) => {
		if (editor) {
			showSubtitle("Switched tab.");
		}
	}));

	// --- 12. NEW: On Split View (Multitasker) ---
	context.subscriptions.push(vscode.window.onDidChangeVisibleTextEditors((editors) => {
		if (editors.length > 1) {
			showAchievementOnce("multitasker", "Multitasker", "Opened a split view editor.");
		}
	}));

	// --- 13. On "Typing" (now includes backspacing) ---
	context.subscriptions.push(vscode.workspace.onDidChangeTextDocument((event) => {
		if (event.contentChanges.length === 0) return; // Ignore formatting
		showSubtitle("Typing..."); // Any text change
	}));

	// --- 14. NEW: Command-Based Triggers (Copy, Paste, Quick Fix) ---
	context.subscriptions.push(vscode.commands.registerCommand('editor.action.clipboardCopyAction', () => {
		showSubtitle("Copying...");
		// Manually execute the original command
		vscode.commands.executeCommand('default:editor.action.clipboardCopyAction');
	}));
	context.subscriptions.push(vscode.commands.registerCommand('editor.action.clipboardPasteAction', () => {
		showSubtitle("Pasting...");
		vscode.commands.executeCommand('default:editor.action.clipboardPasteAction');
	}));
	context.subscriptions.push(vscode.commands.registerCommand('editor.action.quickFix', () => {
		showSubtitle("Quick Fix opened.");
		showAchievementOnce("quickFix", "Quick Fix", "Used a Quick Fix (lightbulb).");
		vscode.commands.executeCommand('default:editor.action.quickFix');
	}));
	context.subscriptions.push(vscode.commands.registerCommand('acceptSelectedSuggestion', () => {
		showAchievementOnce("codeWhisperer", "Code Whisperer", "Accepted an autocompletion.");
		vscode.commands.executeCommand('default:acceptSelectedSuggestion');
	}));


	// --- 15. Polling for Time, Typing, and Tabs (Reliable) ---
	const reliableInterval = setInterval(async () => { // Made this async

		// --- Usage Time (1 hour) ---
		const elapsedTime = Date.now() - startTime;
		const oneHour = 3600000;
		if (elapsedTime >= oneHour) {
			showAchievement("Serious Dedication", "Spent one hour in the IDE!");
			startTime = Date.now(); // Reset timer
		}

		const activeEditor = vscode.window.activeTextEditor;
		if (activeEditor) {
			// --- Code Length (100 & 1000 characters) ---
			const text = activeEditor.document.getText();
			if (text.length >= 100) {
				showAchievementOnce("gettingWood", "Getting Wood", "Wrote over 100 characters.");
			}
			if (text.length >= 1000) {
				showAchievementOnce("novelist", "Novelist", "Wrote over 1,000 characters.");
			}
		}

		// --- Tab Switch Counter ---
		if (activeEditor && activeEditor.document.uri.toString() !== (context.globalState.get('lastActiveTab') || '')) {
			tabSwitchCount++;
			context.globalState.update('lastActiveTab', activeEditor.document.uri.toString());

			if (tabSwitchCount >= 5) {
				showAchievementOnce("hotSwap", "Hot Swap", "Switched tabs 5 times.");
			}
		}

		// --- NEW: Web Weaver Check ---
		const openTabs = vscode.window.visibleTextEditors;
		const languages = new Set(openTabs.map(editor => editor.document.languageId));
		if (languages.has('html') && languages.has('css') && languages.has('javascript')) {
			showAchievementOnce("webWeaver", "Web Weaver", "Opened HTML, CSS, and JS at once.");
		}

	}, 5000); // Polls every 5 seconds

	// --- 16. NEW: Slower Polling for File Counts ---
	const fileCountInterval = setInterval(async () => {
		// --- The Librarian (25 files) ---
		const files = await vscode.workspace.findFiles('**/*.*');
		if (files.length >= 25) {
			showAchievementOnce("librarian", "The Librarian", `Project contains ${files.length} files.`);
		}

		// --- The Architect (10 folders) ---
		const folders = await vscode.workspace.findFiles('**/'); // This finds folders
		if (folders.length >= 10) {
			showAchievementOnce("architect", "The Architect", `Project contains ${folders.length} folders.`);
		}
	}, 30000); // Polls every 30 seconds (less intensive)

	// Add intervals to the context subscriptions so they're disposed of properly
	context.subscriptions.push({ dispose: () => clearInterval(reliableInterval) });
	context.subscriptions.push({ dispose: () => clearInterval(fileCountInterval) });
}

// This 'deactivate' function is called when your extension is unloaded
function deactivate() { }

module.exports = {
	activate,
	deactivate
}