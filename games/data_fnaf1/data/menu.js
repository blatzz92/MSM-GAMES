// --- UYARI EKRANI (DISCLAIMER) VE ANA MENÜ YÖNETİMİ ---

// HTML içeriğine uyarı ekranını dinamik olarak eklemiyorsan, 
// HTML'e eklediğin elementleri buradan kontrol ediyoruz:
document.addEventListener("DOMContentLoaded", () => {
    // Eğer HTML tarafında disclaimer-screen yoksa otomatik oluşturur, varsa seçer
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
    const startScreen = document.getElementById('start-screen');
    const endScreen = document.getElementById('end-screen');
    const endTitle = document.getElementById('end-title');
    const endDesc = document.getElementById('end-desc');
    const btnStartGame = document.getElementById('btn-start-game');
    const btnRestartGame = document.getElementById('btn-restart-game');

    // Oyun açıldığında 2 saniye bekleyip EVET tuşunu görünür ve tıklanabilir yap
    setTimeout(() => {
        if (btnDisclaimerYes) {
            btnDisclaimerYes.classList.remove('opacity-0', 'pointer-events-none');
            btnDisclaimerYes.classList.add('opacity-100', 'pointer-events-auto');
        }
    }, 2000);

    // EVET tuşuna basıldığında uyarı ekranını kapatıp Ana Menü'ye tam geçiş yap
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

    if (btnStartGame) {
        btnStartGame.addEventListener('click', () => {
            if (typeof sounds !== 'undefined') sounds.playClick();
            if (startScreen) startScreen.classList.add('hidden');
            if (typeof startGameLoop === 'function') {
                startGameLoop();
            }
        });
    }

    if (btnRestartGame) {
        btnRestartGame.addEventListener('click', () => {
            if (typeof sounds !== 'undefined') sounds.playClick();
            if (endScreen) endScreen.classList.add('hidden');
            if (typeof startGameLoop === 'function') {
                startGameLoop();
            }
        });
    }

    // Global erişim için fonksiyonu tanımla
    window.showEndScreen = function(isWin, message) {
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
    };
});