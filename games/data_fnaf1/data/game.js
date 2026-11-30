// --- FIVE NIGHTS AT NIGHTSHIFT - OYUN MANTIĞI VE ANA MENÜ ENTEGRASYONU ---

// Oyun Durumları ve Değişkenler
const GAME_STATES = { MENU: 0, PLAYING: 1, GAMEOVER: 2, WIN: 3 };
let currentState = GAME_STATES.MENU;

let canvas = document.getElementById('gameCanvas');
let ctx = canvas.getContext('2d');

let leftDoor = false;
let rightDoor = false;
let leftLight = false;
let rightLight = false;
let camOpen = false;
let currentCam = 1;

let power = 100;
let powerUsage = 1;
let timeHour = 0;
let secondTimer = 0;
const SECONDS_PER_HOUR = 30;

const animatronics = {
    beary: { name: 'Beary', location: 1, timer: 0, interval: 14, attackStage: 0 },
    bunny: { name: 'Bunny', location: 1, timer: 0, interval: 9, attackStage: 0 },
    fox: { name: 'Fox', location: 3, timer: 0, interval: 12, state: 0 }
};

const camNames = {
    1: "CAM 1 - Sahne",
    2: "CAM 2 - Yemek Hall",
    3: "CAM 3 - Korsan Koyu",
    4: "CAM 4 - Sol Koridor",
    5: "CAM 5 - Sağ Koridor",
    6: "CAM 6 - Mutfak"
};

let lastTime = 0;
let jumpscareAnimId = null;

// UI Elemanları
const btnLeftDoor = document.getElementById('btn-left-door');
const btnLeftLight = document.getElementById('btn-left-light');
const btnRightDoor = document.getElementById('btn-right-door');
const btnRightLight = document.getElementById('btn-right-light');
const btnToggleCam = document.getElementById('btn-toggle-cam');
const btnReturnMenu = document.getElementById('btn-return-menu');
const camOverlay = document.getElementById('camera-overlay');
const txtLeftDoor = document.getElementById('txt-left-door');
const txtLeftLight = document.getElementById('txt-left-light');
const txtRightDoor = document.getElementById('txt-right-door');
const txtRightLight = document.getElementById('txt-right-light');
const powerText = document.getElementById('power-text');
const clockText = document.getElementById('clock-text');
const usageBarsContainer = document.getElementById('usage-bars');
const camNameDisplay = document.getElementById('cam-name-display');

// Menü ve Uyarı Ekranı Elementleri
const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const endTitle = document.getElementById('end-title');
const endDesc = document.getElementById('end-desc');
const btnStartGame = document.getElementById('btn-start-game');
const btnRestartGame = document.getElementById('btn-restart-game');

// --- UYARI EKRANI (DISCLAIMER) VE MENÜ BAŞLANGICI ---
document.addEventListener("DOMContentLoaded", () => {
    let disclaimerScreen = document.getElementById('disclaimer-screen');
    
    if (!disclaimerScreen) {
        disclaimerScreen = document.createElement('div');
        disclaimerScreen.id = 'disclaimer-screen';
        disclaimerScreen.className = 'fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-700';
        disclaimerScreen.innerHTML = `
            <div class="max-w-lg bg-neutral-900 border-2 border-neutral-700 p-8 rounded-xl shadow-2xl">
                <h2 class="text-3xl font-bold text-yellow-500 mb-4 tracking-wider">⚠️ DİKKAT</h2>
                <p class="text-lg text-neutral-300 mb-6 leading-relaxed">
                    En iyi deneyim için <strong class="text-white">kulaklık kullanmanız</strong> tavsiye edilir. Oyun içerisinde ani ve rahatsız edici flaş ışıkları / görsel efektler bulunmaktadır.
                </p>
                <button id="btn-disclaimer-yes" class="opacity-0 pointer-events-none bg-red-700 hover:bg-red-600 text-white font-bold text-xl px-8 py-3 rounded-lg shadow-lg border border-red-500 transition duration-500">
                    EVET
                </button>
            </div>
        `;
        document.body.appendChild(disclaimerScreen);
    }

    const btnDisclaimerYes = document.getElementById('btn-disclaimer-yes');

    // 2 saniye sonra EVET tuşunu aktif et
    setTimeout(() => {
        if (btnDisclaimerYes) {
            btnDisclaimerYes.classList.remove('opacity-0', 'pointer-events-none');
            btnDisclaimerYes.classList.add('opacity-100', 'pointer-events-auto');
        }
    }, 2000);

    if (btnDisclaimerYes) {
        btnDisclaimerYes.addEventListener('click', () => {
            if (typeof sounds !== 'undefined') {
                sounds.init();
                sounds.playClick();
            }
            disclaimerScreen.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => {
                disclaimerScreen.style.display = 'none';
            }, 700);
        });
    }
});

