// Коды клавиш Android KeyEvent, которые понимает Android TV Remote Service.
export const KEY = {
  POWER: 26,
  MUTE: 164,
  INPUT: 178,
  HOME: 3,
  BACK: 4,
  MENU: 82,
  INFO: 165,
  SETTINGS: 176,
  UP: 19,
  DOWN: 20,
  LEFT: 21,
  RIGHT: 22,
  OK: 23,
  VOL_UP: 24,
  VOL_DOWN: 25,
  CH_UP: 166,
  CH_DOWN: 167,
  REWIND: 89,
  PLAY_PAUSE: 85,
  FAST_FORWARD: 90,
  ENTER: 66,
  DELETE: 67,
  SPACE: 62,
  COMMA: 55,
  PERIOD: 56,
  AT: 77,
  MINUS: 69,
  SLASH: 76,
  DIGITS: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const, // 0..9
} as const;

// Латинские буквы: KEYCODE_A = 29 ... KEYCODE_Z = 54. Кириллица кодами не передаётся.
export function keyCodeForChar(ch: string): number | null {
  const c = ch.toLowerCase();
  if (c >= 'a' && c <= 'z') return 29 + (c.charCodeAt(0) - 97);
  if (c >= '0' && c <= '9') return KEY.DIGITS[c.charCodeAt(0) - 48];
  switch (c) {
    case ' ': return KEY.SPACE;
    case ',': return KEY.COMMA;
    case '.': return KEY.PERIOD;
    case '@': return KEY.AT;
    case '-': return KEY.MINUS;
    case '/': return KEY.SLASH;
    case '\n': return KEY.ENTER;
    default: return null;
  }
}
