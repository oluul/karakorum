const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export function startRecitation() {
  const button = document.getElementById('listen');
  const title = document.getElementById('listen-title');
  const meta = document.getElementById('listen-meta');
  const progress = document.getElementById('listen-progress');
  const audio = new Audio('Tuuhiinshuleg_audio.m4a');
  audio.preload = 'none';
  let requested = false;
  let pauseTimer;
  let requestId = 0;
  let context, gain, analyser, waveform;

  function show(state) {
    button.classList.toggle('playing', state === 'playing');
    button.classList.toggle('loading', state === 'loading');
    title.textContent = {
      playing: 'Now playing',
      loading: 'Loading…',
      paused: 'Resume the poem',
      ended: 'Listen again',
      idle: 'Listen to the poem',
      error: 'Recitation unavailable',
    }[state];
    button.setAttribute('aria-label', requested ? 'Pause the poem recitation' : title.textContent);
  }

  function connectVoice() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (context || !AudioContext) return;
    let audioContext;
    try {
      audioContext = new AudioContext();
      const volume = audioContext.createGain();
      const meter = audioContext.createAnalyser();
      meter.fftSize = 512;
      volume.connect(meter).connect(audioContext.destination);
      audioContext.createMediaElementSource(audio).connect(volume);
      context = audioContext;
      gain = volume.gain;
      analyser = meter;
      waveform = new Uint8Array(meter.fftSize);
    } catch {
      audioContext?.close().catch(() => {});
      // Browsers without a usable Web Audio graph still play the media element.
    }
  }

  function fadeTo(value, seconds) {
    if (!gain) return;
    const now = context.currentTime;
    if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(now);
    else {
      const current = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current, now);
    }
    gain.linearRampToValueAtTime(value, now + seconds);
  }

  button.addEventListener('click', async () => {
    const id = ++requestId;
    button.classList.add('started');
    clearTimeout(pauseTimer);
    requested = !requested;
    if (!requested) {
      show('paused');
      if (gain && !audio.paused) {
        fadeTo(0, 0.25);
        pauseTimer = setTimeout(() => audio.pause(), 260);
      } else audio.pause();
      return;
    }

    show('loading');
    connectVoice();
    context?.resume().catch(() => {});
    if (audio.paused && gain) gain.setValueAtTime(0, context.currentTime);
    try {
      await audio.play();
      if (id !== requestId || !requested) return;
      fadeTo(1, 1.2);
      show('playing');
    } catch (error) {
      if (id !== requestId || error.name === 'AbortError' || !requested) return;
      requested = false;
      if (!audio.error) {
        show('idle');
        meta.textContent = 'Playback interrupted. Press to retry.';
      }
    }
  });
  audio.addEventListener('playing', () => { if (requested) show('playing'); });
  audio.addEventListener('waiting', () => { if (requested) show('loading'); });
  audio.addEventListener('pause', () => {
    if (!audio.paused || audio.ended || audio.error) return;
    requested = false;
    show('paused');
  });
  function showDuration() {
    if (Number.isFinite(audio.duration)) meta.textContent = `Recited in Mongolian · ${formatTime(audio.duration)}`;
  }
  audio.addEventListener('ended', () => {
    requested = false;
    show('ended');
    progress.style.width = '0%';
    showDuration();
  });
  audio.addEventListener('loadedmetadata', showDuration);
  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0 || audio.ended) return;
    progress.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    if (!audio.paused) meta.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  });
  audio.addEventListener('error', () => {
    requested = false;
    show('error');
    button.disabled = true;
    meta.textContent = 'The audio file could not be loaded';
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && requested) context?.resume().catch(() => {});
  });
  if ('mediaSession' in navigator && 'MediaMetadata' in window) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: 'Poem recitation',
      album: 'The Silver Tree of Karakorum',
    });
  }

  return () => {
    if (!analyser || audio.paused || context.state !== 'running') return 0;
    analyser.getByteTimeDomainData(waveform);
    let sum = 0;
    for (const sample of waveform) sum += ((sample - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / waveform.length) * 7);
  };
}
