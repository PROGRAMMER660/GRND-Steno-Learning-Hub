// Navigation System
function navigateTo(sectionId) {
    document.querySelectorAll('.section-view').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(`section-${sectionId}`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('header nav button').forEach(btn => btn.classList.remove('active'));
    const navBtn = document.getElementById(`nav-${sectionId}`);
    if (navBtn) navBtn.classList.add('active');

    if (sectionId === 'practice') {
        requestAnimationFrame(resizeCanvas);
    } else if (sectionId === 'updates') {
        renderUpdatesFeed();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}

// Practice Zone Tabs & Canvas Drawing Pad
let canvas, ctx, isDrawing = false, penColor = '#0284c7';

function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const newWidth = Math.floor(rect.width);
    const newHeight = Math.floor(rect.height) || 350;

    if (newWidth <= 0 || newHeight <= 0) return;
    if (canvas.width === newWidth && canvas.height === newHeight) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (canvas.width > 0 && canvas.height > 0) {
        tempCtx.drawImage(canvas, 0, 0);
    }

    canvas.width = newWidth;
    canvas.height = newHeight;
    ctx.drawImage(tempCanvas, 0, 0);
}

function initCanvas() {
    canvas = document.getElementById('steno-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDraw);
    canvas.addEventListener('mouseleave', stopDraw);

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY,
            bubbles: true
        });
        canvas.dispatchEvent(mouseEvent);
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY,
            bubbles: true
        });
        canvas.dispatchEvent(mouseEvent);
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        const mouseEvent = new MouseEvent('mouseup', { bubbles: true });
        canvas.dispatchEvent(mouseEvent);
    }, { passive: false });

    updateCanvasTarget();
}

function startDraw(e) {
    if (!ctx) return;
    isDrawing = true;
    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function draw(e) {
    if (!isDrawing || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = document.getElementById('pen-size')?.value || 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
}

function stopDraw() {
    isDrawing = false;
}

function clearCanvas() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function setPenColor(color) {
    penColor = color;
}

function downloadCanvas() {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'steno-practice.png';
    link.href = canvas.toDataURL();
    link.click();
}

function updateCanvasTarget() {
    const selectEl = document.getElementById('canvas-target-select');
    const guideSvg = document.getElementById('canvas-guide-svg');
    const guideDesc = document.getElementById('canvas-guide-desc');
    if (!selectEl || !guideSvg || !guideDesc) return;

    const target = selectEl.value;
    if (target === 'K') {
        guideSvg.innerHTML = `<svg class="w-32 h-16" viewBox="0 0 120 60"><path d="M20,35 Q60,20 100,35" stroke="#0284c7" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
        guideDesc.innerText = "Write a shallow, smooth forward curve resting on the line.";
    } else if (target === 'S') {
        guideSvg.innerHTML = `<svg class="w-32 h-16" viewBox="0 0 120 60"><path d="M50,20 Q60,35 55,45" stroke="#059669" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
        guideDesc.innerText = "Tiny downward curve resembling a comma.";
    } else if (target === 'F') {
        guideSvg.innerHTML = `<svg class="w-32 h-16" viewBox="0 0 120 60"><path d="M50,15 Q65,35 55,50" stroke="#059669" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
        guideDesc.innerText = "Medium downward curve (half space height).";
    } else if (target === 'V') {
        guideSvg.innerHTML = `<svg class="w-32 h-16" viewBox="0 0 120 60"><path d="M50,10 Q75,35 50,55" stroke="#dc2626" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
        guideDesc.innerText = "Large downward curve (full space height).";
    } else {
        guideSvg.innerHTML = `<svg class="w-32 h-16" viewBox="0 0 120 60"><circle cx="60" cy="30" r="14" stroke="#dc2626" stroke-width="3" fill="none"/></svg>`;
        guideDesc.innerText = "Write a balanced circle stroke.";
    }
}

function switchPracticeTab(tab) {
    ['writing', 'speed', 'dictation'].forEach(t => {
        const el = document.getElementById(`pzone-${t}`);
        const btn = document.getElementById(`ptab-${t}`);
        if (el) el.classList.add('hidden');
        if (btn) btn.className = "pb-3 text-sm font-semibold text-slate-500 hover:text-brand-600 border-b-2 border-transparent whitespace-nowrap";
    });
    const targetEl = document.getElementById(`pzone-${tab}`);
    const targetBtn = document.getElementById(`ptab-${tab}`);
    if (targetEl) targetEl.classList.remove('hidden');
    if (targetBtn) targetBtn.className = "pb-3 text-sm font-semibold text-brand-600 border-b-2 border-brand-600 whitespace-nowrap";

    if (tab === 'writing') {
        requestAnimationFrame(resizeCanvas);
    }
}

// Passage Typing Test Logic
const passageQuotesPool = [
    "Business letters should be written clearly and concisely with proper steno form adherence.",
    "Executive assistants must transcribe dictation with precision and confidentiality in modern corporate settings.",
    "Mastering Gregg shorthand requires consistent daily practice with light fluid stroke movements.",
    "Phrasography enables high speed shorthand transcription by eliminating pen lifts between common words.",
    "Accuracy in shorthand transcription builds executive trust and prepares students for administrative success."
];

let currentQuoteIndex = 0;
let startTime = null;
let testActive = false;

function loadQuote(index) {
    const promptEl = document.getElementById('speed-prompt-text');
    if (!promptEl) return;
    currentQuoteIndex = index % passageQuotesPool.length;
    promptEl.innerText = passageQuotesPool[currentQuoteIndex];
    resetSpeedTrainer();
}

function loadNewQuote() {
    let nextIndex;
    do {
        nextIndex = Math.floor(Math.random() * passageQuotesPool.length);
    } while (nextIndex === currentQuoteIndex && passageQuotesPool.length > 1);
    loadQuote(nextIndex);
}

function handleTypingInput() {
    const promptEl = document.getElementById('speed-prompt-text');
    const inputEl = document.getElementById('speed-input');
    if (!promptEl || !inputEl) return;

    const promptText = promptEl.innerText;
    const typedText = inputEl.value;

    if (!testActive && typedText.length > 0) {
        testActive = true;
        startTime = new Date();
    }

    if (!testActive) return;

    let mistakes = 0;
    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] !== promptText[i]) {
            mistakes++;
        }
    }

    const accuracy = typedText.length > 0 ? Math.max(0, Math.round(((typedText.length - mistakes) / typedText.length) * 100)) : 100;
    const timeElapsedSeconds = (new Date() - startTime) / 1000;
    const wordsTyped = typedText.trim().split(/\s+/).filter(Boolean).length;
    const currentWPM = timeElapsedSeconds > 0 ? Math.round((wordsTyped / timeElapsedSeconds) * 60) : 0;

    const wpmEl = document.getElementById('speed-wpm');
    const accEl = document.getElementById('speed-accuracy');
    const misEl = document.getElementById('speed-mistakes');
    if (wpmEl) wpmEl.innerText = `${currentWPM} WPM`;
    if (accEl) accEl.innerText = `${accuracy}%`;
    if (misEl) misEl.innerText = mistakes;

    if (typedText.length >= promptText.length) {
        finishTypingTest(currentWPM, accuracy, mistakes, timeElapsedSeconds);
    }
}

