/**
 * Converts a YouTube duration string (e.g., '1:02:03', '3:45') to total seconds.
 */
export function parseDuration(durationStr) {
  if (!durationStr) return 0;
  const parts = durationStr.split(':').map(p => parseInt(p, 10) || 0);
  
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 1) {
    // SS or MM (usually SS if single part)
    return parts[0];
  }
  return 0;
}

export const DURATIONS = {
  MIN_LONG: 150,       // 2 minutes 30 seconds (standard song min)
  MID_MAX: 1200,       // 20 minutes (upgraded for quick picks)
  MIN_FEATURED: 3600,  // 1 hour
};

/**
 * Filter for Home Grid / Video Page (Videos > 3m)
 */
export function isLongVideo(video) {
  const seconds = parseDuration(video.duration);
  return seconds >= DURATIONS.MIN_LONG;
}

/**
 * Filter for Shorts Page (Videos < 3m)
 */
export function isShortVideo(video) {
  const seconds = parseDuration(video.duration);
  return seconds < DURATIONS.MIN_LONG && seconds > 0;
}

/**
 * Filter for Quick Picks, New Releases, etc. (3-8m)
 */
export function isStandardMusicVideo(video) {
  const seconds = parseDuration(video.duration);
  return seconds >= DURATIONS.MIN_LONG && seconds <= DURATIONS.MID_MAX;
}

/**
 * Filter for Blogs and Podcasts (> 10 minutes)
 */
export function isBlogPodcastVideo(video) {
  const seconds = parseDuration(video.duration);
  return seconds >= 600;
}

/**
 * Filter for Album Tracks (3-5 minutes)
 */
export function isAlbumDuration(video) {
  const seconds = parseDuration(video.duration);
  return seconds >= 180 && seconds <= 300;
}

/**
 * Filter for Featured Today (> 1h)
 */
export function isFeaturedLongVideo(video) {
  const seconds = parseDuration(video.duration);
  return seconds >= DURATIONS.MIN_FEATURED;
}
