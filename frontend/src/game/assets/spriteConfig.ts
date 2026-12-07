import { generatedAssetManifest } from "./generatedAssetManifest";
import type { GeneratedImageAsset } from "./assetManifest";

export interface SourceImageConfig {
  key: string;
  path: string;
}

export interface CroppedFrameConfig {
  key: string;
  sourceKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlayerAnimationFrames {
  idleDown: string[];
  idleUp: string[];
  idleLeft: string[];
  idleRight: string[];
  walkDown: string[];
  walkUp: string[];
  walkLeft: string[];
  walkRight: string[];
}

export interface ObjectSpriteConfig {
  id: string;
  sourceKey: string;
  frameKey?: string;
  displayWidth: number;
  displayHeight: number;
  hitboxWidth?: number;
  hitboxHeight?: number;
  originX?: number;
  originY?: number;
  blendMode?: "normal" | "difference";
  directImage?: boolean;
  sourceCrop?: { x: number; y: number; width: number; height: number };
  notes: string;
}

export interface PlayerSpriteConfig {
  sourceKey: string;
  width: number;
  height: number;
  scale: number;
  originX: number;
  originY: number;
  fallbackAssumption: string;
  animations: PlayerAnimationFrames;
}

function findImage(key: string): GeneratedImageAsset | undefined {
  return generatedAssetManifest.images.find((asset) => asset.key === key);
}

const characterSheet = findImage("sprites_character_omori");
const roomTiles = findImage("rooms_whitespace_tileset");

// Every object crop the room uses lives in one small atlas (about 40 KB), cut from the original
// charm, misc and blackspace sheets. Loading those sheets whole cost about 1.6 MB on first visit.
// Regenerate with scripts/build_room_atlas.py if a crop changes.
const ATLAS_KEY = "sprites_room_atlas";
const ATLAS_PATH = "/assets/sprites/room_atlas.png";

export const sourceImages: SourceImageConfig[] = [
  characterSheet && { key: "sprites_character_omori", path: characterSheet.path },
  roomTiles && { key: "rooms_whitespace_tileset", path: roomTiles.path },
  { key: ATLAS_KEY, path: ATLAS_PATH },
].filter(Boolean) as SourceImageConfig[];

const playerSource = "sprites_character_omori";
const atlasSource = ATLAS_KEY;

// The walk section is arranged by row: down/front, left, right, up/back.
// Only three walk frames are used because the fourth column in the raw sheet belongs to the run set.
export const playerSprite = {
  sourceKey: playerSource,
  width: 24,
  height: 29,
  scale: 1.62,
  originX: 0.5,
  originY: 1,
  fallbackAssumption: "The downloaded player sheet is mixed, so movement uses tight manual crops around complete walk sprites instead of grid slicing.",
  animations: {
    idleUp: ["player_idle_up"],
    idleRight: ["player_idle_right"],
    idleLeft: ["player_idle_left"],
    idleDown: ["player_idle_down"],
    walkUp: ["player_walk_up_0", "player_walk_up_1", "player_walk_up_2"],
    walkRight: ["player_walk_right_0", "player_walk_right_1", "player_walk_right_2"],
    walkLeft: ["player_walk_left_0", "player_walk_left_1", "player_walk_left_2"],
    walkDown: ["player_walk_down_0", "player_walk_down_1", "player_walk_down_2"],
  },
} satisfies PlayerSpriteConfig;

export const croppedFrames: CroppedFrameConfig[] = [
  { key: "player_idle_up", sourceKey: playerSource, x: 4, y: 116, width: 24, height: 29 },
  { key: "player_walk_up_0", sourceKey: playerSource, x: 4, y: 116, width: 24, height: 29 },
  { key: "player_walk_up_1", sourceKey: playerSource, x: 37, y: 116, width: 24, height: 29 },
  { key: "player_walk_up_2", sourceKey: playerSource, x: 70, y: 116, width: 24, height: 29 },

  { key: "player_idle_left", sourceKey: playerSource, x: 4, y: 50, width: 24, height: 29 },
  { key: "player_walk_left_0", sourceKey: playerSource, x: 4, y: 50, width: 24, height: 29 },
  { key: "player_walk_left_1", sourceKey: playerSource, x: 37, y: 50, width: 24, height: 29 },
  { key: "player_walk_left_2", sourceKey: playerSource, x: 70, y: 50, width: 24, height: 29 },

  { key: "player_idle_right", sourceKey: playerSource, x: 4, y: 83, width: 24, height: 29 },
  { key: "player_walk_right_0", sourceKey: playerSource, x: 4, y: 83, width: 24, height: 29 },
  { key: "player_walk_right_1", sourceKey: playerSource, x: 37, y: 83, width: 24, height: 29 },
  { key: "player_walk_right_2", sourceKey: playerSource, x: 70, y: 83, width: 24, height: 29 },

  { key: "player_idle_down", sourceKey: playerSource, x: 4, y: 17, width: 24, height: 29 },
  { key: "player_walk_down_0", sourceKey: playerSource, x: 4, y: 17, width: 24, height: 29 },
  { key: "player_walk_down_1", sourceKey: playerSource, x: 37, y: 17, width: 24, height: 29 },
  { key: "player_walk_down_2", sourceKey: playerSource, x: 70, y: 17, width: 24, height: 29 },

  { key: "obj_cat_0", sourceKey: atlasSource, x: 199, y: 75, width: 32, height: 24 },
  { key: "obj_cat_1", sourceKey: atlasSource, x: 0, y: 153, width: 32, height: 24 },
  { key: "obj_lightbulb", sourceKey: atlasSource, x: 34, y: 153, width: 21, height: 30 },

  // White-on-black charm crops, tightened to whole connected objects.
  { key: "obj_about_laptop", sourceKey: atlasSource, x: 0, y: 0, width: 80, height: 73 },
  { key: "obj_skills_book", sourceKey: atlasSource, x: 82, y: 0, width: 64, height: 72 },
  { key: "obj_featured_ticket", sourceKey: atlasSource, x: 148, y: 0, width: 100, height: 61 },
  { key: "obj_experience_watch", sourceKey: atlasSource, x: 0, y: 75, width: 46, height: 76 },
  { key: "obj_resume_tag", sourceKey: atlasSource, x: 48, y: 75, width: 54, height: 74 },
  { key: "obj_contact_phone", sourceKey: atlasSource, x: 104, y: 75, width: 47, height: 72 },

  { key: "obj_projects_door", sourceKey: atlasSource, x: 153, y: 75, width: 44, height: 52 },
];

export const objectSpriteMap: Record<string, ObjectSpriteConfig> = {
  laptopSprite: {
    id: "laptopSprite",
    sourceKey: atlasSource,
    frameKey: "obj_about_laptop",
    displayWidth: 48,
    displayHeight: 44,
    blendMode: "difference",
    notes: "Uses the laptop charm from the room atlas with difference blend for black-on-white line art.",
  },
  bookSprite: {
    id: "bookSprite",
    sourceKey: atlasSource,
    frameKey: "obj_skills_book",
    displayWidth: 34,
    displayHeight: 38,
    blendMode: "difference",
    notes: "Uses the closed book charm from the room atlas.",
  },
  ticketSprite: {
    id: "ticketSprite",
    sourceKey: atlasSource,
    frameKey: "obj_featured_ticket",
    displayWidth: 58,
    displayHeight: 36,
    blendMode: "difference",
    notes: "Uses the ticket/coupon charm as a featured-project memory marker.",
  },
  watchSprite: {
    id: "watchSprite",
    sourceKey: atlasSource,
    frameKey: "obj_experience_watch",
    displayWidth: 30,
    displayHeight: 48,
    blendMode: "difference",
    notes: "Uses the watch charm for the experience timeline.",
  },
  tagSprite: {
    id: "tagSprite",
    sourceKey: atlasSource,
    frameKey: "obj_resume_tag",
    displayWidth: 36,
    displayHeight: 48,
    blendMode: "difference",
    notes: "Uses the tag charm as the resume marker.",
  },
  phoneSprite: {
    id: "phoneSprite",
    sourceKey: atlasSource,
    frameKey: "obj_contact_phone",
    displayWidth: 30,
    displayHeight: 46,
    blendMode: "difference",
    notes: "Uses the phone charm for contact.",
  },
  doorSprite: {
    id: "doorSprite",
    sourceKey: atlasSource,
    frameKey: "obj_projects_door",
    displayWidth: 36,
    displayHeight: 44,
    notes: "Uses the monochrome arched door crop from the room atlas.",
  },
  honorsSprite: {
    id: "honorsSprite",
    sourceKey: "honors",
    displayWidth: 30,
    displayHeight: 31,
    hitboxWidth: 30,
    hitboxHeight: 31,
    directImage: true,
    sourceCrop: { x: 5, y: 7, width: 18, height: 19 },
    notes: "Uses the standalone honors.png image directly for the Leadership and Honors object.",
  },
  educationSprite: {
    id: "educationSprite",
    sourceKey: "education",
    displayWidth: 34,
    displayHeight: 34,
    hitboxWidth: 34,
    hitboxHeight: 34,
    directImage: true,
    notes: "Uses the standalone education.png image directly for the Education object.",
  },
  catSprite: {
    id: "catSprite",
    sourceKey: atlasSource,
    frameKey: "obj_cat_0",
    displayWidth: 58,
    displayHeight: 44,
    notes: "Uses the black cat frames from the room atlas for optional ambient use.",
  },
  lightbulbSprite: {
    id: "lightbulbSprite",
    sourceKey: atlasSource,
    frameKey: "obj_lightbulb",
    displayWidth: 22,
    displayHeight: 31,
    originX: 0.5,
    originY: 0,
    notes: "Uses the hanging bulb crop from the room atlas as one connected monochrome object.",
  },
};

export type ObjectSpriteKey = keyof typeof objectSpriteMap;
