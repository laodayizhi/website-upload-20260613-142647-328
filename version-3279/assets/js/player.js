(function () {
  var shell = document.querySelector('[data-stream]');

  if (!shell) {
    return;
  }

  var video = shell.querySelector('video');
  var button = shell.querySelector('.play-overlay');
  var stream = shell.getAttribute('data-stream');
  var started = false;
  var hlsInstance = null;

  function playVideo() {
    var playPromise = video.play();

    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {});
    }
  }

  function startPlayback() {
    if (started || !video || !stream) {
      return;
    }

    started = true;
    shell.classList.add('is-playing');

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = stream;
      video.addEventListener('loadedmetadata', playVideo, { once: true });
      video.load();
      playVideo();
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hlsInstance.loadSource(stream);
      hlsInstance.attachMedia(video);
      hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, playVideo);
      return;
    }

    video.src = stream;
    video.addEventListener('loadedmetadata', playVideo, { once: true });
    video.load();
    playVideo();
  }

  if (button) {
    button.addEventListener('click', startPlayback);
  }

  video.addEventListener('click', function () {
    if (!started) {
      startPlayback();
    }
  });

  window.addEventListener('pagehide', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
  });
})();
