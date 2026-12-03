/* PainCast default configuration.
 *
* Edit this file to change the defaults for everyone who opens your deployment,
 * or create js/config.local.js (git-ignored) that assigns to window.PAINCAST_CONFIG
 * to keep local changes out of version control. Users can still override most of
 * these values for themselves in the app's Settings tab (stored in their browser).
 */
window.PAINCAST_CONFIG = {
  // City shown on first launch.
  defaultCity: 'London, United Kingdom',

  // Medications offered in the diary. Users can edit this list in Settings.
  medications: ['Ibuprofen', 'Paracetamol', 'Triptan'],

  // Hydration tracking: what one "bottle" is for the user.
  bottleLabel: 'Water bottles',
  bottleMl: 500,

  // Where diary entries are stored:
  //   'local'  - in this browser only (default, no setup, nothing leaves the device)
  //   'sheets' - in a Google Sheet through your own Apps Script (see apps-script/README.md)
  storage: 'local',
  sheetsUrl: '',    // your Apps Script web-app URL (…/exec)
  sheetsToken: ''   // optional shared secret, must match TOKEN in the script properties
};
