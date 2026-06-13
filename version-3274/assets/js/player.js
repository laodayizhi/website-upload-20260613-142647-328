import { H as Hls } from './hls.js';

var video = document.querySelector('[data-video-player]');
var overlay = document.querySelector('[data-player-overlay]');
var playButton = document.querySelector('[data-play-button]');
var hlsInstance = null;

function attachVideo() {
    if (!video) {
        return;
    }

    var stream = video.getAttribute('data-stream') || '';

    if (!stream || video.getAttribute('data-ready') === '1') {
        return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
        video.setAttribute('data-ready', '1');
        return;
    }

    if (Hls && Hls.isSupported()) {
        hlsInstance = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);
        video.setAttribute('data-ready', '1');
        return;
    }

    video.src = stream;
    video.setAttribute('data-ready', '1');
}

function playVideo() {
    if (!video) {
        return;
    }

    attachVideo();

    if (overlay) {
        overlay.classList.add('is-hidden');
    }

    video.controls = true;
    var playback = video.play();

    if (playback && typeof playback.catch === 'function') {
        playback.catch(function () {});
    }
}

if (overlay) {
    overlay.addEventListener('click', playVideo);
}

if (playButton) {
    playButton.addEventListener('click', playVideo);
}

if (video) {
    video.addEventListener('click', function () {
        if (video.paused) {
            playVideo();
        }
    });

    video.addEventListener('play', function () {
        if (overlay) {
            overlay.classList.add('is-hidden');
        }
    });

    window.addEventListener('beforeunload', function () {
        if (hlsInstance) {
            hlsInstance.destroy();
        }
    });
}
