const playButton = document.querySelector("#playSong");
const playerShell = document.querySelector("#playerShell");
const birthdayAudio = document.querySelector("#birthdayAudio");
const songStatus = document.querySelector("#songStatus");
let ambientAudio;

const setSongStatus = (message) => {
  if (songStatus) {
    songStatus.textContent = message;
  }
};

const startAmbientLoop = () => {
  if (!ambientAudio) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = 0.18;
    master.connect(context.destination);

    const makeTone = (frequency, type, gainValue) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      gain.gain.value = gainValue;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      return { oscillator, gain };
    };

    const low = makeTone(55, "sine", 0.42);
    const high = makeTone(220, "triangle", 0.04);
    const pulse = context.createOscillator();
    const pulseGain = context.createGain();
    pulse.frequency.value = 0.075;
    pulseGain.gain.value = 0.05;
    pulse.connect(pulseGain);
    pulseGain.connect(low.gain.gain);
    pulse.start();

    ambientAudio = { context, high, low, master, pulse };
  }

  if (ambientAudio.context.state === "suspended") {
    return ambientAudio.context.resume();
  }

  return Promise.resolve();
};

playButton?.addEventListener("click", async () => {
  playerShell?.classList.add("is-open");

  if (!birthdayAudio) {
    await startAmbientLoop();
    playButton.textContent = "Audio playing";
    setSongStatus("Playing an original midnight loop for the public page.");
    return;
  }

  try {
    if (birthdayAudio.error || birthdayAudio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      birthdayAudio.load();
    }

    await birthdayAudio.play();
    playButton.textContent = "Song playing";
    setSongStatus("Playing from the local MP3 file.");
  } catch {
    await startAmbientLoop();
    playButton.textContent = "Audio playing";
    setSongStatus("Playing an original midnight loop for the public page.");
  }
});

birthdayAudio?.addEventListener("error", () => {
  setSongStatus("Ready to play an original midnight loop on the public page.");
});
