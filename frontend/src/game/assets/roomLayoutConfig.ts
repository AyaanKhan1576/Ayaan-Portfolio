/**
 * Module: roomLayoutConfig.ts
 * Description: Placement of the room outline, player start and every object
 * on the 800x450 scene. Positions are top-left corners; sizes match each
 * sprite's display size so drop shadows and hitboxes sit flush under the art.
 *
 * Composition:
 * - Inside the room, the five personal objects sit on two aligned rows
 *   (three on top, two below) with an even inset from the walls, leaving the
 *   centre clear for the player.
 * - Outside, the four project/skill objects frame the room in two loose
 *   columns, staggered slightly so the scene does not read as a grid.
 * - The cat rests just outside the lower-left corner of the room.
 */
export const roomLayout = {
  bounds: { x: 248, y: 132, width: 304, height: 190 },
  playerStart: { x: 400, y: 256 },
} as const;

export const roomObjectLayout = [
  // Inside, top row: baseline y = 200.
  { id: "laptop", x: 276, y: 156, width: 48, height: 44, interactionRadius: 54 },
  { id: "phone", x: 385, y: 154, width: 30, height: 46, interactionRadius: 50 },
  { id: "education", x: 483, y: 162, width: 34, height: 38, interactionRadius: 50 },
  // Inside, bottom row: baseline y = 300.
  { id: "watch", x: 305, y: 252, width: 30, height: 48, interactionRadius: 50 },
  { id: "tag", x: 462, y: 252, width: 36, height: 48, interactionRadius: 50 },
  // Outside, left column.
  { id: "door", x: 152, y: 144, width: 36, height: 44, interactionRadius: 54 },
  { id: "ticket", x: 147, y: 250, width: 58, height: 36, interactionRadius: 54 },
  // Outside, right column.
  { id: "book", x: 613, y: 155, width: 34, height: 34, interactionRadius: 50 },
  { id: "piano", x: 611, y: 254, width: 30, height: 31, interactionRadius: 48 },
  // Resting by the lower-left wall.
  { id: "cat", x: 190, y: 330, width: 58, height: 44, interactionRadius: 54 },
] as const;

export function getRoomObjectLayout(objectId: string) {
  return roomObjectLayout.find((item) => item.id === objectId);
}