function finishTypingTest(wpm, accuracy, mistakes, timeSeconds) {
    testActive = false;
    const inputEl = document.getElementById('speed-input');
    const msgEl = document.getElementById('speed-status-msg');
    if (inputEl) inputEl.disabled = true;
    if (msgEl) msgEl.innerText = "Passage complete! Check your results below.";

    const resWpm = document.getElementById('res-wpm');
    const resAcc = document.getElementById('res-accuracy');
    const resMis = document.getElementById('res-mistakes');
    const resTime = document.getElementById('res-time');
    const modal = document.getElementById('typing-results-modal');

    if (resWpm) resWpm.innerText = `${wpm} WPM`;
    if (resAcc) resAcc.innerText = `${accuracy}%`;
    if (resMis) resMis.innerText = mistakes;
    if (resTime) resTime.innerText = `${Math.round(timeSeconds)}s`;
    if (modal) modal.classList.remove('hidden');
}

function resetSpeedTrainer() {
    testActive = false;
    startTime = null;

    const wpmEl = document.getElementById('speed-wpm');
    const accEl = document.getElementById('speed-accuracy');
    const misEl = document.getElementById('speed-mistakes');
    const input = document.getElementById('speed-input');
    const msgEl = document.getElementById('speed-status-msg');
    const modal = document.getElementById('typing-results-modal');

    if (wpmEl) wpmEl.innerText = "0 WPM";
    if (accEl) accEl.innerText = "100%";
    if (misEl) misEl.innerText = "0";
    if (input) {
        input.value = "";
        input.disabled = false;
    }
    if (msgEl) msgEl.innerText = "Type the complete passage to calculate final results.";
    if (modal) modal.classList.add('hidden');
}

// TTS Dictation Logic
function updateTTSWPM() {
    const selectEl = document.getElementById('tts-wpm-select');
    const labelEl = document.getElementById('tts-wpm-label');
    if (selectEl && labelEl) labelEl.innerText = selectEl.value;
}

function startTTSDictation() {
    if (!('speechSynthesis' in window)) {
        alert("Sorry, your browser doesn't support text-to-speech dictation.");
        return;
    }
    window.speechSynthesis.cancel();

    const textToRead = document.getElementById('tts-user-text')?.value || "";
    if (!textToRead.trim()) {
        alert("Please paste or type some text to dictate.");
        return;
    }

    const utterance = new SpeechSynthesisUtterance(textToRead);
    const selectedWPM = parseInt(document.getElementById('tts-wpm-select')?.value, 10) || 40;
    utterance.rate = Math.max(0.2, Math.min(2.0, selectedWPM / 90));

    const statusBox = document.getElementById('tts-status-box');
    utterance.onstart = () => statusBox?.classList.remove('hidden');
    utterance.onend = () => statusBox?.classList.add('hidden');

    window.speechSynthesis.speak(utterance);
}

function stopTTSDictation() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        document.getElementById('tts-status-box')?.classList.add('hidden');
    }
}

// Contact Form Handler
function handleContactSubmit(e) {
    e.preventDefault();
    document.getElementById('contact-success')?.classList.remove('hidden');
    e.target.reset();
}

// Custom Audio Studio Logic (only attaches if audio studio elements exist on page)
const PERMANENT_AUDIO_TRACKS = [
    { id: 'perm-1', title: 'Drill 1:' , src: 'audio/drill1.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-2', title: 'Drill 2:' , src: 'audio/drill2.m4a', meta: 'Chapter 1 • 50 WPM' },
    { id: 'perm-3', title: 'Drill 3:' , src: 'audio/drill3.m4a', meta: 'Chapter 1 • 60 WPM' },
    { id: 'perm-4', title: 'Drill 4:' , src: 'audio/drill4.m4a', meta: 'Chapter 4 • 70 WPM' },
    { id: 'perm-5', title: 'Drill 5:' , src: 'audio/drill5.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-6', title: 'Drill 6:' , src: 'audio/drill6.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-7', title: 'Drill 7:' , src: 'audio/drill7.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-8', title: 'Drill 8:' , src: 'audio/drill8.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-9', title: 'Drill 9:' , src: 'audio/drill9.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-10', title: 'Drill 10:' , src: 'audio/drill10.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-11', title: 'Drill 11:' , src: 'audio/drill11.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-12', title: 'Drill 12:' , src: 'audio/drill12.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-13', title: 'Drill 13:' , src: 'audio/drill13.m4a', meta: 'Chapter 1 • 40 WPM' },
    { id: 'perm-14', title: 'Drill 14:' , src: 'audio/drill14.m4a', meta: 'Chapter 1 • 40 WPM' },
];

const AUDIO_EXTS = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;
const player = document.getElementById('audio-player');
const playlistEl = document.getElementById('playlist');
const trackCountEl = document.getElementById('track-count');
const currentTitleEl = document.getElementById('current-title');
const currentBadgeEl = document.getElementById('current-badge');
const currentMetaEl = document.getElementById('current-meta');
const playPauseBtn = document.getElementById('play-pause-btn');
const playPauseIcon = document.getElementById('play-pause-icon');
const playPauseLabel = document.getElementById('play-pause-label');
const seekBar = document.getElementById('seek-bar');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const clearUserBtn = document.getElementById('clear-user-btn');
const statusNoteEl = document.getElementById('status-note');

let tracks = PERMANENT_AUDIO_TRACKS.map(t => ({ ...t, source: 'permanent' }));
let activeId = null;
let currentFilter = 'all';
let isSeeking = false;

function formatLabel(filename) {
    return filename.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        const isSelected = btn.dataset.filter === filter;
        btn.className = isSelected
            ? 'filter-btn flex-1 py-1.5 rounded-lg bg-white text-slate-900 shadow-sm'
            : 'filter-btn flex-1 py-1.5 rounded-lg text-slate-600 hover:text-slate-900';
    });
    renderPlaylist();
}

