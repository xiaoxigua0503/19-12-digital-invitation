/* Public configuration only. Setup: RSVP_SETUP.md. No Sheet ID or secrets here. */
window.HueSiteConfig = Object.freeze({
  rsvpEndpoint: '/api/rsvp', // Use '/api/rsvp' after configuring the local/Cloudflare Pages proxy.
  musicSrc: 'assets/music/background.mp3', // Example: 'assets/music/your-track.mp3' or an HTTPS audio URL.
  musicVolume: 0.5,
  musicAutoplay: true // If the browser blocks sound, retry on the first tap/key press.
});
