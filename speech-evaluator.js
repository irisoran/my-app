// وحدة مستقلة لتقييم نطق الأطفال وحساب التشابه الصوتي (SpeechEvaluator)
const SpeechEvaluator = (function () {
  // توحيد النص العربي وإزالة التشكيل والرموز الزائدة
  function normalizeArabicText(text) {
    return (text || '')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[^\u0621-\u064A\s0-9]/g, '')
      .trim()
      .toLowerCase();
  }

  // حساب تشابه الأحرف والكلمات بين نطق الطفل والكلمة المطلوبة
  function calculateSimilarity(spoken, target) {
    const a = normalizeArabicText(spoken);
    const b = normalizeArabicText(target);
    if (!a || !b) return 0;
    if (a === b || a.includes(b) || b.includes(a)) return 1;

    const wordsA = a.split(/\s+/).filter(Boolean);
    const wordsB = b.split(/\s+/).filter(Boolean);
    if (wordsB.length === 0) return 0;

    const matchedWords = wordsB.filter((w) => wordsA.includes(w)).length;
    const wordScore = matchedWords / wordsB.length;

    const charsA = new Set(a.replace(/\s+/g, '').split(''));
    const charsB = b.replace(/\s+/g, '').split('');
    if (charsB.length === 0) return wordScore;

    const matchedChars = charsB.filter((ch) => charsA.has(ch)).length;
    const charScore = matchedChars / charsB.length;

    return Math.max(wordScore, charScore * 0.85);
  }

  // بدء الاستماع عبر ميكروفون المتصفح وإرجاع التقييم المفصل
  function listen({ lang = 'ar-SA', targetWord = '', onStart, onResult, onError, onEnd }) {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      if (typeof onError === 'function') {
        onError('unsupported', 'الميكروفون غير مدعوم في هذا المتصفح.');
      }
      return null;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      recognition.onstart = () => {
        if (typeof onStart === 'function') onStart();
      };

      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        const score = calculateSimilarity(transcript, targetWord);
        const isCorrect = score >= 0.6;
        if (typeof onResult === 'function') {
          onResult({
            spoken: transcript,
            target: targetWord,
            isCorrect,
            score
          });
        }
      };

      recognition.onerror = (event) => {
        if (typeof onError === 'function') {
          onError(event?.error || 'error', 'تعذر التقاط الصوت، حاول مرة أخرى.');
        }
      };

      recognition.onend = () => {
        if (typeof onEnd === 'function') onEnd();
      };

      recognition.start();
      return recognition;
    } catch (err) {
      if (typeof onError === 'function') {
        onError('exception', 'حدث خطأ أثناء تشغيل الميكروفون.');
      }
      return null;
    }
  }

  return {
    normalizeArabicText,
    calculateSimilarity,
    listen
  };
})();