function addCustomAudioFiles(fileList) {
    const audioFiles = Array.from(fileList)
        .filter(f => f.type.startsWith('audio/') || AUDIO_EXTS.test(f.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    if (!audioFiles.length) return;

    const existingCustomNames = new Set(
        tracks.filter(t => t.source === 'custom').map(t => t.name)
    );

    let added = 0;
    for (const file of audioFiles) {
        if (existingCustomNames.has(file.name)) continue;
        tracks.push({
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            title: formatLabel(file.name),
            url: URL.createObjectURL(file),
            meta: 'Added by you',
            source: 'custom'
        });
        existingCustomNames.add(file.name);
        added++;
    }

    if (added > 0) {
        if (statusNoteEl) statusNoteEl.textContent = `Added ${added} custom audio track(s). Your permanent hub tracks remain available.`;
        renderPlaylist();
        if (!activeId) {
            const firstCustom = tracks.find(t => t.source === 'custom');
            if (firstCustom) selectTrackById(firstCustom.id, false);
        }
    }
}

function renderPlaylist() {
    if (!playlistEl || !trackCountEl) return;
    const visibleTracks = tracks.filter(t => currentFilter === 'all' || t.source === currentFilter);
    const hasCustom = tracks.some(t => t.source === 'custom');

    trackCountEl.textContent = visibleTracks.length;
    if (clearUserBtn) clearUserBtn.classList.toggle('hidden', !hasCustom);

    if (visibleTracks.length === 0) {
        playlistEl.innerHTML = `
            <li class="text-center py-8 text-slate-400 text-sm">
                <i class="fa-solid fa-music text-2xl mb-2 block"></i>
                No tracks in this view yet.
            </li>`;
        return;
    }

    playlistEl.innerHTML = visibleTracks.map((track, idx) => {
        const isActive = track.id === activeId;
        const isCustom = track.source === 'custom';
        return `
            <li>
                <button type="button" onclick="selectTrackById('${track.id}', true)"
                    class="w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                        isActive
                            ? 'bg-brand-50 border-brand-500 text-brand-900 font-bold'
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }">
                    <div class="min-w-0">
                        <span class="truncate text-sm block">
                            <i class="fa-solid ${isActive ? 'fa-volume-high text-brand-600' : (isCustom ? 'fa-user-plus text-emerald-600' : 'fa-file-audio text-slate-400')} mr-2"></i>
                            ${track.title}
                        </span>
                        <span class="text-[11px] text-slate-400 block pl-6 truncate">
                            ${isCustom ? 'My Audio' : (track.meta || 'Hub Library')}
                        </span>
                    </div>
                    <span class="text-[11px] font-mono text-slate-400 shrink-0">#${idx + 1}</span>
                </button>
            </li>`;
    }).join('');
}

function selectTrackById(id, autoplay = true) {
    if (!player) return;
    const track = tracks.find(t => t.id === id);
    if (!track) return;

    activeId = track.id;
    if (currentTitleEl) currentTitleEl.textContent = track.title;
    if (currentMetaEl) currentMetaEl.textContent = track.meta || '';

    if (currentBadgeEl) {
        if (track.source === 'custom') {
            currentBadgeEl.textContent = 'My Audio';
            currentBadgeEl.className = 'inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700';
        } else {
            currentBadgeEl.textContent = 'Hub Library';
            currentBadgeEl.className = 'inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700';
        }
    }

    player.src = track.url || track.src;
    player.load();
    if (playPauseBtn) playPauseBtn.disabled = false;
    renderPlaylist();

    if (autoplay) {
        player.play().catch(() => {
            if (statusNoteEl) statusNoteEl.textContent = 'Audio file could not be played yet—make sure the file exists at its path.';
        });
    }
}

function togglePlay() {
    if (!player || !player.src) return;
    if (player.paused) player.play().catch(() => {});
    else player.pause();
}

function skipSeconds(delta) {
    if (!player || !player.src) return;
    player.currentTime = Math.max(0, Math.min(player.duration || 0, player.currentTime + delta));
}

function toggleLoop() {
    if (!player) return;
    player.loop = !player.loop;
    const statusEl = document.getElementById('loop-status');
    if (statusEl) {
        statusEl.textContent = player.loop ? 'On' : 'Off';
        statusEl.className = player.loop ? 'ml-1 text-brand-600 font-extrabold' : 'ml-1 text-slate-500';
    }
}

function setSpeed(rate) {
    if (player) player.playbackRate = rate;
    const readout = document.getElementById('speed-readout');
    if (readout) readout.textContent = `${rate.toFixed(2).replace(/\.00$/, '.0')}x`;
    document.querySelectorAll('.speed-btn').forEach(btn => {
        const active = Number(btn.dataset.speed) === rate;
        btn.className = active
            ? 'speed-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-600 text-white'
            : 'speed-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700';
    });
}

function clearUserTracks() {
    const activeTrack = tracks.find(t => t.id === activeId);
    if (activeTrack && activeTrack.source === 'custom' && player) {
        player.pause();
        player.removeAttribute('src');
        activeId = null;
        if (playPauseBtn) playPauseBtn.disabled = true;
        if (currentTitleEl) currentTitleEl.textContent = 'Select a track to begin dictation';
        if (currentMetaEl) currentMetaEl.textContent = '';
    }

    tracks.forEach(t => {
        if (t.source === 'custom' && t.url && t.url.startsWith('blob:')) {
            URL.revokeObjectURL(t.url);
        }
    });

    tracks = tracks.filter(t => t.source !== 'custom');
    if (statusNoteEl) statusNoteEl.textContent = 'Cleared your added audio tracks.';
    renderPlaylist();
}

if (player) {
    player.addEventListener('play', () => {
        if (playPauseIcon) playPauseIcon.className = 'fa-solid fa-pause mr-2';
        if (playPauseLabel) playPauseLabel.textContent = 'Pause';
        renderPlaylist();
    });

    player.addEventListener('pause', () => {
        if (playPauseIcon) playPauseIcon.className = 'fa-solid fa-play mr-2';
        if (playPauseLabel) playPauseLabel.textContent = 'Play';
    });

    player.addEventListener('loadedmetadata', () => {
        if (durationTimeEl) durationTimeEl.textContent = formatTime(player.duration);
        if (seekBar) seekBar.max = player.duration || 100;
    });

    player.addEventListener('timeupdate', () => {
        if (!isSeeking && seekBar) seekBar.value = player.currentTime || 0;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(player.currentTime);
    });

    player.addEventListener('ended', () => {
        if (player.loop) return;
        const idx = tracks.findIndex(t => t.id === activeId);
        if (idx !== -1 && idx + 1 < tracks.length) {
            selectTrackById(tracks[idx + 1].id, true);
        }
    });
}

if (seekBar) {
    seekBar.addEventListener('input', () => {
        isSeeking = true;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(Number(seekBar.value));
    });

    seekBar.addEventListener('change', () => {
        if (player) player.currentTime = Number(seekBar.value);
        isSeeking = false;
    });
}

document.getElementById('folder-input')?.addEventListener('change', e => {
    addCustomAudioFiles(e.target.files);
    e.target.value = '';
});

document.getElementById('files-input')?.addEventListener('change', e => {
    addCustomAudioFiles(e.target.files);
    e.target.value = '';
});

const dropZone = document.getElementById('drop-zone');
if (dropZone) {
    ['dragenter', 'dragover'].forEach(evt => {
        dropZone.addEventListener(evt, e => {
            e.preventDefault();
            dropZone.classList.add('border-brand-600', 'bg-brand-50/40');
        });
    });
    ['dragleave', 'drop'].forEach(evt => {
        dropZone.addEventListener(evt, e => {
            e.preventDefault();
            dropZone.classList.remove('border-brand-600', 'bg-brand-50/40');
        });
    });
    dropZone.addEventListener('drop', e => {
        if (e.dataTransfer?.files?.length) {
            addCustomAudioFiles(e.dataTransfer.files);
        }
    });
}

// Updates Feed & News Sharing
const WEBSITE_UPDATES = [
    {
        version: 'v1.2',
        date: 'December 2026',
        tag: 'New Feature',
        title: 'Custom Audio Dictation Studio & Permanent Track Library',
        summary: 'Students can now pick from built-in dictation tracks or load their own audio files and folders for practice.',
        changes: [
            'Added hub library audio selection alongside local folder/file upload and drag-and-drop',
            'Included playback speed presets, 5-second skip controls, loop toggle, and transcription notes'
        ]
    },
    {
        version: 'v1.1',
        date: 'November 2026',
        tag: 'Improvement',
        title: 'Drawing Pad Tab Resize & Mobile Layout Fixes',
        summary: 'Fixed canvas sizing when opening the Practice Zone and tightened mobile horizontal spacing.',
        changes: [
            'Preserved strokes and recalculated canvas dimensions when switching to the Writing tab',
            'Improved mobile responsiveness and button alignment across lesson pages'
        ]
    }
];

function renderUpdatesFeed() {
    const feedEl = document.getElementById('updates-feed');
    if (!feedEl) return;

    feedEl.innerHTML = WEBSITE_UPDATES.map((item, idx) => `
        <article class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3 min-w-0 max-w-full break-words">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 text-brand-700">${item.version}</span>
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">${item.tag}</span>
                    <span class="text-xs text-slate-400">${item.date}</span>
                </div>
                <button type="button" onclick="copySingleUpdate(${idx})"
                    class="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                    <i class="fa-solid fa-share-nodes"></i> Copy News
                </button>
            </div>

            <h3 class="text-lg sm:text-xl font-bold text-slate-900">${item.title}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">${item.summary}</p>

            ${item.changes && item.changes.length ? `
                <ul class="list-disc list-inside text-sm text-slate-700 space-y-1 pt-1">
                    ${item.changes.map(c => `<li>${c}</li>`).join('')}
                </ul>
            ` : ''}
        </article>
    `).join('');
}

function toggleUpdateComposer() {
    document.getElementById('update-composer')?.classList.toggle('hidden');
}

function buildAnnouncementText() {
    const version = document.getElementById('upd-version')?.value.trim() || 'Update';
    const tag = document.getElementById('upd-tag')?.value.trim() || 'News';
    const title = document.getElementById('upd-title')?.value.trim() || 'New Changes on GRND Steno Learning Hub';
    const notes = document.getElementById('upd-notes')?.value.trim() || '';

    return [
        `GRND Steno Learning Hub — ${version} (${tag})`,
        `${title}`,
        notes ? `\nWhat's new:\n${notes}` : '',
        `\nCheck it out on the website under the Updates tab!`
    ].filter(Boolean).join('\n');
}

function copySingleUpdate(index) {
    const item = WEBSITE_UPDATES[index];
    if (!item) return;
    const text = [
        `GRND Steno Learning Hub — ${item.version} (${item.date})`,
        item.title,
        item.summary,
        ...(item.changes || []).map(c => `• ${c}`)
    ].join('\n');

    navigator.clipboard?.writeText(text).then(() => {
        const feedback = document.getElementById('update-feedback');
        if (feedback) feedback.textContent = 'Copied update news to clipboard!';
    });
}

function copyUpdateAnnouncement() {
    const text = buildAnnouncementText();
    navigator.clipboard?.writeText(text).then(() => {
        const feedback = document.getElementById('update-feedback');
        if (feedback) feedback.textContent = 'Announcement copied! Paste into group chat, email, or social post.';
    });
}

function sendUpdateViaEmail() {
    const recipients = encodeURIComponent(document.getElementById('upd-recipients')?.value.trim() || '');
    const title = document.getElementById('upd-title')?.value.trim() || 'Website Update';
    const version = document.getElementById('upd-version')?.value.trim();
    const subject = encodeURIComponent(`GRND Steno Update${version ? ` (${version})` : ''}: ${title}`);
    const body = encodeURIComponent(buildAnnouncementText());

    window.location.href = `mailto:${recipients}?subject=${subject}&body=${body}`;
}

function publishLocalPreviewUpdate() {
    const version = document.getElementById('upd-version')?.value.trim() || 'New';
    const tag = document.getElementById('upd-tag')?.value.trim() || 'Update';
    const title = document.getElementById('upd-title')?.value.trim();
    const notes = document.getElementById('upd-notes')?.value.trim() || '';

    if (!title) return;

    WEBSITE_UPDATES.unshift({
        version,
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        tag,
        title,
        summary: notes.split('\n')[0] || 'New update posted.',
        changes: notes.split('\n').map(l => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
    });

    renderUpdatesFeed();
    const feedback = document.getElementById('update-feedback');
    if (feedback) feedback.textContent = 'Added to feed! Copy it into WEBSITE_UPDATES in script.js to make it permanent.';
}

document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    loadQuote(0);
    renderUpdatesFeed();

    const speedInput = document.getElementById('speed-input');
    if (speedInput) {
        speedInput.addEventListener('input', handleTypingInput);
    }

    if (playlistEl && trackCountEl) {
        renderPlaylist();
        if (tracks.length > 0) {
            selectTrackById(tracks[0].id, false);
        }
    }
});

function initAdminUpdateTools() {
    const isAdmin = new URLSearchParams(window.location.search).get('admin') === '1'
        || location.hostname === 'localhost'
        || location.hostname === '127.0.0.1';
    const sendBtn = document.querySelector('[onclick="toggleUpdateComposer()"]');
    if (sendBtn && !isAdmin) {
        sendBtn.classList.add('hidden');
    }
}

const LOCAL_USERS_KEY = 'grnd_demo_users_v1';
const LOCAL_SESSION_KEY = 'grnd_demo_session_v1';

function getLocalUsers() {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch {
        return [];
    }
}

function saveLocalUsers(users) {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY) || 'null');
    } catch {
        return null;
    }
}

