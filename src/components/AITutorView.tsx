import React, { useState } from 'react';
import { BookOpen, Info, Send, ShieldCheck } from 'lucide-react';
import type { Dictionary } from '../i18n/translations';
import type { Language } from '../types/study';

interface AITutorViewProps {
  t: Dictionary;
  language: Language;
}

interface ChatMessage {
  id: string;
  sender: 'student' | 'guide';
  text: string;
  topicTag?: string;
}

interface TopicGuideEntry {
  id: string;
  keywords: string[];
  subject: string;
  titleEn: string;
  titleHi: string;
  answerEn: string;
  answerHi: string;
}

const CBSE_LOCAL_TOPIC_GUIDES: TopicGuideEntry[] = [
  {
    id: 'guide-lens',
    keywords: ['lens', 'convex', 'focal', 'refraction', 'light', 'उत्तल', 'फोकस', 'लेंस'],
    subject: 'Science (086)',
    titleEn: 'Convex Lens Formula & Image Formation',
    titleHi: 'उत्तल लेंस सूत्र और प्रतिबिंब निर्माण',
    answerEn:
      'Thin Lens Formula: 1/f = 1/v − 1/u, Magnification m = v/u, Power P = 1/f (in metres).\n\nKey Board Exam Rules:\n1. Object distance u is always negative (object placed to the left of optical centre O).\n2. Convex lens has positive focal length (+f); concave lens has negative focal length (−f).\n3. When the object is at 2F₁, a real, inverted, same-size image forms at 2F₂.\n4. Practice interactively in Study → Practical Lab (Convex Lens Lab) or Physics Lab.',
    answerHi:
      'लेंस सूत्र: 1/f = 1/v − 1/u, आवर्धन m = v/u, क्षमता P = 1/f (मीटर में)।\n\nमुख्य बोर्ड नियम:\n1. बिंब की दूरी u सदैव ऋणात्मक होती है।\n2. उत्तल लेंस की फोकस दूरी धनात्मक (+f) तथा अवतल लेंस की ऋणात्मक (−f) होती है।\n3. बिंब 2F₁ पर होने पर वास्तविक, उल्टा और समान आकार का प्रतिबिंब 2F₂ पर बनता है।',
  },
  {
    id: 'guide-quadratic',
    keywords: ['quadratic', 'discriminant', 'roots', 'formula', 'द्विघात', 'मूल', 'विविक्तकर'],
    subject: 'Mathematics Standard (041)',
    titleEn: 'Quadratic Equations & Nature of Roots',
    titleHi: 'द्विघात समीकरण और मूलों की प्रकृति',
    answerEn:
      'For ax² + bx + c = 0 (a ≠ 0), Discriminant D = b² − 4ac.\n• D > 0: Two distinct real roots, x = (−b ± √D) / 2a.\n• D = 0: Two equal real roots, x = −b / 2a.\n• D < 0: No real roots.\n\nWorked Example: For 2x² − 4x + 3 = 0, D = (−4)² − 4(2)(3) = 16 − 24 = −8 < 0 ⇒ No real roots.',
    answerHi:
      'समीकरण ax² + bx + c = 0 (a ≠ 0) के लिए विविक्तकर D = b² − 4ac होता है।\n• D > 0: दो भिन्न वास्तविक मूल।\n• D = 0: दो बराबर वास्तविक मूल (x = −b / 2a)।\n• D < 0: कोई वास्तविक मूल नहीं।',
  },
  {
    id: 'guide-ohm',
    keywords: ['ohm', 'current', 'voltage', 'resistance', 'circuit', 'series', 'parallel', 'ओम', 'प्रतिरोध', 'विद्युत'],
    subject: 'Science (086)',
    titleEn: 'Ohm’s Law & Series/Parallel Circuits',
    titleHi: 'ओम का नियम तथा श्रेणी/पार्श्व परिपथ',
    answerEn:
      'Ohm’s Law: At constant temperature, V = I × R (slope of V–I graph gives resistance R).\n• Series: Rₛ = R₁ + R₂ (same current through all resistors).\n• Parallel: 1/Rₚ = 1/R₁ + 1/R₂ (same potential difference across each branch; Rₚ is always smaller than the smallest branch resistance).\nExplore both live in Study → Physics Lab.',
    answerHi:
      'ओम का नियम: स्थिर ताप पर V = I × R (V–I ग्राफ़ का ढाल प्रतिरोध R दर्शाता है)।\n• श्रेणीक्रम: Rₛ = R₁ + R₂ (समान विद्युत धारा)।\n• पार्श्वक्रम: 1/Rₚ = 1/R₁ + 1/R₂ (समान विभवांतर)।',
  },
  {
    id: 'guide-nationalism',
    keywords: ['nationalism', 'dandi', 'gandhi', 'satyagraha', 'history', 'राष्ट्रवाद', 'दांडी', 'गांधी'],
    subject: 'Social Science (087)',
    titleEn: 'Nationalism in India — Key Board Timeline',
    titleHi: 'भारत में राष्ट्रवाद — मुख्य बोर्ड समयरेखा',
    answerEn:
      'High-yield CBSE Board Exam dates & map locations:\n• 1917: Champaran (Bihar) & Kheda (Gujarat) Satyagrahas\n• 1918: Ahmedabad Cotton Mill Workers Satyagraha\n• 13 April 1919: Jallianwala Bagh Massacre (Amritsar)\n• 1920–22: Non-Cooperation Movement (withdrawn after Chauri Chaura)\n• 12 March – 6 April 1930: Salt March from Sabarmati to Dandi (Civil Disobedience Movement).',
    answerHi:
      'बोर्ड परीक्षा हेतु महत्वपूर्ण तिथियाँ:\n• 1917: चंपारण (बिहार) और खेड़ा (गुजरात) सत्याग्रह\n• 13 अप्रैल 1919: जलियाँवाला बाग हत्याकांड (अमृतसर)\n• 1920–22: असहयोग आंदोलन\n• 12 मार्च – 6 अप्रैल 1930: दांडी नमक यात्रा (सविनय अवज्ञा आंदोलन)।',
  },
  {
    id: 'guide-surdas',
    keywords: ['surdas', 'hindi', 'pad', 'gopi', 'उद्धव', 'सूरदास', 'पद', 'गोपियाँ'],
    subject: 'Hindi Course A (002)',
    titleEn: 'Surdas ke Pad — Key Exam Points',
    titleHi: 'सूरदास के पद — परीक्षा के मुख्य बिंदु',
    answerEn:
      'In Kshitij Part-2 Chapter 1 (Surdas ke Pad):\n• The Gopis address Uddhav ironically as "Bada-bhagi" (very fortunate) because despite staying near Krishna, he remains untouched by love—like a lotus leaf in water.\n• They compare Krishna to the "Haril bird’s twig" and Uddhav’s yoga message to a "bitter cucumber" (कड़वी ककड़ी).',
    answerHi:
      'क्षितिज भाग-2 (सूरदास के पद):\n• गोपियाँ उद्धव पर व्यंग्य करते हुए उन्हें ‘बड़भागी’ कहती हैं क्योंकि कृष्ण के समीप रहकर भी वे प्रेम-बंधन से अछूते हैं (जल में कमल के पत्ते की भाँति)।\n• उन्होंने श्रीकृष्ण को ‘हारिल की लकड़ी’ और योग संदेश को ‘कड़वी ककड़ी’ के समान बताया है।',
  },
  {
    id: 'guide-english',
    keywords: ['lencho', 'mandela', 'bholi', 'english', 'letter', 'fire', 'ice'],
    subject: 'English (184)',
    titleEn: 'First Flight — Long Answer Strategy',
    titleHi: 'अंग्रेज़ी (First Flight) — दीर्घ उत्तर लेखन रणनीति',
    answerEn:
      'For 6-mark CBSE competency-based literature answers (100–120 words):\n1. Open with a 1-sentence thesis naming the author and chapter.\n2. Cite two concrete textual incidents (e.g., Lencho’s irony calling helpful post office staff "a bunch of crooks", or Mandela’s insight that courage is triumph over fear).\n3. Conclude by connecting the theme to the prompt’s value or human insight.',
    answerHi:
      '6 अंकों के दीर्घ उत्तर (100–120 शब्द) के लिए:\n1. लेखक और पाठ के नाम के साथ मुख्य विचार लिखें।\n2. पाठ से दो ठोस उदाहरण प्रस्तुत करें।\n3. अंत में प्रश्न के मूल संदेश से उत्तर को जोड़ें।',
  },
];

