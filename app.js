(() => {
  const tracks = window.TRACKS;
  const list = document.getElementById("track-list");
  const status = document.getElementById("player-status");
  const rows = [];
  let state;

  const formatTime = seconds => {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const whole = Math.floor(seconds);
    return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
  };

  tracks.forEach((track, index) => {
    const row = document.createElement("article");
    row.className = "track";
    row.innerHTML = `
      <div class="track-top">
        <span class="track-number">${String(index + 1).padStart(2, "0")}</span>
        <div class="track-info"><h3></h3><p></p></div>
        <button class="play-button" type="button" aria-label=""></button>
      </div>
      <div class="track-controls">
        <span class="current-time">00:00</span>
        <input class="progress" type="range" min="0" max="1000" value="0" aria-label="">
        <span class="duration">--:--</span>
      </div>`;
    row.querySelector("h3").textContent = track.title;
    row.querySelector(".track-info p").textContent = track.artist;
    row.querySelector(".progress").setAttribute("aria-label", `${track.title} səsləndirmə mövqeyi`);
    list.appendChild(row);
    rows.push({
      element: row,
      button: row.querySelector(".play-button"),
      progress: row.querySelector(".progress"),
      current: row.querySelector(".current-time"),
      duration: row.querySelector(".duration")
    });
  });

  function render(next) {
    state = next;
    rows.forEach((row, index) => {
      const active = index === state.index;
      const playing = active && state.playing;
      const duration = state.durations[index];
      row.element.classList.toggle("is-active", active);
      row.button.classList.toggle("is-playing", playing);
      row.button.setAttribute("aria-label", `${tracks[index].title}: ${playing ? "dayandır" : "səsləndir"}`);
      row.button.setAttribute("aria-pressed", String(playing));
      row.current.textContent = formatTime(active ? state.currentTime : 0);
      row.duration.textContent = duration ? formatTime(duration) : "--:--";
      const progress = active && duration ? Math.min(1, state.currentTime / duration) : 0;
      row.progress.value = String(Math.round(progress * 1000));
      row.progress.style.setProperty("--progress", `${progress * 100}%`);
    });
    status.textContent = state.error || (state.buffering
      ? "Mahnı yüklənir..."
      : state.playing ? "Mahnı səsləndirilir." : "");
  }

  const player = new AudioPlayer(tracks, render);

  function scrollToTrack(index) {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    list.scrollTo({ top: rows[index].element.offsetTop - rows[0].element.offsetTop, behavior });
  }

  rows.forEach((row, index) => {
    row.element.addEventListener("click", () => {
      player.toggle(index);
      scrollToTrack(index);
    });
    row.progress.addEventListener("click", event => event.stopPropagation());
    row.progress.addEventListener("input", () => {
      const wasInactive = index !== state.index;
      player.seek(index, Number(row.progress.value) / 1000);
      if (wasInactive) scrollToTrack(index);
    });
  });

  window.addEventListener("pagehide", event => {
    if (event.persisted) {
      if (state.playing) player.toggle(state.index);
      return;
    }
    player.destroy();
  });
})();