function signUpLocal(name, email, password, role = 'student') {
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || !password) {
        return { ok: false, message: 'Please fill in your name, email, and password.' };
    }

    const users = getLocalUsers();
    if (users.some(u => u.email === cleanEmail)) {
        return { ok: false, message: 'An account with that email already exists on this browser.' };
    }

    const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password, // Demo/local presentation only; never do this on a live public app
        role
    };

    users.push(newUser);
    saveLocalUsers(users);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
    }));

    updateAuthUI();
    return { ok: true, message: `Account created! Welcome, ${newUser.name}.` };
}

function loginLocal(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    const user = getLocalUsers().find(u => u.email === cleanEmail && u.password === password);
    if (!user) {
        return { ok: false, message: 'Invalid email or password for this browser.' };
    }

    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({
        name: user.name,
        email: user.email,
        role: user.role || 'student'
    }));

    updateAuthUI();
    return { ok: true, message: `Signed in as ${user.name}.` };
}

function logoutLocal() {
    localStorage.removeItem(LOCAL_SESSION_KEY);
    updateAuthUI();
}

function updateAuthUI() {
    const user = getCurrentUser();
    const badgeEl = document.getElementById('auth-user-badge');
    const loginBtn = document.getElementById('auth-open-btn');
    const logoutBtn = document.getElementById('auth-logout-btn');
    const composerBtn = document.querySelector('[onclick="toggleUpdateComposer()"]');

    if (badgeEl) {
        badgeEl.textContent = user ? `${user.name} (${user.role})` : 'Guest Mode';
    }
    if (loginBtn) loginBtn.classList.toggle('hidden', Boolean(user));
    if (logoutBtn) logoutBtn.classList.toggle('hidden', !user);

    // Example: show "Send Update News" only when signed in as instructor/admin on your demo
    if (composerBtn) {
        const canSendNews = Boolean(user && user.role === 'instructor');
        composerBtn.classList.toggle('hidden', !canSendNews);
    }
}

function openAuthModal(tab = 'login') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    clearAuthMessage();
    switchAuthTab(tab);
}

function closeAuthModal() {
    document.getElementById('auth-modal')?.classList.add('hidden');
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById('auth-login-form');
    const signupForm = document.getElementById('auth-signup-form');
    const loginTab = document.getElementById('auth-tab-login');
    const signupTab = document.getElementById('auth-tab-signup');
    if (!loginForm || !signupForm || !loginTab || !signupTab) return;

    const isLogin = tab === 'login';
    loginForm.classList.toggle('hidden', !isLogin);
    signupForm.classList.toggle('hidden', isLogin);

    loginTab.className = isLogin
        ? 'flex-1 py-3 text-sm font-bold text-brand-600 border-b-2 border-brand-600 bg-brand-50/30 transition'
        : 'flex-1 py-3 text-sm font-semibold text-slate-500 hover:text-slate-700 border-b-2 border-transparent transition';

    signupTab.className = !isLogin
        ? 'flex-1 py-3 text-sm font-bold text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30 transition'
        : 'flex-1 py-3 text-sm font-semibold text-slate-500 hover:text-slate-700 border-b-2 border-transparent transition';

    clearAuthMessage();
}

function showAuthMessage(text, isError = false) {
    const msgEl = document.getElementById('auth-message');
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = isError
        ? 'text-xs font-semibold px-3 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200'
        : 'text-xs font-semibold px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200';
}

function clearAuthMessage() {
    const msgEl = document.getElementById('auth-message');
    if (msgEl) msgEl.classList.add('hidden');
}

function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const res = loginLocal(email, password);
    showAuthMessage(res.message, !res.ok);
    if (res.ok) {
        setTimeout(closeAuthModal, 600);
    }
}

function handleSignUpSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;
    const res = signUpLocal(name, email, password, role);
    showAuthMessage(res.message, !res.ok);
    if (res.ok) {
        setTimeout(closeAuthModal, 600);
    }
}

