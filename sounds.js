// Mga tunog ng alarm gamit ang Web Audio (walang audio file na kailangan)
(function () {
  let ctx = null, current = null, nextAt = 0;
  const PATTERNS = { // [frequency, simula, haba, wave]
    bell:  [[880, 0, .5, "sine"], [1320, 0, .35, "sine"], [880, .6, .5, "sine"], [1320, .6, .35, "sine"]],
    beep:  [[1000, 0, .12, "square"], [1000, .2, .12, "square"], [1000, .4, .12, "square"]],
    chime: [[523, 0, .4, "triangle"], [659, .25, .4, "triangle"], [784, .5, .4, "triangle"], [1047, .75, .6, "triangle"]],
    siren: [[700, 0, .3, "sawtooth"], [1100, .3, .3, "sawtooth"], [700, .6, .3, "sawtooth"], [1100, .9, .3, "sawtooth"]]
  };
  const ready = () => !!ctx && ctx.state === "running";
  async function unlock() { // dapat tawagin mula sa click o tap
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 800))]);
    } catch (e) { return false; }
    return ready();
  }
  function play(name) {
    if (!ready()) return false;
    (PATTERNS[name] || PATTERNS.bell).forEach(([freq, start, length, wave]) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + start;
      const peak = wave === "sine" || wave === "triangle" ? .5 : .22;
      osc.type = wave; osc.frequency.value = freq;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, t + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t + length + .02);
    });
    return true;
  }
  function pulse() { // tinatawag bawat segundo habang may tumutunog
    if (current && Date.now() >= nextAt && play(current)) nextAt = Date.now() + 1800;
  }
  window.Sound = {
    unlock, play, ready, pulse,
    start(name) { current = name; nextAt = 0; pulse(); },
    stop() { current = null; }
  };
})();
