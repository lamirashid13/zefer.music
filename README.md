# Vətən, Döyüş, Zəfər!

A dependency-free static website. Serve this directory with a static HTTP server that supports byte-range requests and open its URL in a browser. HTTP is recommended rather than opening the HTML file directly because some browsers restrict local audio files; byte-range support enables seeking.

The seven playlist recordings and both images are stored alongside `index.html` in the repository root. The recordings are configured in `tracks.js`, and the player reads each recording's duration when it loads.

Playback starts only when the visitor clicks a track or its play button. Scrolling and hovering do not start playback. The current and next recordings alone have their metadata preloaded.
