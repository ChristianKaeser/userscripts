// ==UserScript==
// @name         Youtube Hide Distractions
// @description  Remove animated logo, teaser-carousel; show related videos only on mouse over; stop before end to avoid auto-play (a bit hacky)
// @namespace    http://youtube.com
// @match        https://www.youtube-nocookie.com/*
// @match        https://www.youtube.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @version      4
// @grant        none
// @updateURL    https://raw.githubusercontent.com/ChristianKaeser/userscripts/main/youtube-hide-distractions.user.js
// @downloadURL  https://raw.githubusercontent.com/ChristianKaeser/userscripts/main/youtube-hide-distractions.user.js
// ==/UserScript==

(function () {
  'use strict';

  const s_commentsPanel = "#related"; //"#secondary";
  const css = `
/* higher specificity + !important to beat site rules */
html body #teaser-carousel /* .ytVideoMetadataCarouselViewModelHost */ {
  display: none !important;
}
ytd-yoodle-renderer, .ytp-pause-overlay-container {
  display: none !important;
}
html body ${s_commentsPanel} {
  /*visibility: hidden !important;*/
  opacity: 0 !important;
  transition: opacity 300ms linear 700ms; /* 700ms delay */
  /*will-change: opacity;*/
}
html body ${s_commentsPanel}:hover {
  /*visibility: visible !important;*/
  opacity: 1 !important;
}
/* For all children: while the panel above does the fade-in, disable interaction - as for the first 700ms NOTHING is visible, so allowing clicks is bad! */
html body ${s_commentsPanel}:hover * {
  animation: enable-pointer-events 900ms;
}
@keyframes enable-pointer-events {
  0%, 99% {
    pointer-events: none;
  }
}
  `;

  const style = document.createElement('style');
  style.setAttribute('data-u-script', 'my-style-CKT');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);



  /// Pause video at the end (DISABLE auto-play):
  const PAUSE_BEFORE_END_S = 1.9;
  // Videos already paused near their end; they may then be resumed and play out.
  const pausedNearEnd = new WeakSet();

  // Media events do not bubble, but a capturing listener on the document sees them
  // for every video, however and whenever it was added to the page.
  document.addEventListener('timeupdate', (event) => {
    const video = event.target;
    const player = video.closest('#movie_player');
    // Leave ads alone: pausing them near their end would stall playback.
    if (!player || player.classList.contains('ad-showing')) return;

    const duration = video.duration;
    if (!duration) return;
    if (duration - video.currentTime > PAUSE_BEFORE_END_S) {
      pausedNearEnd.delete(video); // seeked back, replay or next video: re-arm
    } else if (!video.paused && !video.ended && !pausedNearEnd.has(video)) {
      pausedNearEnd.add(video);
      video.pause();
    }
  }, true);

})();
