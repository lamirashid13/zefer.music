class AudioPlayer {
  constructor(tracks, onChange) {
    this.tracks = tracks;
    this.onChange = onChange;
    this.audio = new Audio();
    this.audio.preload = "metadata";
    this.nextAudio = new Audio();
    this.nextAudio.preload = "metadata";
    this.index = 0;
    this.wantsPlayback = false;
    this.request = 0;
    this.pendingSeek = null;
    this.error = "";
    this.durations = tracks.map(track => track.duration || 0);
    this.events = ["timeupdate", "durationchange", "loadedmetadata", "waiting", "playing", "pause", "ended", "error"];
    this.handleEvent = this.handleEvent.bind(this);
    this.events.forEach(event => this.audio.addEventListener(event, this.handleEvent));
    this.load(0);
  }

  load(index) {
    this.audio.pause();
    this.wantsPlayback = false;
    this.index = index;
    this.error = "";
    this.pendingSeek = null;
    this.audio.src = this.tracks[index].src;
    this.audio.load();
    const next = this.tracks[index + 1];
    if (next) {
      this.nextAudio.src = next.src;
      this.nextAudio.load();
    } else {
      this.nextAudio.removeAttribute("src");
      this.nextAudio.load();
    }
    this.emit();
  }

  async play() {
    const request = ++this.request;
    if (this.audio.error) this.audio.load();
    this.wantsPlayback = true;
    this.error = "";
    this.emit();
    try {
      await this.audio.play();
    } catch (error) {
      if (request !== this.request) return;
      this.wantsPlayback = false;
      this.error = error.name === "NotAllowedError"
        ? "Səsləndirməyə davam etmək üçün play düyməsinə toxunun."
        : "Mahnını səsləndirmək mümkün olmadı. Yenidən cəhd edin.";
      this.emit();
    }
  }

  toggle(index) {
    if (index !== this.index) {
      ++this.request;
      this.load(index);
      this.play();
    } else if (this.wantsPlayback) {
      ++this.request;
      this.wantsPlayback = false;
      this.audio.pause();
      this.emit();
    } else {
      this.play();
    }
  }

  seek(index, value) {
    if (index !== this.index) {
      ++this.request;
      this.load(index);
    }
    const duration = this.audio.duration;
    if (Number.isFinite(duration) && duration > 0) {
      this.audio.currentTime = duration * value;
    } else {
      this.pendingSeek = value;
    }
  }

  handleEvent(event) {
    if (event.type === "durationchange" || event.type === "loadedmetadata") {
      if (Number.isFinite(this.audio.duration)) this.durations[this.index] = this.audio.duration;
      if (this.pendingSeek !== null && Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.audio.currentTime = this.audio.duration * this.pendingSeek;
        this.pendingSeek = null;
      }
    }
    if (event.type === "error") {
      this.wantsPlayback = false;
      this.error = "Audio faylı yüklənmədi. Fayl ünvanını yoxlayın və yenidən cəhd edin.";
    }
    if (event.type === "ended") {
      this.wantsPlayback = false;
    }
    this.emit(event.type);
  }

  emit(event = "") {
    this.onChange({
      index: this.index,
      playing: this.wantsPlayback,
      buffering: this.wantsPlayback && this.audio.readyState < 3,
      currentTime: this.audio.currentTime || 0,
      durations: this.durations,
      error: this.error,
      event
    });
  }

  destroy() {
    ++this.request;
    this.events.forEach(event => this.audio.removeEventListener(event, this.handleEvent));
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    this.nextAudio.removeAttribute("src");
    this.nextAudio.load();
  }
}
