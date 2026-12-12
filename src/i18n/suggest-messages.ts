import type { Locale } from '@/lib/i18n'

/**
 * 语言建议条的文案。
 *
 * 建议条永远用**目标语言**书写：能读懂这句话的人，才用得上这个入口。
 * 但它要在任意语言的页面上展示「另一个语言」的句子，所以不能只靠当前语种的字典，
 * 否则 11 语全文又会被打回公共 chunk；这里单独维护 11 语各三条，客户端整表下发（约 1KB）。
 */
export const SUGGEST_MESSAGES = {
  zh: {
    prompt: '本站提供简体中文版本。',
    action: '切换到简体中文',
    dismiss: '关闭语言切换提示'
  },
  en: {
    prompt: 'This page is also available in English.',
    action: 'Switch to English',
    dismiss: 'Dismiss language suggestion'
  },
  'zh-hant': {
    prompt: '本站提供繁體中文版本。',
    action: '切換到繁體中文',
    dismiss: '關閉語言切換提示'
  },
  ko: {
    prompt: '이 페이지는 한국어로도 이용할 수 있어요.',
    action: '한국어로 전환',
    dismiss: '언어 추천 닫기'
  },
  ru: {
    prompt: 'Эта страница также доступна на русском языке.',
    action: 'Перейти на русский',
    dismiss: 'Закрыть подсказку о языке'
  },
  id: {
    prompt: 'Halaman ini juga tersedia dalam bahasa Indonesia.',
    action: 'Ganti ke Bahasa Indonesia',
    dismiss: 'Tutup saran bahasa'
  },
  tr: {
    prompt: 'Bu sayfanın Türkçe sürümü de mevcut.',
    action: 'Türkçeye geç',
    dismiss: 'Dil önerisini kapat'
  },
  pt: {
    prompt: 'Esta página também está disponível em português.',
    action: 'Mudar para português',
    dismiss: 'Dispensar sugestão de idioma'
  },
  vi: {
    prompt: 'Trang này cũng có bản tiếng Việt.',
    action: 'Chuyển sang tiếng Việt',
    dismiss: 'Đóng gợi ý ngôn ngữ'
  },
  es: {
    prompt: 'Esta página también está disponible en español.',
    action: 'Cambiar a español',
    dismiss: 'Descartar sugerencia de idioma'
  },
  ar: {
    prompt: 'هذه الصفحة متوفرة أيضاً بالعربية.',
    action: 'الانتقال إلى العربية',
    dismiss: 'إغلاق اقتراح اللغة'
  }
} satisfies Record<Locale, { prompt: string; action: string; dismiss: string }>
