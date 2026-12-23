export const STRINGS = {
  en: { today: 'Today', map: 'Pakistan Map', ask: 'Ask SAANS', insights: 'Insights', activity: 'Activity', settings: 'Settings', about: 'About', changeDetails: 'Change details', riskScore: 'Your Health Risk Score', protection: 'Protection Guide', bestTime: 'Best Time To Go Out', madeForYou: 'Made for you', listen: 'Listen', stop: 'Stop', share: 'Share', retry: 'Retry', compare: 'Compare Cities' },
  ur: { today: 'آج', map: 'پاکستان نقشہ', ask: 'سانس سے پوچھیں', insights: 'معلومات', activity: 'سرگرمی', settings: 'ترتیبات', about: 'تعارف', changeDetails: 'تفصیل بدلیں', riskScore: 'آپ کا صحت خطرہ اسکور', protection: 'حفاظتی رہنمائی', bestTime: 'باہر جانے کا بہترین وقت', madeForYou: 'آپ کے لیے', listen: 'سنیں', stop: 'روکیں', share: 'شیئر کریں', retry: 'دوبارہ کوشش', compare: 'شہروں کا موازنہ' },
}
export const t = (lang, key) => STRINGS[lang]?.[key] || STRINGS.en[key] || key
