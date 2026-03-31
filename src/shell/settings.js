const SOUND_KEY = "tekflu_phaser_shell_sound";

export const loadSoundEnabled = () => {
  const stored = window.localStorage.getItem(SOUND_KEY);
  return stored !== "false";
};

export const saveSoundEnabled = (value) => {
  window.localStorage.setItem(SOUND_KEY, String(value));
};