function seedDemoUsers() {
    const users = getLocalUsers();
    if (users.length > 0) return;
    users.push(
        { name: 'Student', email: 'benedictjoshuadatay@gmail.com', password: 'password123', role: 'student' },
        { name: 'Instructor', email: 'instructor@grndsteno.local', password: 'password123', role: 'instructor' }
    );
    saveLocalUsers(users);
}

function fillDemoAccount(role) {
    seedDemoUsers();
    switchAuthTab('login');
    document.getElementById('login-email').value = role === 'instructor'
        ? 'instructor@grndsteno.local'
        : 'benedictjoshuadatay@gmail.com';
    document.getElementById('login-password').value = 'password123';
    showAuthMessage(`Filled sample ${role} credentials. Click Sign In to continue.`, false);
}

document.addEventListener('DOMContentLoaded', () => {
    seedDemoUsers();
    updateAuthUI();
});

const DEFAULT_AVATARS = {
    sky: `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#e0f2fe"/><circle cx="60" cy="46" r="22" fill="#0284c7"/><path d="M22 104c6-20 22-30 38-30s32 10 38 30" fill="#0369a1"/></svg>`)}`,
    emerald: `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#d1fae5"/><circle cx="60" cy="46" r="22" fill="#059669"/><path d="M22 104c6-20 22-30 38-30s32 10 38 30" fill="#047857"/></svg>`)}`,
    violet: `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#ede9fe"/><circle cx="60" cy="46" r="22" fill="#7c3aed"/><path d="M22 104c6-20 22-30 38-30s32 10 38 30" fill="#6d28d9"/></svg>`)}`
};

let draftAvatarSrc = DEFAULT_AVATARS.sky;

function toggleProfileDropdown(e) {
    if (e) e.stopPropagation();
    const dropdown = document.getElementById('profile-dropdown');
    const chevron = document.getElementById('profile-chevron');
    const trigger = document.getElementById('profile-trigger-btn');
    if (!dropdown) return;

    const isHidden = dropdown.classList.contains('hidden');
    dropdown.classList.toggle('hidden', !isHidden);
    if (chevron) chevron.classList.toggle('rotate-180', isHidden);
    if (trigger) trigger.setAttribute('aria-expanded', String(isHidden));
}

function closeProfileDropdown() {
    const dropdown = document.getElementById('profile-dropdown');
    const chevron = document.getElementById('profile-chevron');
    const trigger = document.getElementById('profile-trigger-btn');
    if (dropdown) dropdown.classList.add('hidden');
    if (chevron) chevron.classList.remove('rotate-180');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', (e) => {
    const menu = document.getElementById('user-profile-menu');
    if (menu && !menu.contains(e.target)) {
        closeProfileDropdown();
    }
});

function openEditProfilePage() {
    closeProfileDropdown();
    const session = getCurrentUser();
    if (!session) {
        openAuthModal('login');
        return;
    }

    const users = getLocalUsers();
    const fullUser = users.find(u => u.email === session.email) || session;

    draftAvatarSrc = fullUser.avatar || DEFAULT_AVATARS.sky;
    const preview = document.getElementById('edit-avatar-preview');
    const nameInput = document.getElementById('edit-profile-name');
    const roleSelect = document.getElementById('edit-profile-role');
    const bioInput = document.getElementById('edit-profile-bio');
    const statusEl = document.getElementById('profile-save-status');

    if (preview) preview.src = draftAvatarSrc;
    if (nameInput) nameInput.value = fullUser.name || '';
    if (roleSelect) roleSelect.value = fullUser.role || 'student';
    if (bioInput) bioInput.value = fullUser.bio || '';
    if (statusEl) statusEl.textContent = '';

    navigateTo('profile');
}

function selectPresetAvatar(key) {
    draftAvatarSrc = DEFAULT_AVATARS[key] || DEFAULT_AVATARS.sky;
    const preview = document.getElementById('edit-avatar-preview');
    if (preview) preview.src = draftAvatarSrc;
}

function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        if (typeof reader.result === 'string') {
            draftAvatarSrc = reader.result;
            const preview = document.getElementById('edit-avatar-preview');
            if (preview) preview.src = draftAvatarSrc;
        }
    };
    reader.readAsDataURL(file);
}

function handleSaveProfile(e) {
    e.preventDefault();
    const session = getCurrentUser();
    if (!session) return;

    const newName = document.getElementById('edit-profile-name')?.value.trim();
    const newRole = document.getElementById('edit-profile-role')?.value || 'student';
    const newBio = document.getElementById('edit-profile-bio')?.value.trim() || '';
    if (!newName) return;

    const users = getLocalUsers();
    const updatedUsers = users.map(u => {
        if (u.email === session.email) {
            return { ...u, name: newName, role: newRole, bio: newBio, avatar: draftAvatarSrc };
        }
        return u;
    });
    saveLocalUsers(updatedUsers);

    const updatedSession = {
        ...session,
        name: newName,
        role: newRole,
        bio: newBio,
        avatar: draftAvatarSrc
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updatedSession));
    updateAuthUI();

    const statusEl = document.getElementById('profile-save-status');
    if (statusEl) statusEl.textContent = 'Profile updated!';
}

function updateAuthUI() {
    const session = getCurrentUser();
    const users = getLocalUsers();
    const fullUser = session ? (users.find(u => u.email === session.email) || session) : null;
    const avatarUrl = fullUser?.avatar || DEFAULT_AVATARS.sky;

    const guestControls = document.getElementById('guest-auth-controls');
    const profileMenu = document.getElementById('user-profile-menu');
    const headerAvatar = document.getElementById('header-avatar-img');
    const headerName = document.getElementById('header-user-name');
    const headerRole = document.getElementById('header-user-role');
    const dropdownAvatar = document.getElementById('dropdown-avatar-img');
    const dropdownName = document.getElementById('dropdown-user-name');
    const dropdownEmail = document.getElementById('dropdown-user-email');
    const mobileStatus = document.getElementById('mobile-auth-status');
    const mobileBtn = document.getElementById('mobile-auth-action-btn');
    const composerBtn = document.querySelector('[onclick="toggleUpdateComposer()"]');

    if (fullUser) {
        guestControls?.classList.add('hidden');
        profileMenu?.classList.remove('hidden');

        if (headerAvatar) headerAvatar.src = avatarUrl;
        if (headerName) headerName.textContent = fullUser.name;
        if (headerRole) headerRole.textContent = fullUser.role || 'student';

        if (dropdownAvatar) dropdownAvatar.src = avatarUrl;
        if (dropdownName) dropdownName.textContent = fullUser.name;
        if (dropdownEmail) dropdownEmail.textContent = fullUser.email;

        if (mobileStatus) mobileStatus.textContent = `${fullUser.name} (${fullUser.role || 'student'})`;
        if (mobileBtn) {
            mobileBtn.textContent = 'Log Out';
            mobileBtn.onclick = () => { logoutLocal(); toggleMobileMenu(); };
        }
    } else {
        closeProfileDropdown();
        guestControls?.classList.remove('hidden');
        profileMenu?.classList.add('hidden');

        if (mobileStatus) mobileStatus.textContent = 'Guest Mode';
        if (mobileBtn) {
            mobileBtn.textContent = 'Sign In';
            mobileBtn.onclick = () => { openAuthModal('login'); toggleMobileMenu(); };
        }
    }

    if (composerBtn) {
        const canSendNews = Boolean(fullUser && fullUser.role === 'instructor');
        composerBtn.classList.toggle('hidden', !canSendNews);
    }
}

const AVATAR_BORDERS = [
    {
        id: 'default',
        name: 'Classic Slate',
        cssClass: 'border-default',
        requirement: 'Available to everyone',
        isUnlocked: () => true
    },
    {
        id: 'starter',
        name: 'Ocean Flow',
        cssClass: 'border-starter',
        requirement: 'Complete 1 typing test or 1 lesson',
        isUnlocked: (s) => (s.testsCompleted || 0) >= 1 || (s.completedLessons || 0) >= 1
    },
    {
        id: 'fire',
        name: 'On Fire (50+ WPM)',
        cssClass: 'border-fire',
        requirement: 'Reach 50 WPM in Typing Test',
        isUnlocked: (s) => (s.bestWPM || 0) >= 50
    },
    {
        id: 'precision',
        name: 'Emerald Precision',
        cssClass: 'border-precision',
        requirement: 'Achieve 98%+ Typing Accuracy',
        isUnlocked: (s) => (s.bestAccuracy || 0) >= 98
    },
    {
        id: 'scholar',
        name: 'Royal Scholar',
        cssClass: 'border-scholar',
        requirement: 'Complete 5+ Lessons',
        isUnlocked: (s) => (s.completedLessons || 0) >= 5
    }
];

function getDefaultStats() {
    return {
        bestWPM: 0,
        bestAccuracy: 0,
        completedLessons: 0,
        testsCompleted: 0,
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        activeBorder: 'default'
    };
}

function getFullCurrentUser() {
    const session = getCurrentUser();
    if (!session) return null;
    const users = getLocalUsers();
    const match = users.find(u => u.email === session.email) || session;
    return {
        ...match,
        stats: { ...getDefaultStats(), ...(match.stats || {}) }
    };
}

function saveUserStats(updatedStats) {
    const session = getCurrentUser();
    if (!session) return;

    const users = getLocalUsers();
    const updatedUsers = users.map(u => {
        if (u.email === session.email) {
            return { ...u, stats: { ...getDefaultStats(), ...(u.stats || {}), ...updatedStats } };
        }
        return u;
    });
    saveLocalUsers(updatedUsers);

    const updatedSession = {
        ...session,
        stats: { ...getDefaultStats(), ...(session.stats || {}), ...updatedStats }
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updatedSession));
    updateAuthUI();
    renderProfileStatsAndBorders();
}

function applyAvatarBorderClass(elId, borderId) {
    const el = document.getElementById(elId);
    if (!el) return;
    const border = AVATAR_BORDERS.find(b => b.id === borderId) || AVATAR_BORDERS[0];
    el.className = `avatar-frame ${border.cssClass} shrink-0`;
}

function equipAvatarBorder(borderId) {
    const fullUser = getFullCurrentUser();
    if (!fullUser) return;
    const border = AVATAR_BORDERS.find(b => b.id === borderId);
    if (!border || !border.isUnlocked(fullUser.stats)) return;

    saveUserStats({ activeBorder: borderId });
    const statusEl = document.getElementById('profile-save-status');
    if (statusEl) statusEl.textContent = `Equipped "${border.name}" border!`;
}

function renderProfileStatsAndBorders() {
    const fullUser = getFullCurrentUser();
    if (!fullUser) return;
    const s = fullUser.stats;

    const bestWpmEl = document.getElementById('stat-best-wpm');
    const wpmHintEl = document.getElementById('stat-wpm-hint');
    const bestAccEl = document.getElementById('stat-best-accuracy');
    const lessonsEl = document.getElementById('stat-lessons-done');
    const testsEl = document.getElementById('stat-tests-done');
    const memberEl = document.getElementById('stat-member-since');
    const gridEl = document.getElementById('border-picker-grid');

    if (bestWpmEl) bestWpmEl.textContent = `${s.bestWPM || 0} WPM`;
    if (wpmHintEl) {
        wpmHintEl.textContent = (s.bestWPM || 0) >= 50
            ? 'Fire Border Unlocked!'
            : `${50 - (s.bestWPM || 0)} WPM to unlock Fire Border`;
    }
    if (bestAccEl) bestAccEl.textContent = `${s.bestAccuracy || 0}%`;
    if (lessonsEl) lessonsEl.textContent = `${s.completedLessons || 0} / 30`;
    if (testsEl) testsEl.textContent = `${s.testsCompleted || 0}`;
    if (memberEl) memberEl.textContent = `Member since ${s.joinedDate}`;

    applyAvatarBorderClass('header-avatar-frame', s.activeBorder);
    applyAvatarBorderClass('dropdown-avatar-frame', s.activeBorder);
    applyAvatarBorderClass('edit-avatar-frame', s.activeBorder);

    if (!gridEl) return;
    const avatarUrl = fullUser.avatar || DEFAULT_AVATARS.sky;

    gridEl.innerHTML = AVATAR_BORDERS.map(b => {
        const unlocked = b.isUnlocked(s);
        const equipped = s.activeBorder === b.id;
        return `
            <div class="p-3 rounded-xl border flex items-center gap-3 transition ${
                equipped
                    ? 'border-brand-500 bg-brand-50/40'
                    : (unlocked ? 'border-slate-200 bg-white hover:border-slate-300' : 'border-slate-200 bg-slate-50 opacity-70')
            }">
                <div class="avatar-frame ${b.cssClass} shrink-0">
                    <img src="${avatarUrl}" alt="${b.name}" class="w-11 h-11">
                </div>
                <div class="min-w-0 flex-1">
                    <p class="text-xs font-bold text-slate-900 truncate">${b.name}</p>
                    <p class="text-[11px] text-slate-500 leading-tight">${b.requirement}</p>
                    ${unlocked
                        ? `<button type="button" onclick="equipAvatarBorder('${b.id}')"
                            class="mt-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold transition ${
                                equipped
                                    ? 'bg-brand-600 text-white'
                                    : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            }">
                            ${equipped ? 'Equipped' : 'Equip Border'}
                           </button>`
                        : `<span class="mt-1.5 inline-flex items-center text-[10px] font-bold text-slate-400">
                            <i class="fa-solid fa-lock mr-1"></i> Locked
                           </span>`
                    }
                </div>
            </div>
        `;
    }).join('');
}

// Call this inside finishTypingTest(wpm, accuracy, mistakes, timeSeconds)
function recordTypingTestResult(wpm, accuracy) {
    const fullUser = getFullCurrentUser();
    if (!fullUser) return;
    const s = fullUser.stats;

    const newBestWPM = Math.max(s.bestWPM || 0, wpm);
    const newBestAcc = Math.max(s.bestAccuracy || 0, accuracy);
    const newTests = (s.testsCompleted || 0) + 1;

    // Auto-equip Fire border the moment the user hits 50+ WPM for the first time
    const justUnlockedFire = (s.bestWPM || 0) < 50 && newBestWPM >= 50;
    const activeBorder = justUnlockedFire ? 'fire' : (s.activeBorder || 'default');

    saveUserStats({
        bestWPM: newBestWPM,
        bestAccuracy: newBestAcc,
        testsCompleted: newTests,
        activeBorder
    });
}

// Demo button for your class presentation so you can show the Fire Border live
function demoBoostStats() {
    saveUserStats({
        bestWPM: 55,
        bestAccuracy: 98,
        testsCompleted: Math.max(1, getFullCurrentUser()?.stats.testsCompleted || 0),
        completedLessons: Math.max(5, getFullCurrentUser()?.stats.completedLessons || 0),
        activeBorder: 'fire'
    });
    const statusEl = document.getElementById('profile-save-status');
    if (statusEl) statusEl.textContent = 'Demo stats updated! Fire, Precision, and Scholar borders unlocked.';
}

function openPreferencesPage() {
    closeProfileDropdown();
    const session = getCurrentUser();
    if (!session) {
        openAuthModal('login');
        return;
    }

    const users = getLocalUsers();
    const fullUser = users.find(u => u.email === session.email) || session;
    const prefs = fullUser.preferences || {};

    const wpm = prefs.defaultWPM || 60;
    const wpmInput = document.getElementById('pref-default-wpm');
    const wpmLabel = document.getElementById('pref-wpm-label');
    const goalSelect = document.getElementById('pref-daily-goal');
    const emailEl = document.getElementById('pref-account-email');
    const roleEl = document.getElementById('pref-account-role');

    if (wpmInput) wpmInput.value = wpm;
    if (wpmLabel) wpmLabel.textContent = `${wpm} WPM`;
    if (goalSelect) goalSelect.value = String(prefs.dailyGoal || 30);
    if (emailEl) emailEl.textContent = fullUser.email || '—';
    if (roleEl) roleEl.textContent = fullUser.role || 'student';

    const prefStatus = document.getElementById('pref-save-status');
    const pwStatus = document.getElementById('pw-change-status');
    if (prefStatus) prefStatus.textContent = '';
    if (pwStatus) pwStatus.textContent = '';

    navigateTo('preferences');
}

function handleSavePreferences(e) {
    e.preventDefault();
    const session = getCurrentUser();
    if (!session) return;

    const preferences = {
        defaultWPM: Number(document.getElementById('pref-default-wpm')?.value || 60),
        dailyGoal: Number(document.getElementById('pref-daily-goal')?.value || 30)
    };

    const users = getLocalUsers();
    const updatedUsers = users.map(u => (u.email === session.email ? { ...u, preferences } : u));
    saveLocalUsers(updatedUsers);

    const updatedSession = { ...session, preferences };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updatedSession));

    const statusEl = document.getElementById('pref-save-status');
    if (statusEl) statusEl.textContent = 'Preferences saved!';
}

function handleChangePassword(e) {
    e.preventDefault();
    const session = getCurrentUser();
    if (!session) return;

    const currentPw = document.getElementById('pref-current-pw')?.value || '';
    const newPw = document.getElementById('pref-new-pw')?.value || '';
    const statusEl = document.getElementById('pw-change-status');

    const users = getLocalUsers();
    const userIndex = users.findIndex(u => u.email === session.email);
    if (userIndex === -1) return;

    if (users[userIndex].password !== currentPw) {
        if (statusEl) {
            statusEl.className = 'text-xs font-semibold text-red-600';
            statusEl.textContent = 'Current password is incorrect.';
        }
        return;
    }

    users[userIndex].password = newPw;
    saveLocalUsers(users);

    document.getElementById('pref-current-pw').value = '';
    document.getElementById('pref-new-pw').value = '';

    if (statusEl) {
        statusEl.className = 'text-xs font-semibold text-emerald-600';
        statusEl.textContent = 'Password updated successfully!';
    }
}

function resetLocalDemoData() {
    if (!confirm('Reset all local demo accounts, preferences, and active session?')) return;
    localStorage.removeItem('grnd_demo_users_v1');
    localStorage.removeItem('grnd_demo_session_v1');
    window.location.reload();
}

const CHALLENGE_BEST_KEY = 'grnd_challenge_best_v1';

const CHALLENGE_DIFFICULTIES = {
    100: 'Easy',
    85: 'Normal',
    60: 'Hard',
    40: 'Extreme'
};

// Put your shorthand passage images in images/challenges/ (passage-1.png .. passage-20.png)
const CHALLENGE_DECK = [
    { id: 'c1', image: '../challenge/passage-1.png', label: 'Passage #1', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c2', image: '../challenge/passage-2.png', label: 'Passage #2', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c3', image: '../challenge/passage-3.png', label: 'Passage #3', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c4', image: '../challenge/passage-4.png', label: 'Passage #4', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c5', image: '../challenge/passage-5.png', label: 'Passage #5', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c6', image: '../challenge/passage-6.png', label: 'Passage #6', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c7', image: '../challenge/passage-7.png', label: 'Passage #7', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c8', image: '../challenge/passage-8.png', label: 'Passage #8', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c9', image: '../challenge/passage-9.png', label: 'Passage #9', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c10', image: '../challenge/passage-10.png', label: 'Passage #10', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c11', image: '../challenge/passage-11.png', label: 'Passage #11', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c12', image: '../challenge/passage-12.png', label: 'Passage #12', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c13', image: '../challenge/passage-13.png', label: 'Passage #13', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c14', image: '../challenge/passage-14.png', label: 'Passage #14', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c15', image: '../challenge/passage-15.png', label: 'Passage #15', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c16', image: '../challenge/passage-16.png', label: 'Passage #16', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c17', image: '../challenge/passage-17.png', label: 'Passage #17', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c18', image: '../challenge/passage-18.png', label: 'Passage #18', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c19', image: '../challenge/passage-19.png', label: 'Passage #19', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' },
    { id: 'c20', image: '../challenge/passage-20.png', label: 'Passage #20', category: '60-100w Passage', hint: 'Timed self-check • Focus on proportions & phrasing' }
];

let chalState = {
    active: false,
    queue: [],
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    completedCount: 0,
    secondsPerCard: 100,
    timeLeft: 100,
    hintUsed: false,
    timerId: null,
    history: []
};

function makeFallbackSvg(label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="160" viewBox="0 0 360 160">
        <rect width="360" height="160" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <line x1="20" y1="62" x2="340" y2="62" stroke="#e2e8f0" stroke-width="1.5"/>
        <line x1="20" y1="106" x2="340" y2="106" stroke="#cbd5e1" stroke-width="1.5"/>
        <path d="M75 104 Q140 35 205 92 T295 66" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
        <text x="180" y="144" text-anchor="middle" font-size="12" fill="#64748b" font-family="sans-serif">Add image: ${label}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function loadChallengeBest() {
    const best = Number(localStorage.getItem(CHALLENGE_BEST_KEY) || 0);
    const el = document.getElementById('chal-best');
    if (el) el.textContent = String(best);
    return best;
}

function startChallengeMode() {
    clearInterval(chalState.timerId);
    const rounds = Math.min(
        Number(document.getElementById('chal-rounds-select')?.value || 5),
        CHALLENGE_DECK.length
    );
    const secondsPerCard = Number(document.getElementById('chal-difficulty-select')?.value || 100);

    chalState = {
        active: true,
        queue: shuffleArray(CHALLENGE_DECK).slice(0, rounds),
        index: 0,
        score: 0,
        streak: 0,
        bestStreak: 0,
        completedCount: 0,
        secondsPerCard,
        timeLeft: secondsPerCard,
        hintUsed: false,
        timerId: null,
        history: []
    };

    document.getElementById('chal-lobby')?.classList.add('hidden');
    document.getElementById('chal-summary')?.classList.add('hidden');
    document.getElementById('chal-arena')?.classList.remove('hidden');
    loadChallengeCard();
}

function loadChallengeCard() {
    const card = chalState.queue[chalState.index];
    if (!card) return endChallengeMode(false);

    chalState.hintUsed = false;
    chalState.timeLeft = chalState.secondsPerCard;

    updateChallengeHUD();
    document.getElementById('chal-feedback')?.classList.add('hidden');

    const hintEl = document.getElementById('chal-hint-text');
    const hintBtn = document.getElementById('chal-hint-btn');
    if (hintEl) hintEl.classList.add('hidden');
    if (hintBtn) hintBtn.disabled = false;

    const diffLabel = CHALLENGE_DIFFICULTIES[chalState.secondsPerCard] || 'Custom';
    const catEl = document.getElementById('chal-category');
    if (catEl) catEl.textContent = `${card.label} • ${card.category} • ${diffLabel}`;

    const timerTxt = document.getElementById('chal-timer-text');
    const timerBar = document.getElementById('chal-timer-bar');
    if (timerTxt) timerTxt.textContent = `${Math.ceil(chalState.timeLeft)}s`;
    if (timerBar) {
        timerBar.style.width = '100%';
        timerBar.className = 'h-full transition-all duration-200 bg-brand-600';
    }

    const imgEl = document.getElementById('chal-image');
    if (imgEl) {
        imgEl.classList.add('opacity-0', 'scale-95');
        imgEl.onerror = () => {
            imgEl.onerror = null;
            imgEl.src = makeFallbackSvg(card.label);
        };
        imgEl.src = card.image;
        requestAnimationFrame(() => imgEl.classList.remove('opacity-0', 'scale-95'));
    }

    const input = document.getElementById('chal-answer-input');
    if (input) {
        input.value = '';
        input.disabled = false;
        input.focus();
    }

    startChallengeTimer();
}

function startChallengeTimer() {
    clearInterval(chalState.timerId);
    const tickMs = 250;
    chalState.timerId = setInterval(() => {
        chalState.timeLeft = Math.max(0, chalState.timeLeft - tickMs / 1000);
        const pct = (chalState.timeLeft / chalState.secondsPerCard) * 100;
        const bar = document.getElementById('chal-timer-bar');
        const txt = document.getElementById('chal-timer-text');
        if (bar) {
            bar.style.width = `${pct}%`;
            bar.className = `h-full transition-all duration-200 ${pct < 30 ? 'bg-rose-500' : 'bg-brand-600'}`;
        }
        if (txt) txt.textContent = `${Math.ceil(chalState.timeLeft)}s`;

        if (chalState.timeLeft <= 0) {
            clearInterval(chalState.timerId);
            resolveChallengeCard('', true);
        }
    }, tickMs);
}

function completeChallengeCard() {
    if (!chalState.active) return;
    clearInterval(chalState.timerId);
    const text = document.getElementById('chal-answer-input')?.value.trim() || '';
    resolveChallengeCard(text, false);
}

function useChallengeHint() {
    const card = chalState.queue[chalState.index];
    if (!card || chalState.hintUsed) return;
    chalState.hintUsed = true;
    chalState.score = Math.max(0, chalState.score - 25);

    const hintEl = document.getElementById('chal-hint-text');
    const hintBtn = document.getElementById('chal-hint-btn');
    if (hintEl) {
        hintEl.textContent = `Tip: ${card.hint}`;
        hintEl.classList.remove('hidden');
    }
    if (hintBtn) hintBtn.disabled = true;
    updateChallengeHUD();
}

function skipChallengeCard() {
    if (!chalState.active) return;
    clearInterval(chalState.timerId);
    resolveChallengeCard('', false, true);
}

function resolveChallengeCard(draftText, timedOut, skipped = false) {
    const card = chalState.queue[chalState.index];
    const input = document.getElementById('chal-answer-input');
    if (input) input.disabled = true;

    const feedback = document.getElementById('chal-feedback');
    const diffLabel = CHALLENGE_DIFFICULTIES[chalState.secondsPerCard] || 'Custom';
    const diffMultiplier = chalState.secondsPerCard === 40 ? 1.6
        : chalState.secondsPerCard === 60 ? 1.35
        : chalState.secondsPerCard === 85 ? 1.15 : 1;

    if (!timedOut && !skipped) {
        chalState.streak += 1;
        chalState.bestStreak = Math.max(chalState.bestStreak, chalState.streak);
        chalState.completedCount += 1;
        const timeBonus = Math.round(chalState.timeLeft * 2);
        const streakBonus = (chalState.streak - 1) * 25;
        const gained = Math.round((150 + timeBonus + streakBonus) * diffMultiplier);
        chalState.score += gained;

        if (feedback) {
            feedback.className = 'p-3.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200';
            feedback.textContent = `${card.label} logged (${diffLabel})! +${gained} pts`;
        }
    } else {
        chalState.streak = 0;
        if (feedback) {
            feedback.className = 'p-3.5 rounded-xl text-sm font-semibold bg-amber-50 text-amber-800 border border-amber-200';
            feedback.textContent = timedOut
                ? `Time's up on ${card.label} — moving to next passage.`
                : `Skipped ${card.label}.`;
        }
    }

    feedback?.classList.remove('hidden');
    chalState.history.push({
        label: card.label,
        draft: draftText ? `${draftText.slice(0, 70)}${draftText.length > 70 ? '…' : ''}` : (timedOut ? 'Time expired' : 'Skipped'),
        completed: !timedOut && !skipped
    });

    updateChallengeHUD();

    setTimeout(() => {
        chalState.index += 1;
        if (chalState.index < chalState.queue.length) {
            loadChallengeCard();
        } else {
            endChallengeMode(false);
        }
    }, 1100);
}

