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
  DIGITS: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const, // 0..9
} as const;