// Menü Butonları Dinleyicileri
if (btnStartGame) {
    btnStartGame.addEventListener('click', () => {
        if (typeof sounds !== 'undefined') sounds.playClick();
        if (startScreen) startScreen.classList.add('hidden');
        startGameLoop();
    });
}

if (btnRestartGame) {
    btnRestartGame.addEventListener('click', () => {
        if (typeof sounds !== 'undefined') sounds.playClick();
        if (endScreen) endScreen.classList.add('hidden');
        startGameLoop();
    });
}

// Oyun İçi Kontrol Butonları
if (btnLeftDoor) {
    btnLeftDoor.addEventListener('click', () => {
        if (power <= 0 || camOpen) return;
        leftDoor = !leftDoor;
        txtLeftDoor.innerText = leftDoor ? "KAPALI" : "AÇIK";
        btnLeftDoor.classList.toggle('bg-red-700', leftDoor);
        sounds.playDoor();
        updatePowerUsage();
    });
}

if (btnRightDoor) {
    btnRightDoor.addEventListener('click', () => {
        if (power <= 0 || camOpen) return;
        rightDoor = !rightDoor;
        txtRightDoor.innerText = rightDoor ? "KAPALI" : "AÇIK";
        btnRightDoor.classList.toggle('bg-red-700', rightDoor);
        sounds.playDoor();
        updatePowerUsage();
    });
}

if (btnLeftLight) {
    btnLeftLight.addEventListener('click', () => {
        if (power <= 0 || camOpen) return;
        leftLight = !leftLight;
        txtLeftLight.innerText = leftLight ? "AÇIK" : "KAPALI";
        btnLeftLight.classList.toggle('bg-amber-600', leftLight);
        sounds.playLight();
        updatePowerUsage();
    });
}

if (btnRightLight) {
    btnRightLight.addEventListener('click', () => {
        if (power <= 0 || camOpen) return;
        rightLight = !rightLight;
        txtRightLight.innerText = rightLight ? "AÇIK" : "KAPALI";
        btnRightLight.classList.toggle('bg-amber-600', rightLight);
        sounds.playLight();
        updatePowerUsage();
    });
}

if (btnToggleCam) {
    btnToggleCam.addEventListener('click', () => {
        if (power <= 0) return;
        camOpen = !camOpen;
        camOverlay.classList.toggle('hidden', !camOpen);
        sounds.playStatic(0.15);
        updatePowerUsage();
    });
}

// Ana Menüye Dönüş Butonu
if (btnReturnMenu) {
    btnReturnMenu.addEventListener('click', () => {
        if (typeof sounds !== 'undefined') sounds.playClick();
        currentState = GAME_STATES.MENU;
        camOpen = false;
        if (camOverlay) camOverlay.classList.add('hidden');
        
        const jsOverlay = document.getElementById('jumpscare-overlay');
        if (jsOverlay) jsOverlay.classList.add('hidden');
        
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) gameContainer.classList.remove('shake-intense');

        if (startScreen) {
            startScreen.classList.remove('hidden');
        }
    });
}

document.querySelectorAll('.cam-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const target = e.currentTarget;
        const camId = parseInt(target.dataset.cam);
        if (currentCam !== camId) {
            currentCam = camId;
            sounds.playStatic(0.1);
            camNameDisplay.innerText = camNames[camId];
            document.querySelectorAll('.cam-btn').forEach(b => {
                b.classList.remove('bg-blue-900/80', 'border-2', 'border-blue-400', 'text-white');
                b.classList.add('bg-neutral-800', 'border', 'border-neutral-600', 'text-neutral-300');
            });
            target.classList.remove('bg-neutral-800', 'border-neutral-600', 'text-neutral-300');
            target.classList.add('bg-blue-900/80', 'border-2', 'border-blue-400', 'text-white');
        }
    });
});

function updatePowerUsage() {
    powerUsage = 1;
    if (leftDoor) powerUsage++;
    if (rightDoor) powerUsage++;
    if (leftLight) powerUsage++;
    if (rightLight) powerUsage++;
    if (camOpen) powerUsage++;

    const bars = usageBarsContainer.children;
    for (let i = 0; i < 4; i++) {
        if (i < powerUsage) {
            bars[i].className = "w-3 h-5 rounded-sm " + (powerUsage > 3 ? "bg-red-500" : powerUsage > 2 ? "bg-yellow-500" : "bg-green-500");
        } else {
            bars[i].className = "w-3 h-5 bg-neutral-800 rounded-sm";
        }
    }
}

