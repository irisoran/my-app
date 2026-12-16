// وحدة مستقلة لتقييم نطق الأطفال والتعرف على الكلمات الصوتية (SpeechEvaluator)
const SpeechEvaluator = (function () {
  // توحيد النص العربي لتسهيل مطابقة نطق الطفل مع الكلمة المستهدفة
  function normalizeArabicText(text) {
    return (text || '')
      .replace(/[\u064B-\u065F\u0670]/g, '') // إزالة التشكيل والحركات
      .replace(/[أإآ]/g, 'ا') // توحيد الهمزات على الألف
      .replace(/ة/g, 'ه') // توحيد التاء المربوطة والهاء
      .replace(/ى/g, 'ي') // توحيد الألف المقصورة والياء
      .replace(/[^\u0621-\u064A\s0-9]/g, '') // إزالة الرموز غير الحروف والأرقام
      .trim()
      .toLowerCase();
  }

  // حساب نسبة التشابه بين الكلمة المنطوقة والكلمة المطلوبة
  function calculateSimilarity(spoken, target) {
    const a = normalizeArabicText(spoken);
    const b = normalizeArabicText(target);
    if (!a || !b) return 0;
    if (a === b || a.includes(b) || b.includes(a)) return 1;

    const wordsA = a.split(/\s+/);
    const wordsB = b.split(/\s+/);
    const matched = wordsB.filter((w) => wordsA.includes(w)).length;
    return wordsB.length > 0 ? matched / wordsB.length : 0;
  }

  // بدء الاستماع عبر ميكروفون المتصفح وإرجاع النتيجة عبر callback
  function listen({ lang = 'ar-SA', targetWord = '', onStart, onResult, onError, onEnd }) {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      if (typeof onError === 'function') {
        onError('unsupported', 'متصفحك لا يدعم التعرف المباشر على الصوت.');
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