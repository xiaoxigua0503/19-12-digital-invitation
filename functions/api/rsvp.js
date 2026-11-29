import { handleRsvp } from '../../scripts/rsvp-proxy.mjs';
export const onRequest = ({ request, env }) => handleRsvp(request, env);
