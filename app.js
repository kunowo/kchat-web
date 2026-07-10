// =========================================================
// KCHAT Landing Page - Interactive Simulator Logic (app.js)
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------
    // 1. Initial Simulation & Splash Screen
    // -----------------------------------------------------
    const splashScreen = document.querySelector('.splash-screen');
    setTimeout(() => {
        splashScreen.classList.remove('active');
        // Let's hide it completely after transition
        setTimeout(() => {
            splashScreen.style.display = 'none';
        }, 500);
    }, 2500); // Splash screen lasts for 2.5 seconds

    // -----------------------------------------------------
    // 2. Tab Navigation inside Simulator
    // -----------------------------------------------------
    const navItems = document.querySelectorAll('.sim-bottom-nav .nav-item');
    const tabContents = document.querySelectorAll('.sim-tab-content');
    const controlTabButtons = document.querySelectorAll('.control-buttons button');

    function switchTab(tabId) {
        // Update Bottom Nav UI
        navItems.forEach(item => {
            if (item.getAttribute('data-tab') === tabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Update Tab Contents
        tabContents.forEach(tab => {
            if (tab.id === tabId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Update External Control Buttons Active State
        controlTabButtons.forEach(btn => {
            if (btn.getAttribute('data-target') === tabId) {
                btn.classList.add('active-tab-btn');
            } else {
                btn.classList.remove('active-tab-btn');
            }
        });
    }

    // Bind event for bottom nav items
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.getAttribute('data-tab');
            switchTab(targetTab);
            closeAllOverlays();
        });
    });

    // Bind event for external control buttons
    controlTabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-target');
            switchTab(targetTab);
            closeAllOverlays();
        });
    });

    // Bind event for gear icon in header -> goes to Settings tab
    const headerGearIcon = document.querySelector('.header-gear-icon');
    headerGearIcon.addEventListener('click', () => {
        switchTab('tab-settings');
        closeAllOverlays();
    });

    // Helper: Close all overlays in simulator
    function closeAllOverlays() {
        document.querySelectorAll('.screen-overlay').forEach(overlay => {
            overlay.classList.remove('active');
        });
    }

    // -----------------------------------------------------
    // 3. Settings Palette Customizer Simulator
    // -----------------------------------------------------
    // Application Accent Colors
    const appColorDots = document.querySelectorAll('.color-options .color-dot[data-color]');
    const root = document.documentElement;
    const currentAccentDesc = document.getElementById('current-accent-desc');

    appColorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            // Remove active class from all dots
            appColorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');

            const color = dot.getAttribute('data-color');
            const colorName = dot.classList.contains('dot-cyan') ? 'Neon Cyan Blue' :
                              dot.classList.contains('dot-green') ? 'Cyber Emerald' :
                              dot.classList.contains('dot-purple') ? 'Futuristic Purple' : 'Crimson Neon';

            // Set CSS Variable
            root.style.setProperty('--accent', color);
            // Adjust glow and trans opacity levels based on custom hex
            root.style.setProperty('--accent-glow', color + '66'); // 40% opacity
            root.style.setProperty('--accent-trans', color + '26'); // 15% opacity

            if (currentAccentDesc) currentAccentDesc.textContent = colorName;
        });
    });

    // Wallpaper Darkness Opacity Slider
    const darknessSlider = document.getElementById('wallpaper-darkness');
    const screenBody = document.querySelector('.sim-screen-body');
    const currentDarknessDesc = document.getElementById('current-darkness-desc');

    if (darknessSlider) {
        darknessSlider.addEventListener('input', (e) => {
            const opacityVal = e.target.value;
            // 90% slider value means very dark (low grid/wallpaper opacity)
            // 10% slider value means light (high grid/wallpaper opacity)
            const simulatedOpacity = (100 - opacityVal) / 100;
            
            // Apply opacity to simulated wallpaper
            root.style.setProperty('--wallpaper-opacity', simulatedOpacity);
            
            // Set style on stylesheet rule dynamically
            const styleElement = document.getElementById('dynamic-wallpaper-style') || document.createElement('style');
            styleElement.id = 'dynamic-wallpaper-style';
            styleElement.innerHTML = `.sim-screen-body::before { opacity: ${simulatedOpacity} !important; }`;
            document.head.appendChild(styleElement);

            if (currentDarknessDesc) {
                currentDarknessDesc.textContent = `Gelap (${opacityVal}% Kegelapan)`;
            }
        });
    }

    // Group Chat My Name Color
    const myNameColorDots = document.querySelectorAll('#my-name-colors .color-dot[data-name-color]');
    const currentNameColorDesc = document.getElementById('current-name-color-desc');
    let activeNameColor = '#00ffff'; // Default

    myNameColorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            myNameColorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');

            activeNameColor = dot.getAttribute('data-name-color');
            const colorName = activeNameColor === '#00ffff' ? 'Neon Cyan' :
                              activeNameColor === '#ffaa00' ? 'Gold Amber' :
                              activeNameColor === '#ff00ff' ? 'Magenta Neon' : 'Mint Green';

            if (currentNameColorDesc) currentNameColorDesc.textContent = colorName;
        });
    });

    // -----------------------------------------------------
    // 4. Chat PIN Gate & Chat Room
    // -----------------------------------------------------
    const chatAlexItem = document.getElementById('chat-alex');
    const pinGateOverlay = document.getElementById('overlay-pin-gate');
    const closePinGateBtn = document.getElementById('close-pin-gate');
    const chatRoomOverlay = document.getElementById('overlay-chat-room');
    const backFromChatBtn = document.getElementById('back-from-chat');
    
    // Quick Demo Action: Lock/Unlock
    const demoLockBtn = document.getElementById('demo-lock-btn');

    // State
    let enteredPin = '';
    const correctPin = '1234';

    function openPinGate() {
        closeAllOverlays();
        enteredPin = '';
        updatePinDots();
        pinGateOverlay.classList.add('active');
    }

    chatAlexItem.addEventListener('click', openPinGate);
    demoLockBtn.addEventListener('click', openPinGate);
    closePinGateBtn.addEventListener('click', () => {
        pinGateOverlay.classList.remove('active');
    });

    // PIN Keyboard interactions
    const pinKeys = document.querySelectorAll('.pin-key');
    const pinDots = document.querySelectorAll('.pin-dots .dot');

    function updatePinDots() {
        pinDots.forEach((dot, index) => {
            if (index < enteredPin.length) {
                dot.classList.add('filled');
            } else {
                dot.classList.remove('filled');
            }
        });
    }

    pinKeys.forEach(key => {
        key.addEventListener('click', () => {
            const keyValue = key.textContent.trim();

            if (keyValue === 'C') {
                enteredPin = '';
                updatePinDots();
            } else if (keyValue === 'AUTO') {
                // Auto bypass demo mode
                enteredPin = correctPin;
                updatePinDots();
                setTimeout(unlockSuccess, 300);
            } else if (enteredPin.length < 4 && !isNaN(parseInt(keyValue))) {
                enteredPin += keyValue;
                updatePinDots();

                if (enteredPin.length === 4) {
                    if (enteredPin === correctPin) {
                        setTimeout(unlockSuccess, 300);
                    } else {
                        // Error flash animation
                        document.querySelector('.pin-dots').style.animation = 'float 0.2s 3 ease-in-out';
                        setTimeout(() => {
                            document.querySelector('.pin-dots').style.animation = '';
                            enteredPin = '';
                            updatePinDots();
                        }, 500);
                    }
                }
            }
        });
    });

    function unlockSuccess() {
        closeAllOverlays();
        chatRoomOverlay.classList.add('active');
    }

    backFromChatBtn.addEventListener('click', () => {
        chatRoomOverlay.classList.remove('active');
        switchTab('tab-chats');
    });

    // -----------------------------------------------------
    // 5. Sending Message & Simulated Bot Chat Room (Alex)
    // -----------------------------------------------------
    const chatTextInput = document.getElementById('chat-text-input');
    const sendChatBtn = document.getElementById('send-chat-btn');
    const chatMessagesContainer = document.getElementById('chat-messages-container');

    function sendChatMessage() {
        const text = chatTextInput.value.trim();
        if (text === '') return;

        // Append user message
        appendMessage('sent', text);
        chatTextInput.value = '';

        // Auto-scroll
        scrollToBottom(chatMessagesContainer);

        // Simulated replies
        setTimeout(() => {
            let replyText = "Keren bro! Panggilan AI dan Chat Lock ini berjalan lancar di backend Firebase.";
            if (text.toLowerCase().includes('halo') || text.toLowerCase().includes('hi')) {
                replyText = "Halo juga! Ada berkas rahasia yang perlu kita diskusikan secara privat?";
            } else if (text.toLowerCase().includes('security') || text.toLowerCase().includes('aman')) {
                replyText = "Tentu saja aman, KCHAT menggunakan enkripsi end-to-end dengan autentikasi Node ID unik.";
            } else if (text.toLowerCase().includes('file') || text.toLowerCase().includes('media')) {
                replyText = "Coba klik berkas 'View-Once' di atas, foto/dokumen itu hanya bisa dibuka sekali.";
            }
            appendMessage('received', replyText);
            scrollToBottom(chatMessagesContainer);
        }, 1500);
    }

    function appendMessage(sender, text, name = '') {
        const msgBubble = document.createElement('div');
        msgBubble.classList.add('msg-bubble', sender);

        let innerHTML = '';
        if (name) {
            innerHTML += `<span class="sender-name" style="color: ${activeNameColor};">${name}</span>`;
        }
        
        // Time stamp
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        innerHTML += `<div class="msg-text">${text}</div>
                      <span class="msg-time">${timeStr}</span>`;

        msgBubble.innerHTML = innerHTML;
        chatMessagesContainer.appendChild(msgBubble);
    }

    function scrollToBottom(container) {
        container.scrollTop = container.scrollHeight;
    }

    sendChatBtn.addEventListener('click', sendChatMessage);
    chatTextInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });

    // -----------------------------------------------------
    // 6. View-Once Media Demo Trigger
    // -----------------------------------------------------
    const viewOnceClickArea = document.getElementById('view-once-click-area');
    const voViewer = document.getElementById('vo-viewer');
    const voCloseBtn = document.getElementById('vo-close');

    viewOnceClickArea.addEventListener('click', () => {
        if (viewOnceClickArea.classList.contains('opened')) return;

        voViewer.classList.add('active');
    });

    voCloseBtn.addEventListener('click', () => {
        voViewer.classList.remove('active');
        // Mark as opened
        viewOnceClickArea.classList.add('opened');
        viewOnceClickArea.querySelector('.view-once-icon').className = 'fa-solid fa-eye view-once-icon';
        viewOnceClickArea.querySelector('.view-once-text').textContent = 'Kamera (Sekali Lihat) - Terbuka';
    });

    // -----------------------------------------------------
    // 7. AI Call Simulator (Voice Changer & Google TTS)
    // -----------------------------------------------------
    const startCallBtn = document.getElementById('start-call-btn');
    const callScreenOverlay = document.getElementById('overlay-call-screen');
    const declineCallBtn = document.getElementById('decline-call-btn');
    const callStatusText = document.getElementById('call-status-text');
    const audioWave = document.getElementById('audio-wave');

    // Controls
    const voiceChangerToggle = document.getElementById('voice-changer-toggle');
    const googleTtsToggle = document.getElementById('google-tts-toggle');
    const ttsPanel = document.getElementById('tts-panel');
    const ttsTextInput = document.getElementById('tts-text-input');
    const ttsSendBtn = document.getElementById('tts-send-btn');
    const ttsLang = document.getElementById('tts-lang');

    // Quick demo button
    const demoVoiceBtn = document.getElementById('demo-voice-btn');

    let callTimer;

    function startCallSimulation() {
        closeAllOverlays();
        callScreenOverlay.classList.add('active');
        callStatusText.textContent = 'Menghubungkan via Anonymous AI...';
        audioWave.classList.add('hidden');

        // Reset toggles
        voiceChangerToggle.classList.remove('active');
        document.getElementById('vc-status').textContent = 'NONAKTIF';
        googleTtsToggle.classList.remove('active');
        document.getElementById('tts-status').textContent = 'NONAKTIF';
        ttsPanel.classList.add('hidden');

        // Connect call after 2 seconds
        callTimer = setTimeout(() => {
            callStatusText.textContent = 'Tersambung (Privat & Terenkripsi)';
            audioWave.classList.remove('hidden');
        }, 2000);
    }

    startCallBtn.addEventListener('click', startCallSimulation);
    demoVoiceBtn.addEventListener('click', startCallSimulation);

    declineCallBtn.addEventListener('click', () => {
        clearTimeout(callTimer);
        callScreenOverlay.classList.remove('active');
        // Return to chat
        chatRoomOverlay.classList.add('active');
    });

    // Toggle Voice Changer
    voiceChangerToggle.addEventListener('click', () => {
        voiceChangerToggle.classList.toggle('active');
        const isActive = voiceChangerToggle.classList.contains('active');
        document.getElementById('vc-status').textContent = isActive ? 'AKTIF (ROBOTIC PITCH)' : 'NONAKTIF';
        
        // Dynamic speed of waves depending on active DSP
        if (isActive) {
            audioWave.querySelectorAll('.bar').forEach(bar => {
                bar.style.animationDuration = '0.6s'; // Fast robot frequency simulation
            });
        } else {
            audioWave.querySelectorAll('.bar').forEach(bar => {
                bar.style.animationDuration = '1.2s';
            });
        }
    });

    // Toggle TTS
    googleTtsToggle.addEventListener('click', () => {
        googleTtsToggle.classList.toggle('active');
        const isActive = googleTtsToggle.classList.contains('active');
        document.getElementById('tts-status').textContent = isActive ? 'AKTIF' : 'NONAKTIF';
        
        if (isActive) {
            ttsPanel.classList.remove('hidden');
        } else {
            ttsPanel.classList.add('hidden');
        }
    });

    // Send TTS speech
    ttsSendBtn.addEventListener('click', () => {
        const text = ttsTextInput.value.trim();
        if (text === '') return;

        ttsTextInput.value = '';
        
        // Hide panel & notify sending
        ttsPanel.classList.add('hidden');
        callStatusText.textContent = `Google TTS AI membacakan teks...`;

        setTimeout(() => {
            callStatusText.textContent = 'Tersambung (Privat & Terenkripsi)';
            
            // Append message to chat screen showing what Google TTS said
            const langName = ttsLang.options[ttsLang.selectedIndex].text;
            appendMessage('sent', `[Google TTS - ${langName}] "${text}"`);
        }, 2000);
    });

    // -----------------------------------------------------
    // 8. Join Group via Code
    // -----------------------------------------------------
    const demoJoinGroupBtn = document.getElementById('demo-join-group');
    const joinGroupTrigger = document.getElementById('join-group-trigger');
    const groupCodeGateOverlay = document.getElementById('overlay-group-code-gate');
    const closeGroupCodeGateBtn = document.getElementById('close-group-code-gate');
    const submitGroupCodeBtn = document.getElementById('submit-group-code');
    const groupCodeInput = document.getElementById('group-code-input');
    const groupCodeError = document.getElementById('group-code-error');
    const groupChatRoomOverlay = document.getElementById('overlay-group-chat-room');
    const backFromGroupChatBtn = document.getElementById('back-from-group-chat');

    function openGroupCodeGate() {
        closeAllOverlays();
        groupCodeInput.value = '';
        groupCodeError.classList.add('hidden');
        groupCodeGateOverlay.classList.add('active');
    }

    demoJoinGroupBtn.addEventListener('click', openGroupCodeGate);
    joinGroupTrigger.addEventListener('click', openGroupCodeGate);
    closeGroupCodeGateBtn.addEventListener('click', () => {
        groupCodeGateOverlay.classList.remove('active');
    });

    submitGroupCodeBtn.addEventListener('click', () => {
        const code = groupCodeInput.value.trim().toUpperCase();
        
        if (code === 'KC8X2B') {
            closeAllOverlays();
            groupChatRoomOverlay.classList.add('active');
        } else {
            groupCodeError.classList.remove('hidden');
        }
    });

    // Allow Enter key in group code input
    groupCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitGroupCodeBtn.click();
        }
    });

    backFromGroupChatBtn.addEventListener('click', () => {
        groupChatRoomOverlay.classList.remove('active');
        switchTab('tab-groups');
    });

    // -----------------------------------------------------
    // 9. Group Chat Sending Messages
    // -----------------------------------------------------
    const groupChatTextInput = document.getElementById('group-chat-text-input');
    const sendGroupChatBtn = document.getElementById('send-group-chat-btn');
    const groupMessagesContainer = document.getElementById('group-messages-container');

    function sendGroupChatMessage() {
        const text = groupChatTextInput.value.trim();
        if (text === '') return;

        // Append my message using current accent color settings
        appendMessage('sent', text, 'Saya');
        groupChatTextInput.value = '';
        scrollToBottom(groupMessagesContainer);

        // Auto-reply
        setTimeout(() => {
            appendMessage('received', 'Selamat datang di grup chat developer!', 'Admin');
            scrollToBottom(groupMessagesContainer);
        }, 1200);
    }

    sendGroupChatBtn.addEventListener('click', sendGroupChatMessage);
    groupChatTextInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendGroupChatMessage();
    });
});