function startGameLoop() {
    power = 100;
    timeHour = 0;
    secondTimer = 0;
    leftDoor = false;
    rightDoor = false;
    leftLight = false;
    rightLight = false;
    camOpen = false;
    currentCam = 1;

    txtLeftDoor.innerText = "AÇIK";
    txtRightDoor.innerText = "AÇIK";
    txtLeftLight.innerText = "KAPALI";
    txtRightLight.innerText = "KAPALI";
    btnLeftDoor.classList.remove('bg-red-700');
    btnRightDoor.classList.remove('bg-red-700');
    btnLeftLight.classList.remove('bg-amber-600');
    btnRightLight.classList.remove('bg-amber-600');
    camOverlay.classList.add('hidden');

    animatronics.beary = { name: 'Beary', location: 1, timer: 0, interval: 12, attackStage: 0 };
    animatronics.bunny = { name: 'Bunny', location: 1, timer: 0, interval: 8, attackStage: 0 };
    animatronics.fox = { name: 'Fox', location: 3, timer: 0, interval: 10, state: 0 };

    updatePowerUsage();
    currentState = GAME_STATES.PLAYING;
}

function showEndScreen(isWin, message) {
    if (!endScreen || !endTitle || !endDesc) return;

    if (isWin) {
        endTitle.innerText = "SAAT 06:00!";
        endTitle.className = "text-6xl font-bold text-yellow-400 mb-4 tracking-widest animate-bounce";
        endDesc.innerText = "Tebrikler! Gece vardiyasını başarıyla tamamladın.";
        if (typeof sounds !== 'undefined') sounds.playWin();
    } else {
        endTitle.innerText = "OYNANDI";
        endTitle.className = "text-6xl font-bold text-red-600 mb-4 tracking-widest";
        endDesc.innerText = message;
    }

    endScreen.classList.remove('hidden');
    endScreen.classList.add('flex');
}

function updateAI(dt) {
    animatronics.beary.timer += dt;
    if (animatronics.beary.timer >= animatronics.beary.interval) {
        animatronics.beary.timer = 0;
        moveBeary();
    }

    animatronics.bunny.timer += dt;
    if (animatronics.bunny.timer >= animatronics.bunny.interval) {
        animatronics.bunny.timer = 0;
        moveBunny();
    }

    animatronics.fox.timer += dt;
    if (animatronics.fox.timer >= animatronics.fox.interval) {
        animatronics.fox.timer = 0;
        updateFox();
    }
}

function moveBeary() {
    const loc = animatronics.beary.location;
    if (loc === 1) animatronics.beary.location = 2;
    else if (loc === 2) animatronics.beary.location = 4;
    else if (loc === 4) {
        if (leftDoor) {
            animatronics.beary.location = 2;
        } else {
            triggerJumpscare('Beary');
        }
    }
}

function moveBunny() {
    const loc = animatronics.bunny.location;
    if (loc === 1) animatronics.bunny.location = 5;
    else if (loc === 5) {
        if (rightDoor) {
            animatronics.bunny.location = 1;
        } else {
            triggerJumpscare('Bunny');
        }
    }
}

function updateFox() {
    if (camOpen && currentCam === 3) return;

    if (animatronics.fox.state < 2) {
        animatronics.fox.state++;
    } else if (animatronics.fox.state === 2) {
        animatronics.fox.state = 3;
        setTimeout(() => {
            if (leftDoor) {
                sounds.playDoor();
                animatronics.fox.state = 0;
                power = Math.max(0, power - 5);
            } else {
                triggerJumpscare('Fox');
            }
        }, 2000);
    }
}

