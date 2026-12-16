// إضافة خفيفة لسماع نطق الطفل وتمييز الصح والخطأ بدقة داخل اللعبة
(function () {
  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u065F]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .trim()
      .toLowerCase();
  }

  function showVerdict(ok, word) {
    const box = document.getElementById('verdict-box');
    const card = document.getElementById('speak-card');
    if (!box || !card) return;
    card.classList.remove('correct', 'wrong');
    if (ok) {
      card.classList.add('correct');
      box.innerHTML = `<div class="verdict-badge ok">✅ نطق صحيح: ${word}</div>`;
      if (typeof playSoundEffect === 'function') playSoundEffect('success');
      if (typeof launchConfetti === 'function') launchConfetti();
      if (typeof addStars === 'function') addStars(5);
      const praise = typeof i18n !== 'undefined' && typeof getDisplayName === 'function'
        ? i18n[state.lang].bravo(getDisplayName())
        : 'أحسنت!';
      document.getElementById('banner-title').textContent = `🌟 ${praise}`;
      if (typeof speakText === 'function') speakText(praise, () => setTimeout(startSpeakRound, 800));
    } else {
      card.classList.add('wrong');
      box.innerHTML = `<div class="verdict-badge bad">❌ نطق غير صحيح، حاول مرة أخرى</div>`;
      if (typeof playSoundEffect === 'function') playSoundEffect('wrong');
      if (typeof speakText === 'function') speakText(i18n[state.lang].tryAgain);
      setTimeout(() => card.classList.remove('wrong'), 500);
    }
  }

  window.startSpeechRecognition = function () {
    const t = i18n[state.lang];
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fb = document.getElementById('heard-feedback');
    const btn = document.getElementById('mic-btn');
    if (!SR) {
      if (fb) fb.textContent = t.noMicSupport;
      return;
    }
    const rec = new SR();
    rec.lang = t.voice;
    rec.maxAlternatives = 4;
    if (btn) btn.classList.add('mic-listening');
    if (fb) fb.textContent = t.listening;

    rec.onresult = (e) => {
      if (btn) btn.classList.remove('mic-listening');
      const spoken = e.results[0][0].transcript;
      const target = state.speakTarget[state.lang] || state.speakTarget.ar;
      if (fb) fb.textContent = `🗣️ "${spoken}"`;
      const ok = norm(spoken).includes(norm(target)) || norm(target).includes(norm(spoken));
      showVerdict(ok, spoken);
    };

    rec.onerror = () => {
      if (btn) btn.classList.remove('mic-listening');
      if (fb) fb.textContent = t.tryAgain;
      showVerdict(false, '');
    };

    rec.onend = () => {
      if (btn) btn.classList.remove('mic-listening');
    };

    rec.start();
  };
})();