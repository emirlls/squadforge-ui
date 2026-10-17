/**
 * Shareable links point at this UI, whatever ClientAppUrl the API is configured with, so a link copied
 * here always opens the page that can handle it.
 */
const absolute = (path: string) => `${window.location.origin}${path}`;

export const shareLinks = {
  teamInvitation: (token: string) => absolute(`/join/team/${encodeURIComponent(token)}`),
  matchInvitation: (token: string) => absolute(`/join/match/${encodeURIComponent(token)}`),
  whatsApp: (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`,
  map: (venue: { name: string; address?: string | null; latitude?: number | null; longitude?: number | null }) => {
    const query =
      venue.latitude != null && venue.longitude != null
        ? `${venue.latitude},${venue.longitude}`
        : [venue.name, venue.address].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  },
};