function triggerJumpscare(animatronicName) {
    if (currentState !== GAME_STATES.PLAYING) return;
    currentState = GAME_STATES.GAMEOVER;
    sounds.playJumpscare();

    const gameContainer = document.getElementById('game-container');
    gameContainer.classList.add('shake-intense');

    const jsOverlay = document.getElementById('jumpscare-overlay');
    const jsCanvas = document.getElementById('jumpscareCanvas');
    const jsCtx = jsCanvas.getContext('2d');
    jsOverlay.classList.remove('hidden');

    jsCanvas.width = window.innerWidth;
    jsCanvas.height = window.innerHeight;

    let frame = 0;
    function drawJumpscare() {
        if (frame > 45) {
            cancelAnimationFrame(jumpscareAnimId);
            gameContainer.classList.remove('shake-intense');
            jsOverlay.classList.add('hidden');
            showEndScreen(false, `${animatronicName} seni yakaladı!`);
            return;
        }

        if (frame % 2 === 0) {
            jsCtx.fillStyle = frame % 4 === 0 ? '#ff0000' : '#ffffff';
        } else {
            jsCtx.fillStyle = '#050000';
        }
        jsCtx.fillRect(0, 0, jsCanvas.width, jsCanvas.height);

        jsCtx.fillStyle = 'rgba(0, 255, 255, 0.4)';
        jsCtx.fillRect(0, Math.random() * jsCanvas.height, jsCanvas.width, Math.random() * 20);

        const cx = jsCanvas.width / 2 + (Math.random() * 40 - 20);
        const cy = jsCanvas.height / 2 + (Math.random() * 40 - 20);
        const scale = 1.2 + (frame / 8);

        jsCtx.save();
        jsCtx.translate(cx, cy);
        jsCtx.scale(scale, scale);

        jsCtx.fillStyle = animatronicName === 'Beary' ? '#3d2312' : animatronicName === 'Bunny' ? '#251b42' : '#5e150f';
        jsCtx.beginPath();
        jsCtx.arc(0, 0, 110, 0, Math.PI * 2);
        jsCtx.fill();

        jsCtx.fillStyle = '#000000';
        jsCtx.beginPath();
        jsCtx.arc(-40, -25, 32, 0, Math.PI * 2);
        jsCtx.arc(40, -25, 32, 0, Math.PI * 2);
        jsCtx.fill();

        jsCtx.fillStyle = frame % 3 === 0 ? '#ffff00' : '#ff0000';
        jsCtx.beginPath();
        jsCtx.arc(-40 + (Math.random() * 10 - 5), -25 + (Math.random() * 10 - 5), 10, 0, Math.PI * 2);
        jsCtx.arc(40 + (Math.random() * 10 - 5), -25 + (Math.random() * 10 - 5), 10, 0, Math.PI * 2);
        jsCtx.fill();

        jsCtx.fillStyle = '#050505';
        jsCtx.beginPath();
        jsCtx.ellipse(0, 45, 75, 45, 0, 0, Math.PI * 2);
        jsCtx.fill();

        jsCtx.fillStyle = '#eeeeee';
        for (let i = -60; i <= 60; i += 12) {
            jsCtx.beginPath();
            jsCtx.moveTo(i, 10);
            jsCtx.lineTo(i + 6, 28);
            jsCtx.lineTo(i + 12, 10);
            jsCtx.fill();

            jsCtx.beginPath();
            jsCtx.moveTo(i, 80);
            jsCtx.lineTo(i + 6, 60);
            jsCtx.lineTo(i + 12, 80);
            jsCtx.fill();
        }

        jsCtx.fillStyle = '#990000';
        jsCtx.fillRect(-20, 75, 5, 25);
        jsCtx.fillRect(15, 80, 6, 30);

        jsCtx.restore();

        frame++;
        jumpscareAnimId = requestAnimationFrame(drawJumpscare);
    }

    drawJumpscare();
}

function render() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (camOpen) {
        renderCameraFeed();
    } else {
        renderOffice();
    }
}

function renderOffice() {
    ctx.fillStyle = '#141416';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1f1f23';
    ctx.fillRect(240, 60, 800, 520);

    ctx.fillStyle = '#0f0f11';
    ctx.fillRect(300, 480, 680, 180);
    ctx.fillStyle = '#1a1a1c';
    ctx.fillRect(540, 400, 200, 80);

    ctx.fillStyle = leftLight ? '#775522' : '#040405';
    ctx.fillRect(0, 0, 240, 720);

    if (leftDoor) {
        ctx.fillStyle = '#2d2d30';
        ctx.fillRect(0, 0, 240, 720);
        ctx.fillStyle = '#1a1a1c';
        ctx.fillRect(15, 10, 210, 700);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(200, 360, 15, 15);
    }

    ctx.fillStyle = rightLight ? '#775522' : '#040405';
    ctx.fillRect(1040, 0, 240, 720);

    if (rightDoor) {
        ctx.fillStyle = '#2d2d30';
        ctx.fillRect(1040, 0, 240, 720);
        ctx.fillStyle = '#1a1a1c';
        ctx.fillRect(1055, 10, 210, 700);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(1065, 360, 15, 15);
    }

    if (leftLight && !leftDoor && animatronics.beary.location === 4) {
        drawAnimatronicSilhouette(120, 380, '#5c3a21', 'Beary');
    }
    if (rightLight && !rightDoor && animatronics.bunny.location === 5) {
        drawAnimatronicSilhouette(1160, 380, '#3b2f63', 'Bunny');
    }

    const fanAngle = (Date.now() / 40) % (Math.PI * 2);
    ctx.save();
    ctx.translate(640, 430);
    ctx.rotate(fanAngle);
    ctx.fillStyle = '#333';
    ctx.fillRect