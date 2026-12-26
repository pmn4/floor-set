let audio: AudioContext | null = null

function context() {
  if (!audio) audio = new AudioContext()
  return audio
}

/** Soft gym-floor cue: two short tones plus a phone buzz. */
export async function cueRestDone() {
  try {
    if (navigator.vibrate) navigator.vibrate([80, 40, 80])
  } catch {
    // Vibration is optional on desktop browsers.
  }
  try {
    const ctx = context()
    if (ctx.state === 'suspended') await ctx.resume()
    const now = ctx.currentTime
    for (const [offset, freq] of [
      [0, 880],
      [0.16, 1174],
    ] as const) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.12, now + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.16)
    }
  } catch {
    // Audio can be blocked until the first tap; the visual timer still ends.
  }
}

export function unlockAudio() {
  try {
    void context().resume()
  } catch {
    // Ignore unlock failures.
  }
}