export const AITutorView: React.FC<AITutorViewProps> = ({ t, language }) => {
  const [tutorLang, setTutorLang] = useState<Language>(language);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'guide',
      topicTag: 'Offline Study Guide',
      text:
        language === 'hi'
          ? 'नमस्ते! यह ऑफ़लाइन CBSE कक्षा 10 स्थानीय अध्ययन गाइड है। कोई भी बाहरी AI मॉडल जुड़ा नहीं है। नीचे दिए गए विषय चुनें या प्रश्न लिखकर सत्यापित व्याख्या पढ़ें।'
          : 'Hello! This is the offline CBSE Class 10 local study guide. No external AI API is connected. Pick any verified CBSE topic below or ask a question to read worked explanations.',
    },
  ]);

  const answerFromLocalGuide = (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    const matched = CBSE_LOCAL_TOPIC_GUIDES.find((entry) =>
      entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'student',
      text: trimmed,
    };

    const replyMsg: ChatMessage = matched
      ? {
          id: `g-${Date.now() + 1}`,
          sender: 'guide',
          topicTag: `${matched.subject} · Verified Offline Guide`,
          text: tutorLang === 'hi' ? matched.answerHi : matched.answerEn,
        }
      : {
          id: `g-${Date.now() + 1}`,
          sender: 'guide',
          topicTag: 'Offline Mode Notice',
          text:
            tutorLang === 'hi'
              ? 'यह स्क्रीन ऑफ़लाइन स्थानीय गाइड मोड में कार्य कर रही है (कोई बाहरी AI API सक्रिय नहीं है)। कृपया ऊपर दिए गए त्वरित विषय कार्ड चुनें (जैसे उत्तल लेंस, द्विघात समीकरण, ओम का नियम, भारत में राष्ट्रवाद, सूरदास के पद) या Study → Library में सूत्र व परिभाषाएँ देखें।'
              : 'This screen runs in Offline Local Guide Mode (no external AI API is connected). Try asking about Convex Lens, Quadratic Equations, Ohm’s Law, Nationalism in India, Surdas ke Pad, or English Long Answers — or browse Study → Library for formulas & definitions.',
        };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput('');
  };

  return (
    <div className="space-y-4">
      {/* Explicit Honest Offline/No-External-AI Banner */}
      <div
        data-testid="ai-tutor-offline-banner"
        className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex items-start gap-3"
      >
        <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {t.tutorPlaceholderBannerTitle}
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            {t.tutorPlaceholderBannerBody}
          </p>
        </div>
      </div>

      {/* Controls & Quick Topic Guides */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.tutorTitle}
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setTutorLang('en')}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                tutorLang === 'en' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setTutorLang('hi')}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                tutorLang === 'hi' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            CBSE Class 10 Topic-Based Worked Guides (Tap to open explanation):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {CBSE_LOCAL_TOPIC_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() =>
                  answerFromLocalGuide(tutorLang === 'hi' ? guide.titleHi : guide.titleEn)
                }
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 p-3 transition-colors"
              >
                <p className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                  {guide.subject}
                </p>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {tutorLang === 'hi' ? guide.titleHi : guide.titleEn}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'student'
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.topicTag && (
                  <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 mb-1 flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    {msg.topicTag}
                  </p>
                )}
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            answerFromLocalGuide(input);
          }}
          className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.tutorInputPlaceholder}
            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-sm font-medium"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t.send}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
