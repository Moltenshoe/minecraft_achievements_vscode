// This is your tweak.js (The "UI")
// Simplified to only show "Typing..."

(function () {

    // --- 1. First, create the <style> tag for BOTH UIs ---
    const styles = `
        /* --- Achievement (Top-Right) CSS --- */
        #achievement-container {
            position: fixed;
            top: 40px;
            right: 40px;
            width: 300px;
            z-index: 9999999;
            display: flex;
            flex-direction: column-reverse;
            align-items: flex-end;
        }
        .minecraft-achievement {
            /* ... (all your existing achievement styles) ... */
            background-color: #2A2A2A;
            border: 2px solid #000000;
            box-shadow: inset 0 0 0 2px #4F4F4F;
            border-radius: 5px;
            padding: 10px 12px;
            display: flex;
            align-items: center;
            font-family: 'Monocraft', monospace;
            font-size: 12px;
            animation: achievementFade 5s ease forwards;
            width: 100%;
            box-sizing: border-box;
            margin-top: 10px;
        }
        .achievement-icon {
            width: 32px;
            height: 32px;
            margin-right: 10px;
            image-rendering: pixelated;
            flex-shrink: 0;
        }
        .achievement-text {
            flex-grow: 1;
            line-height: 1.15; 
            color: #FFFFFF;
        }
        .achievement-text strong {
            color: #FFFF00;
            font-size: 13px;
            display: block;
            margin-bottom: 1px;
        }
        @keyframes achievementFade {
            0%   { opacity: 0; transform: translateX(50px); }
            10%  { opacity: 1; transform: translateX(0); }
            80%  { opacity: 1; }
            100% { opacity: 0; transform: translateX(50px); }
        }

        /* --- Subtitle (Bottom-Right) CSS --- */
        #subtitle-container {
            position: fixed;
            bottom: 40px;
            right: 40px;
            width: 250px; 
            z-index: 9999998;
            display: flex;
            flex-direction: column; 
            align-items: flex-end;
            text-align: right;
            pointer-events: none; 
        }

        /* Base style for ALL subtitles */
        .subtitle-item {
            font-family: 'Monocraft', monospace;
            font-size: 12px;
            color: #E0E0E0;
            text-shadow: 1px 1px 2px #000000;
            background-color: rgba(0, 0, 0, 0.4);
            padding: 2px 6px;
            width: fit-content;
        }

        /* Animation for "fire-and-forget" subtitles (e.g., "File saved.") */
        .subtitle-item.fade-out {
            animation: subtitleFade 3s ease forwards;
        }
        @keyframes subtitleFade {
            0%   { opacity: 1; transform: translateY(0); }
            60%  { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(10px); }
        }

        /* Transition for the "stateful" subtitle ("Typing...") */
        #typing-subtitle {
            display: none;
            opacity: 0;
            transition: opacity 0.3s ease-out;
        }

        /* --- This hides BOTH status bar "bridge" items --- */
        .statusbar-item[aria-label^="🏆"],
        .statusbar-item[aria-label^="💬"] {
            display: none !important;
        }
    `;

    // Inject the styles into the document's <head>
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);

    // --- 2. Create the containers ---
    const achievementContainer = document.createElement("div");
    achievementContainer.id = "achievement-container";
    document.body.appendChild(achievementContainer);

    const subtitleContainer = document.createElement("div");
    subtitleContainer.id = "subtitle-container";
    document.body.appendChild(subtitleContainer);

    // --- 3. Create persistent, hidden div for typing status ---
    const typingDiv = document.createElement("div");
    typingDiv.className = "subtitle-item";
    typingDiv.id = "typing-subtitle";
    typingDiv.innerText = "< Typing...";
    subtitleContainer.appendChild(typingDiv);

    // --- 4. UI Creation Functions ---

    // This is your existing achievement function (unchanged)
    function showCustomAchievement(title, desc) {
        // ⚠️ PASTE YOUR BASE64 DATA URI STRING HERE
        const base64Icon = 'data:image/png;base64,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';

        const div = document.createElement("div");
        div.className = "minecraft-achievement";

        const icon = document.createElement("img");
        icon.className = "achievement-icon";
        icon.src = base64Icon;
        const textDiv = document.createElement("div");
        textDiv.className = "achievement-text";
        textDiv.innerHTML = '<strong>' + title + '</strong>' + desc;
        div.appendChild(icon);
        div.appendChild(textDiv);

        achievementContainer.appendChild(div);
        setTimeout(() => div.remove(), 5000);
    }

    // --- REFINED: STATEFUL Subtitle Function (v5) ---
    let typingTimer = null; // Holds the fade-out timer for "Typing..."

    function showCustomSubtitle(text) {
        const trimmedText = text.trim();

        // Check if this is the "Typing..." status
        if (trimmedText === "Typing...") {

            // Clear any existing fade-out timer
            if (typingTimer) {
                clearTimeout(typingTimer);
            }

            // Make the typing div visible
            typingDiv.style.display = 'block';
            requestAnimationFrame(() => { typingDiv.style.opacity = 1; });

            // Set a new timer to fade and remove this subtitle
            typingTimer = setTimeout(() => {
                typingDiv.style.opacity = 0; // Start fade
                setTimeout(() => {
                    typingDiv.style.display = 'none';
                }, 300); // 0.3s, matches CSS transition
            }, 1500); // Stays on screen for 1.5s after the *last* keystroke

        } else {
            // --- This is a "Fire and Forget" subtitle (e.g., "File saved.") ---
            const div = document.createElement("div");
            div.className = "subtitle-item fade-out"; // Use animation class
            div.innerText = '< ' + trimmedText; // Add the <

            // Add to the top of the list
            subtitleContainer.insertBefore(div, subtitleContainer.firstChild);

            // Remove after 3s (matches animation)
            setTimeout(() => div.remove(), 3000);
        }
    }


    // --- 5. This observer watches for changes in the Status Bar ---
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1 && node.classList.contains('statusbar-item')) {
                    const text = node.getAttribute('aria-label');
                    if (!text) return;

                    // A. Check for Achievement
                    if (text.startsWith('🏆 ')) {
                        const fullText = text.substring(2);
                        const [title, ...descParts] = fullText.split(': ');
                        const desc = descParts.join(': ');
                        showCustomAchievement(title.trim(), desc.trim());

                        // B. Check for Subtitle
                    } else if (text.startsWith('💬 ')) {
                        const fullText = text.substring(2).trim();
                        showCustomSubtitle(fullText);
                    }
                }
            });
        });
    });

    // --- 6. Start observing the status bar ---
    const interval = setInterval(() => {
        const statusBar = document.getElementById('workbench.parts.statusbar');
        if (statusBar) {
            clearInterval(interval);
            observer.observe(statusBar, { childList: true, subtree: true });
        }
    }, 500);

})();