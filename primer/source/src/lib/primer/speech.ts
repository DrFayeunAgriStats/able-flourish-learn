export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, rate = 0.82) {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.lang = "en-GB";
  window.speechSynthesis.speak(utterance);
}

export function speakSlow(text: string) {
  speak(text, 0.62);
}

export function stopSpeak() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
}