function updateChallengeHUD() {
    const total = chalState.queue.length || 5;
    const currentRound = chalState.active ? Math.min(chalState.index + 1, total) : 0;
    document.getElementById('chal-score').textContent = String(chalState.score);
    document.getElementById('chal-streak').textContent = `${chalState.streak}🔥`;
    document.getElementById('chal-round').textContent = `${currentRound}/${total}`;
    loadChallengeBest();
}

function endChallengeMode(aborted) {
    clearInterval(chalState.timerId);
    chalState.active = false;
    document.getElementById('chal-arena')?.classList.add('hidden');

    if (aborted) {
        resetChallengeLobby();
        return;
    }

    const prevBest = loadChallengeBest();
    if (chalState.score > prevBest) {
        localStorage.setItem(CHALLENGE_BEST_KEY, String(chalState.score));
    }
    loadChallengeBest();

    const rate = chalState.queue.length ? chalState.completedCount / chalState.queue.length : 0;
    const rank = rate >= 0.85 ? 'Speed Stenographer' : rate >= 0.6 ? 'Steady Transcriber' : 'Steno Scout';

    document.getElementById('chal-rank-badge').textContent = rank;
    document.getElementById('chal-final-score').textContent = String(chalState.score);
    document.getElementById('chal-final-correct').textContent = `${chalState.completedCount}/${chalState.queue.length}`;
    document.getElementById('chal-final-streak').textContent = String(chalState.bestStreak);

    const list = document.getElementById('chal-review-list');
    if (list) {
        list.innerHTML = chalState.history.map(item => `
            <div class="flex items-center justify-between gap-3 bg-slate-800/80 px-3.5 py-2 rounded-lg">
                <span class="font-bold text-white shrink-0">${item.label}</span>
                <span class="truncate ${item.completed ? 'text-emerald-400' : 'text-amber-300'}">
                    ${item.completed ? '✓ Completed' : item.draft}
                </span>
            </div>
        `).join('');
    }

    document.getElementById('chal-summary')?.classList.remove('hidden');
}

function resetChallengeLobby() {
    clearInterval(chalState.timerId);
    chalState.active = false;
    document.getElementById('chal-arena')?.classList.add('hidden');
    document.getElementById('chal-summary')?.classList.add('hidden');
    document.getElementById('chal-lobby')?.classList.remove('hidden');
    loadChallengeBest();
}

function toggleChallengeImageZoom() {
    const img = document.getElementById('chal-image');
    if (!img) return;
    const zoomed = img.dataset.zoomed === 'true';
    img.dataset.zoomed = String(!zoomed);

    img.classList.toggle('max-w-3xl', zoomed);
    img.classList.toggle('max-h-[420px]', zoomed);
    img.classList.toggle('max-w-none', !zoomed);
    img.classList.toggle('w-[150%]', !zoomed);
    img.classList.toggle('max-h-none', !zoomed);
    img.classList.toggle('cursor-zoom-in', zoomed);
    img.classList.toggle('cursor-zoom-out', !zoomed);
}