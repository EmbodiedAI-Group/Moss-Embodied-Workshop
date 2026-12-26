for (const tools of document.querySelectorAll('.promo-tools')) {
  const checkbox = tools.querySelector('[data-video-loop]');
  const video = tools.parentElement.querySelector('video');
  checkbox.addEventListener('change', () => { video.loop = checkbox.checked; });
  tools.hidden = false;

  const chapters = tools.parentElement.querySelector('.promo-chapters');
  const source = video.querySelector('track[kind="chapters"]');
  if (chapters && source?.track) setupChapters(video, source, chapters);
}

function setupChapters(video, source, chapters) {
  const track = source.track;
  const list = chapters.querySelector('ol');
  function render() {
    const cues = Array.from(track.cues || []);
    if (!cues.length) return;
    for (const cue of cues) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      const time = document.createElement('span');
      button.type = 'button';
      time.textContent = new Date(Math.round(cue.startTime) * 1000).toISOString().slice(11, 19);
      button.append(time, cue.text);
      button.addEventListener('click', () => {
        video.currentTime = cue.startTime;
        video.play().catch(() => { /* Playback can still be started with native controls. */ });
        chapters.open = false;
        video.focus({ preventScroll: true });
        video.scrollIntoView({ block: 'nearest' });
      });
      row.append(button);
      list.append(row);
    }
    chapters.hidden = false;
  }
  // Load only the chapter track even when the recording uses preload="none".
  track.mode = 'hidden';
  if (source.readyState === HTMLTrackElement.LOADED) render();
  else source.addEventListener('load', render, { once: true });
}
