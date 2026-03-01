// Default sample questions
const defaultQuestions = [
  {
    id: 1,
    question_en: "What is the capital of India?",
    question_hi: "भारत की राजधानी क्या है?",
    options_en: ["Mumbai", "New Delhi", "Kolkata", "Chennai"],
    options_hi: ["मुंबई", "नई दिल्ली", "कोलकाता", "चेन्नई"],
    correct: 1,
    prize: "₹100"
  },
  {
    id: 2,
    question_en: "Who wrote the Indian National Anthem?",
    question_hi: "भारतीय राष्ट्रगान किसने लिखा?",
    options_en: ["Rabindranath Tagore", "Bankim Chandra", "Mahatma Gandhi", "Jawaharlal Nehru"],
    options_hi: ["रवींद्रनाथ टैगोर", "बंकिम चंद्र", "महात्मा गांधी", "जवाहरलाल नेहरू"],
    correct: 0,
    prize: "₹100"
  },
  {
    id: 3,
    question_en: "Which planet is known as the Red Planet?",
    question_hi: "किस ग्रह को लाल ग्रह कहा जाता है?",
    options_en: ["Venus", "Jupiter", "Mars", "Saturn"],
    options_hi: ["शुक्र", "बृहस्पति", "मंगल", "शनि"],
    correct: 2,
    prize: "₹100"
  },
  {
    id: 4,
    question_en: "What is the largest ocean on Earth?",
    question_hi: "पृथ्वी पर सबसे बड़ा महासागर कौन सा है?",
    options_en: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    options_hi: ["अटलांटिक महासागर", "हिंद महासागर", "आर्कटिक महासागर", "प्रशांत महासागर"],
    correct: 3,
    prize: "₹100"
  },
  {
    id: 5,
    question_en: "How many bones are in the adult human body?",
    question_hi: "वयस्क मानव शरीर में कितनी हड्डियाँ होती हैं?",
    options_en: ["196", "206", "216", "186"],
    options_hi: ["196", "206", "216", "186"],
    correct: 1,
    prize: "₹100"
  },
  {
    id: 6,
    question_en: "Who invented the telephone?",
    question_hi: "टेलीफोन का आविष्कार किसने किया?",
    options_en: ["Thomas Edison", "Nikola Tesla", "Alexander Graham Bell", "Guglielmo Marconi"],
    options_hi: ["थॉमस एडिसन", "निकोला टेस्ला", "अलेक्जेंडर ग्राहम बेल", "गुग्लिएल्मो मार्कोनी"],
    correct: 2,
    prize: "₹100"
  },
  {
    id: 7,
    question_en: "What is the chemical symbol for Gold?",
    question_hi: "सोने का रासायनिक प्रतीक क्या है?",
    options_en: ["Go", "Gd", "Au", "Ag"],
    options_hi: ["Go", "Gd", "Au", "Ag"],
    correct: 2,
    prize: "₹100"
  },
  {
    id: 8,
    question_en: "Which is the longest river in the world?",
    question_hi: "विश्व की सबसे लंबी नदी कौन सी है?",
    options_en: ["Amazon", "Yangtze", "Mississippi", "Nile"],
    options_hi: ["अमेज़न", "यांग्त्ज़ी", "मिसिसिपी", "नील"],
    correct: 3,
    prize: "₹100"
  },
  {
    id: 9,
    question_en: "In which year did India gain independence?",
    question_hi: "भारत को किस वर्ष स्वतंत्रता मिली?",
    options_en: ["1945", "1947", "1950", "1952"],
    options_hi: ["1945", "1947", "1950", "1952"],
    correct: 1,
    prize: "₹100"
  },
  {
    id: 10,
    question_en: "Who painted the Mona Lisa?",
    question_hi: "मोना लिसा किसने बनाई?",
    options_en: ["Michelangelo", "Raphael", "Leonardo da Vinci", "Vincent van Gogh"],
    options_hi: ["माइकेलएंजेलो", "राफेल", "लियोनार्डो दा विंची", "विंसेंट वान गॉग"],
    correct: 2,
    prize: "₹100"
  }
];

const DATA_VERSION = '2';

class QuizData {
  static getQuestions() {
    // Clear old cached data if version changed
    if (localStorage.getItem('indianQuize_version') !== DATA_VERSION) {
      localStorage.removeItem('indianQuize_questions');
      localStorage.setItem('indianQuize_version', DATA_VERSION);
    }
    const stored = localStorage.getItem('indianQuize_questions');
    if (stored) {
      return JSON.parse(stored);
    }
    localStorage.setItem('indianQuize_questions', JSON.stringify(defaultQuestions));
    return defaultQuestions;
  }

  static saveQuestions(questions) {
    localStorage.setItem('indianQuize_questions', JSON.stringify(questions));
  }

  static addQuestion(q) {
    const questions = this.getQuestions();
    q.id = Date.now();
    questions.push(q);
    this.saveQuestions(questions);
    return questions;
  }

  static deleteQuestion(id) {
    let questions = this.getQuestions();
    questions = questions.filter(q => q.id !== id);
    this.saveQuestions(questions);
    return questions;
  }

  static updateQuestion(id, updated) {
    let questions = this.getQuestions();
    const idx = questions.findIndex(q => q.id === id);
    if (idx > -1) {
      questions[idx] = { ...questions[idx], ...updated };
      this.saveQuestions(questions);
    }
    return questions;
  }

  static getSettings() {
    const stored = localStorage.getItem('indianQuize_settings');
    return stored ? JSON.parse(stored) : { questionCount: 10, timerSeconds: 10 };
  }

  static saveSettings(settings) {
    localStorage.setItem('indianQuize_settings', JSON.stringify(settings));
  }
} 