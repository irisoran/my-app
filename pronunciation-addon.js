// إضافة متكاملة لربط الاستماع الصوتي وتقييم نطق الطفل مع واجهة اللعبة
(function () {
  function setMicActive(active) {
    const btn = document.getElementById('mic-action-btn');
    if (!btn) return;
    btn.classList.toggle('mic-listening', Boolean(active));
  }

  function presentEvaluationResult(result) {
    const bridge = window.gameBridge;
    const spokenClean = (result && result.spoken ? result.spoken : '').trim();
    const targetWord = result && result.target ? result.target : '';

    if (result && result.isCorrect) {
      const msg = spokenClean
        ? `نطق صحيح (${Math.round((result.score || 1) * 100)}%): "${spokenClean}"`
        : `نطق صحيح للكلمة "${targetWord}"`;
      if (bridge && typeof bridge.showVerdict === 'function') {
        bridge.showVerdict(true, msg);
      }
      if (bridge && typeof bridge.speakArabic === 'function') {
        bridge.speakArabic(`أحسنت يا بطل! نطق صحيح لـ ${targetWord}`);
      }
    } else {
      const msg = spokenClean
        ? `سمعت "${spokenClean}" — حاول نطق "${targetWord}" بوضوح`
        : `لم ألتقط نطقًا واضحًا، حاول نطق "${targetWord}" مرة أخرى`;
      if (bridge && typeof bridge.showVerdict === 'function') {
        bridge.showVerdict(false, msg);
      }
      if (bridge && typeof bridge.speakArabic === 'function') {
        bridge.speakArabic(`حاول مرة أخرى، الكلمة هي ${targetWord}`);
      }
    }
  }

  window.startChildPronunciation = function (explicitTarget) {
    const bridge = window.gameBridge;
    const targetWord =
      explicitTarget ||
      (bridge && typeof bridge.getCurrentTarget === 'function' ? bridge.getCurrentTarget() : '');

    if (!window.SpeechEvaluator || typeof window.SpeechEvaluator.listen !== 'function') {
      if (bridge && typeof bridge.showVerdict === 'function') {
        bridge.showVerdict(false, 'محرك تقييم النطق غير محمّل بعد.');
      }
      return;
    }

    window.SpeechEvaluator.listen({
      lang: 'ar-SA',
      targetWord,
      onStart: () => {
        setMicActive(true);
        if (bridge && typeof bridge.setFeedbackHtml === 'function') {
          bridge.setFeedbackHtml(
            `<span class="text-sky-600 dark:text-sky-300 font-black">🎙️ أستمع الآن إلى نطق "${targetWord}"...</span>`
          );
        }
      },
      onResult: (res) => {
        setMicActive(false);
        presentEvaluationResult(res);
      },
      onError: (_code, errMsg) => {
        setMicActive(false);
        if (bridge && typeof bridge.showVerdict === 'function') {
          bridge.showVerdict(false, `${errMsg} — يمكنك استخدام أزرار التقييم المباشر.`);
        }
      },
      onEnd: () => {
        setMicActive(false);
      }
    });
  };
})();