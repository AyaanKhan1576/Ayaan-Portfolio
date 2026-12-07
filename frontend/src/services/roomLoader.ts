/**
 * Module: roomLoader.ts
 * Description: Loads the interactive room ahead of time and reports when its
 * Phaser scene has drawn. Lives in the main bundle and must not import Phaser,
 * so the landing and professional pages can warm the room up cheaply.
 */

type RoomPageModule = typeof import("../pages/RoomPage");

// Images the scene needs before it can draw. Fetching them early fills the HTTP cache,
// so Phaser's own loader finds them there.
const ROOM_IMAGE_URLS = [
  "/assets/sprites/room_atlas.png",
  "/assets/sprites/character_omori.png",
  "/assets/sprites/lightbulb.png",
  "/assets/sprites/honors.png",
  "/assets/sprites/education.png",
];

// The room's handwritten font, used by the opening screen and the room UI.
export const ROOM_FONT = '1em "AyaanRoomPixel"';

const READY_EVENT = "ayaans-room:ready";
// Wait after page load before prefetching in the background, so it never competes
// with the page the visitor is actually reading.
const IDLE_PREFETCH_DELAY_MS = 2500;

let roomModulePromise: Promise<RoomPageModule> | null = null;
let imagesWarmed = false;
let lastReadyAt = 0;

/**
 * Imports the room page chunk once and reuses the same promise afterwards.
 *
 * Returns
 * -------
 * Promise<RoomPageModule>
 *     The RoomPage module. A failed import is cleared so a later call can retry.
 */
export function loadRoomPage(): Promise<RoomPageModule> {
  roomModulePromise ??= import("../pages/RoomPage").catch((error: unknown) => {
    roomModulePromise = null;
    throw error;
  });
  return roomModulePromise;
}

function warmRoomImages() {
  if (imagesWarmed) return;
  imagesWarmed = true;
  for (const url of ROOM_IMAGE_URLS) {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
  }
}

/**
 * Starts downloading the room code and images. Safe to call many times, for example
 * from hover and focus handlers on links into the room.
 */
export function prefetchRoom() {
  warmRoomImages();
  void loadRoomFont();
  loadRoomPage().catch(() => {
    console.warn("Room prefetch failed; it will load on demand.");
  });
}

function connectionIsConstrained() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!connection) return false;
  return Boolean(connection.saveData) || connection.effectiveType === "2g" || connection.effectiveType === "slow-2g";
}

/**
 * Prefetches the room in the background once the current page has settled.
 * Skipped on data-saver and very slow connections.
 *
 * Returns
 * -------
 * () => void
 *     Cancels the scheduled prefetch.
 */
export function scheduleIdleRoomPrefetch(): () => void {
  if (connectionIsConstrained()) return () => undefined;
  let idleHandle: number | undefined;
  const timer = window.setTimeout(() => {
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(() => prefetchRoom(), { timeout: 4000 });
    } else {
      prefetchRoom();
    }
  }, IDLE_PREFETCH_DELAY_MS);
  return () => {
    window.clearTimeout(timer);
    if (idleHandle !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idleHandle);
  };
}

/**
 * Loads the room's handwritten font, giving up after `timeoutMs` so a slow font never
 * blocks the opening screen.
 *
 * Returns
 * -------
 * Promise<void>
 *     Resolves when the font is ready or the timeout passes. Never rejects.
 */
export function loadRoomFont(timeoutMs = 1500): Promise<void> {
  if (!("fonts" in document)) return Promise.resolve();
  const fontLoad = document.fonts.load(ROOM_FONT).then(() => undefined, () => undefined);
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs));
  return Promise.race([fontLoad, timeout]);
}

/** Called by the room scene once it has drawn its first frame. */
export function markRoomReady() {
  lastReadyAt = performance.now();
  window.dispatchEvent(new Event(READY_EVENT));
}

/**
 * Calls the listener once the room scene is ready. A ready signal from before `since`
 * (an earlier visit to the room) does not count.
 *
 * Returns
 * -------
 * () => void
 *     Removes the listener.
 */
export function onRoomReady(since: number, listener: () => void): () => void {
  if (lastReadyAt >= since) {
    listener();
    return () => undefined;
  }
  const handle = () => listener();
  window.addEventListener(READY_EVENT, handle, { once: true });
  return () => window.removeEventListener(READY_EVENT, handle);
}
