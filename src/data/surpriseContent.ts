export interface LetterContent {
  dateLabel: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface SurpriseContent {
  welcome: {
    eyebrow: string;
    headline: string;
    subline: string;
    cta: string;
  };
  reveal: {
    eyebrow: string;
    previousYear: string;
    newYear: string;
    headline: string;
    subline: string;
    tapHint: string;
    cta: string;
  };
  letter: {
    eyebrow: string;
    closedHint: string;
    cta: string;
    defaultMessage: LetterContent;
  };
  final: {
    eyebrow: string;
    headline: string;
    emphasis: string;
    subline: string;
    wishPrompt: string;
    wishes: string[];
    cta: string;
  };
}

export const SURPRISE_CONTENT: SurpriseContent = {
  welcome: {
    eyebrow: 'New Year 2027 · For Ramisa',
    headline: 'A Little Surprise For Ramuu',
    subline: 'Something special awaits you...',
    cta: 'Open Your Surprise',
  },
  reveal: {
    eyebrow: 'Midnight Toast · January 1',
    previousYear: '2026',
    newYear: '2027',
    headline: 'Happy New Year, Ramuu!',
    subline: 'A new year, another beautiful chapter with you.',
    tapHint: 'Tap the sky to light another spark',
    cta: 'Read Your Letter',
  },
  letter: {
    eyebrow: 'A Little Letter For You',
    closedHint: 'Tap the gold seal to open',
    cta: 'Continue to Celebration',
    defaultMessage: {
      dateLabel: 'January 1, 2027',
      salutation: 'Priyo Ramuu,',
      paragraphs: [
        'Arekta notun bochor shuru hocche, ar ei shomoy ami sudhu tomake mone koriye dite chai tumi amar kache koto ta special. Ami asha kori ei bochor tomar jibone niye ashuk ofuronto khushi, shundor shob smriti, oshonkho hashi, ar tomar mon ja ja chay shob kichu.',
        'Amar jiboner eto shundor ekta ongsho hoye thakar jonno onek dhonnobad. Ei notun bochor ja-i niye ashuk na keno, ami chai tumi shobshomoy hashar moto karon khuje pao.',
      ],
      closing: 'Valobasha nio,',
      signature: 'Happy New Year, Ramuu. ❤️',
    },
  },
  final: {
    eyebrow: 'For Ramisa · 2027',
    headline: "Here's to you & 2027",
    emphasis: 'Happy New Year, My Ramuu.',
    subline:
      'Ei notun bochorta tomar hashi, khushi ar amader shundor muhurto diye vora thakuk — shobshomoy bhalo theko, amar Ramuu.',
    wishPrompt: 'Ramuu, ekhane tap koro',
    wishes: [
      'Protita shokal tomar mishti hashi diye shuru hok, Ramuu. 🌸',
      'Amar protita prarthona ar shopner moddhe shobshomoy tumi thakbe. 🌷',
      '2027-e tomar shob icche puron hok, ar ami shobshomoy tomar pashe achi. 💐',
      'Tumi pashe thakle amar protita din-i special hoye jay, Amar Ramuu! ❤️',
    ],
    cta: 'Replay Surprise',
  },
};

const STORAGE_KEY = 'ny2027_ramuu_letter_v2';

export function loadSavedLetter(): LetterContent {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SURPRISE_CONTENT.letter.defaultMessage;
    const parsed = JSON.parse(raw) as Partial<LetterContent>;
    if (
      typeof parsed.salutation === 'string' &&
      Array.isArray(parsed.paragraphs) &&
      parsed.paragraphs.length > 0 &&
      typeof parsed.signature === 'string'
    ) {
      return {
        dateLabel:
          typeof parsed.dateLabel === 'string'
            ? parsed.dateLabel
            : SURPRISE_CONTENT.letter.defaultMessage.dateLabel,
        salutation: parsed.salutation,
        paragraphs: parsed.paragraphs.filter((p) => typeof p === 'string'),
        closing:
          typeof parsed.closing === 'string'
            ? parsed.closing
            : SURPRISE_CONTENT.letter.defaultMessage.closing,
        signature: parsed.signature,
      };
    }
  } catch {
    // Ignore storage read errors and fall back to centralized default
  }
  return SURPRISE_CONTENT.letter.defaultMessage;
}

export function saveCustomLetter(letter: LetterContent): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(letter));
  } catch {
    // Ignore storage write errors
  }
}

export function resetSavedLetter(): LetterContent {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  return SURPRISE_CONTENT.letter.defaultMessage;
}
