/**
 * Module: roomScene.ts
 * Description: The landing page's 3D room. One three.js scene drawn twice per frame:
 * left of the divider as a lit, dark render (the Professional side), right of it as a
 * black-on-white line drawing (the Interactive side). Because both halves come from the
 * same geometry and camera, the divider reads as one room seen two ways.
 *
 * Loaded with a dynamic import so three.js never blocks the landing page's first paint.
 */
import gsap from "gsap";
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";

/** Normalised (0..1) stage coordinates of a point in the room, for HTML overlays. */
export type StagePoint = { x: number; y: number };

export type RoomSceneOptions = {
  /** Image shown on the laptop screen. */
  screenSrc: string;
  /** Skip the build-up animation, the pointer turn and the camera flight. */
  reducedMotion: boolean;
  /** Called after each drawn frame with overlay anchor positions. */
  onFrame?: (anchors: { me: StagePoint; cat: StagePoint }) => void;
};

export type RoomScene = {
  /** Divider position as a fraction of the stage width (0 = all drawing, 1 = all render). */
  setSplit: (split: number) => void;
  /** Pointer position over the stage, each axis in -1..1; turns the room a few degrees. */
  setPointer: (x: number, y: number) => void;
  /** Flies the camera into the laptop screen. Resolves when the screen fills the view. */
  flyToLaptop: () => Promise<void>;
  dispose: () => void;
};

// Room footprint in metres: x runs along the right (window) wall, z along the left (door) wall.
const ROOM_W = 6;
const ROOM_D = 5;
const ROOM_H = 3.8;
const WALL_T = 0.12;

const CAMERA_FOV = 22;
const CAMERA_TARGET = new Vector3(2.75, 1.3, 2.35);
const CAMERA_DIRECTION = new Vector3(1, 0.8, 1.06).normalize();
// Furthest the pointer can turn the room, in radians (about 4 degrees).
const MAX_TURN = 0.07;

const COLORS = {
  floor: 0x2a2a2f,
  wallRight: 0x4a4a52,
  wallLeft: 0x3a3a41,
  trim: 0x5a5a62,
  furniture: 0x5c5c64,
  furnitureDark: 0x404047,
  rug: 0x34343b,
  paper: 0xe8e8ed,
  blue: 0x2997ff,
  ink: 0x1d1d1f,
};

/**
 * Creates the room scene on a canvas and starts drawing it.
 *
 * Parameters
 * ----------
 * canvas : HTMLCanvasElement
 *     Canvas to draw into; it is sized to its CSS box.
 * options : RoomSceneOptions
 *     Screen image, motion preference and overlay callback.
 *
 * Returns
 * -------
 * RoomScene
 *     Controls for the divider, pointer and camera flight.
 *
 * Raises
 * ------
 * Error
 *     When WebGL is unavailable; the caller shows the static fallback instead.
 */
export function createRoomScene(canvas: HTMLCanvasElement, options: RoomSceneOptions): RoomScene {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.05, 100);
  const cameraTarget = CAMERA_TARGET.clone();

  // Pivot at the room's centre so the pointer turn rotates the room in place.
  const pivot = new Group();
  pivot.position.set(ROOM_W / 2, 0, ROOM_D / 2);
  const room = new Group();
  room.position.set(-ROOM_W / 2, 0, -ROOM_D / 2);
  pivot.add(room);
  scene.add(pivot);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Lines for the two passes: faint white on the render, dark ink on the drawing.
  const renderEdge = track(new LineBasicMaterial({ color: 0xffffff, opacity: 0.24, transparent: true }));
  const drawingEdge = track(new LineBasicMaterial({ color: COLORS.ink, opacity: 0.88, transparent: true }));
  const drawingFill = track(new MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));

  const solid = (color: number, extra: Partial<{ emissive: number; emissiveIntensity: number; roughness: number }> = {}) =>
    track(
      new MeshStandardMaterial({
        color,
        roughness: extra.roughness ?? 0.88,
        metalness: 0.05,
        emissive: extra.emissive ?? 0x000000,
        emissiveIntensity: extra.emissiveIntensity ?? 1,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );

  /** Adds both edge overlays to a mesh: layer 1 for the render, layer 2 for the drawing. */
  const outline = (mesh: Mesh) => {
    const edges = track(new EdgesGeometry(mesh.geometry, 25));
    const forRender = new LineSegments(edges, renderEdge);
    forRender.layers.set(1);
    const forDrawing = new LineSegments(edges, drawingEdge);
    forDrawing.layers.set(2);
    mesh.add(forRender, forDrawing);
    return mesh;
  };

  /** Axis-aligned box from min/max corners, outlined for both passes. */
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, material: Material) => {
    const mesh = new Mesh(track(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), material);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return outline(mesh);
  };

  /** Groups pieces that drop in together during the build-up. */
  const piece = (...children: Object3D[]) => {
    const group = new Group();
    group.add(...children);
    room.add(group);
    return group;
  };

  // ---------- Shell ----------
  const floorMat = solid(COLORS.floor);
  const shell = piece(
    box(0, ROOM_W, -0.12, 0, 0, ROOM_D, floorMat),
    box(-WALL_T, ROOM_W, 0, ROOM_H, -WALL_T, 0, solid(COLORS.wallRight)),
    box(-WALL_T, 0, 0, ROOM_H, 0, ROOM_D, solid(COLORS.wallLeft)),
  );
  const walls = shell.children.slice(1);

  // Floorboards: thin lines across the floor in both passes.
  const boardPoints: number[] = [];
  for (let z = 0.85; z < ROOM_D; z += 0.85) boardPoints.push(0, 0.002, z, ROOM_W, 0.002, z);
  const boards = track(new BufferGeometry());
  boards.setAttribute("position", new Float32BufferAttribute(boardPoints, 3));
  const boardsRender = new LineSegments(boards, track(new LineBasicMaterial({ color: 0xffffff, opacity: 0.05, transparent: true })));
  boardsRender.layers.set(1);
  const boardsDrawing = new LineSegments(boards, track(new LineBasicMaterial({ color: COLORS.ink, opacity: 0.18, transparent: true })));
  boardsDrawing.layers.set(2);
  shell.add(boardsRender, boardsDrawing);

  // ---------- Window, ticket and watch on the right wall ----------
  const windowTexture = track(gradientTexture(["#6ed9f5", "#8f9cff", "#b8a7ff"]));
  const windowMat = track(new MeshBasicMaterial({ map: windowTexture, toneMapped: false, transparent: true, opacity: 0.75 }));
  const frameMat = solid(0x0d0d0e);
  const windowPiece = piece(
    box(4.55, 5.65, 1.85, 3.25, 0, 0.03, windowMat),
    box(5.08, 5.12, 1.85, 3.25, 0, 0.06, frameMat),
    box(4.55, 5.65, 2.53, 2.57, 0, 0.06, frameMat),
  );

  const ticketTexture = track(ticketCanvasTexture());
  const ticket = piece(box(1.35, 2.15, 2.45, 2.85, 0, 0.025, track(new MeshStandardMaterial({ map: ticketTexture, roughness: 0.7 }))));

  const watch = new Group();
  watch.position.set(3.7, 2.7, 0);
  const strapMat = solid(0x2a2a2e);
  const bezel = outline(new Mesh(track(new CylinderGeometry(0.4, 0.4, 0.06, 40)), solid(COLORS.trim)));
  bezel.rotation.x = Math.PI / 2;
  bezel.position.z = 0.04;
  const face = new Mesh(track(new CylinderGeometry(0.33, 0.33, 0.02, 40)), solid(0x0b0b0c));
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.08;
  const handMat = track(new MeshBasicMaterial({ color: 0xf5f5f7 }));
  const hourHand = new Mesh(track(new BoxGeometry(0.03, 0.2, 0.01)), handMat);
  hourHand.position.set(0, 0.1, 0.095);
  const minuteHand = new Mesh(track(new BoxGeometry(0.03, 0.16, 0.01)), handMat);
  minuteHand.position.set(0.07, -0.04, 0.095);
  minuteHand.rotation.z = Math.PI / 2.6;
  watch.add(
    box(-0.15, 0.15, 0.38, 0.85, 0, 0.04, strapMat),
    box(-0.15, 0.15, -0.85, -0.38, 0, 0.04, strapMat),
    bezel,
    face,
    hourHand,
    minuteHand,
  );
  const watchPiece = piece(watch);

  // ---------- Door with a resume tag on the left wall ----------
  const doorMat = solid(COLORS.furnitureDark);
  const doorPiece = piece(
    box(0, 0.05, 0, 2.55, 3.3, 4.45, doorMat),
    box(0.05, 0.07, 0.25, 2.3, 3.45, 4.3, solid(0x1b1b1e)),
    box(0.07, 0.17, 1.2, 1.28, 4.15, 4.23, solid(0xc7c7cc)),
    box(0.1, 0.13, 0.82, 1.12, 4.1, 4.3, track(new MeshStandardMaterial({ color: 0xf5f5f7, roughness: 0.6 }))),
  );

  // ---------- Bookshelf against the left wall ----------
  const shelfMat = solid(COLORS.furnitureDark);
  const shelf = new Group();
  shelf.add(
    box(0, 0.7, 0, 2.95, 0.4, 0.48, shelfMat),
    box(0, 0.7, 0, 2.95, 2.32, 2.4, shelfMat),
    box(0, 0.7, 2.87, 2.95, 0.4, 2.4, shelfMat),
    box(0, 0.7, 0, 0.08, 0.4, 2.4, shelfMat),
    box(0, 0.7, 0.98, 1.04, 0.48, 2.32, shelfMat),
    box(0, 0.7, 1.94, 2.0, 0.48, 2.32, shelfMat),
  );
  const bookColors = [0x48484e, 0x3a3a40, COLORS.blue, 0x5a5a62, 0x8e8aa8, 0x55555c, 0x3a3a40, 0x6e6e76];
  const books: [number, number, number, number][] = [
    // [shelf base y, z start, thickness, height]
    [1.04, 0.6, 0.14, 0.72], [1.04, 0.76, 0.12, 0.62], [1.04, 0.9, 0.16, 0.8], [1.04, 1.12, 0.12, 0.66], [1.04, 1.26, 0.14, 0.56],
    [2.0, 0.62, 0.13, 0.62], [2.0, 0.77, 0.17, 0.72], [2.0, 1.0, 0.14, 0.58],
  ];
  books.forEach(([y, z, t, h], index) => {
    const color = bookColors[index % bookColors.length];
    shelf.add(box(0.08, 0.56, y, y + h, z, z + t, solid(color, color === COLORS.blue ? { emissive: COLORS.blue, emissiveIntensity: 0.25 } : {})));
  });
  const shelfPiece = piece(shelf);

  // ---------- Rug ----------
  const rugPiece = piece(box(1.3, 4.1, 0, 0.02, 1.95, 3.85, solid(COLORS.rug)));

  // ---------- Desk with the laptop and phone ----------
  const deskMat = solid(COLORS.furniture);
  const legMat = solid(COLORS.trim);
  const DESK_Y = 1.22;
  const desk = new Group();
  desk.add(
    box(2.55, 5.45, DESK_Y - 0.08, DESK_Y, 0, 1.3, deskMat),
    box(2.65, 2.73, 0, DESK_Y - 0.08, 1.12, 1.2, legMat),
    box(5.27, 5.35, 0, DESK_Y - 0.08, 1.12, 1.2, legMat),
    box(2.65, 2.73, 0, DESK_Y - 0.08, 0.1, 0.18, legMat),
    box(5.27, 5.35, 0, DESK_Y - 0.08, 0.1, 0.18, legMat),
  );
  const deskPiece = piece(desk);

  const laptop = new Group();
  laptop.position.set(3.95, DESK_Y, 0.42);
  const bodyMat = solid(0xc7c7cc, { roughness: 0.45 });
  laptop.add(box(-0.52, 0.52, 0, 0.045, 0, 0.7, bodyMat));
  // The lid hinges at the back edge of the base and leans back a little past upright.
  const lid = new Group();
  lid.rotation.x = -0.22;
  lid.add(box(-0.52, 0.52, 0, 0.68, -0.035, 0, solid(COLORS.ink, { roughness: 0.4 })));
  const screenTexture = track(new TextureLoader().load(options.screenSrc, () => requestDraw()));
  screenTexture.colorSpace = SRGBColorSpace;
  const screen = new Mesh(track(new PlaneGeometry(0.96, 0.54)), track(new MeshBasicMaterial({ map: screenTexture, toneMapped: false })));
  screen.position.set(0, 0.35, 0.002);
  lid.add(screen);
  laptop.add(lid);
  const phone = box(4.75, 4.99, DESK_Y, DESK_Y + 0.025, 0.72, 1.14, solid(0x0b0b0c, { emissive: COLORS.blue, emissiveIntensity: 0.18 }));
  const laptopPiece = piece(laptop, phone);

  // ---------- Light ----------
  scene.add(new AmbientLight(0xbfc8ff, 1.6));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(7, 9, 8);
  scene.add(key);
  const screenGlow = new PointLight(COLORS.blue, 9, 6, 1.2);
  screenGlow.position.set(3.95, DESK_Y + 0.5, 1.2);
  room.add(screenGlow);
  const windowGlow = new PointLight(0xb8a7ff, 4, 5, 1.4);
  windowGlow.position.set(5.1, 2.4, 0.6);
  room.add(windowGlow);

  // Overlay anchors: where the pixel character and the cat stand on the floor.
  const meAnchor = new Vector3(4.15, 0, 2.35);
  const catAnchor = new Vector3(5.2, 0, 2.05);
  room.add(anchorObject(meAnchor), anchorObject(catAnchor));

  // ---------- State and drawing ----------
  let width = 1;
  let height = 1;
  let split = 0.54;
  let flying = false;
  let frame = 0;
  let disposed = false;
  const turn = { x: 0, y: 0 };
  const turnTarget = { x: 0, y: 0 };
  const drawingBackground = new Color(0xffffff);
  const project = new Vector3();

  const placeCamera = () => {
    if (flying) return;
    // Narrow stages need the camera further back so the whole room still fits.
    const aspect = width / height;
    const distance = 21 * Math.max(1, 1.62 / aspect);
    camera.position.copy(cameraTarget).addScaledVector(CAMERA_DIRECTION, distance);
    camera.position.y += turn.y * 1.2;
    camera.lookAt(cameraTarget);
  };

  const toStage = (local: Vector3): StagePoint => {
    project.copy(local);
    room.localToWorld(project);
    project.project(camera);
    return { x: (project.x + 1) / 2, y: (1 - project.y) / 2 };
  };

  const draw = () => {
    frame = 0;
    if (disposed) return;
    // Ease the pointer turn so the room settles instead of snapping.
    turn.x += (turnTarget.x - turn.x) * 0.12;
    turn.y += (turnTarget.y - turn.y) * 0.12;
    pivot.rotation.y = turn.x * MAX_TURN;
    placeCamera();

    const dividerPx = Math.round(width * split);
    renderer.setScissorTest(true);

    // Left: the lit render on the stage's own (transparent) background.
    if (dividerPx > 0) {
      renderer.setScissor(0, 0, dividerPx, height);
      scene.background = null;
      scene.overrideMaterial = null;
      camera.layers.set(0);
      camera.layers.enable(1);
      renderer.render(scene, camera);
    }

    // Right: white faces hide the lines behind them, then the ink lines draw on top.
    if (dividerPx < width) {
      renderer.setScissor(dividerPx, 0, width - dividerPx, height);
      scene.background = drawingBackground;
      scene.overrideMaterial = drawingFill;
      camera.layers.set(0);
      renderer.render(scene, camera);
      renderer.autoClear = false;
      scene.background = null;
      scene.overrideMaterial = null;
      camera.layers.set(2);
      renderer.render(scene, camera);
      renderer.autoClear = true;
    }

    renderer.setScissorTest(false);
    options.onFrame?.({ me: toStage(meAnchor), cat: toStage(catAnchor) });

    const settling = Math.abs(turnTarget.x - turn.x) > 0.001 || Math.abs(turnTarget.y - turn.y) > 0.001;
    if (settling) requestDraw();
  };

  function requestDraw() {
    if (!frame && !disposed) frame = window.requestAnimationFrame(draw);
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestDraw();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  // ---------- Build-up: walls rise, then furniture drops in one piece at a time ----------
  const pieces = [rugPiece, shelfPiece, deskPiece, laptopPiece, doorPiece, windowPiece, watchPiece, ticket];
  const timeline = gsap.timeline({ onUpdate: requestDraw, onComplete: requestDraw });
  if (!options.reducedMotion) {
    timeline.from(walls.map((wall) => wall.scale), { y: 0.001, duration: 0.5, ease: "power3.out" }, 0);
    timeline.from(walls.map((wall) => wall.position), { y: 0, duration: 0.5, ease: "power3.out" }, 0);
    pieces.forEach((item, index) => {
      // Hidden until its turn, so nothing hangs above the room while it waits to drop.
      const at = 0.3 + index * 0.075;
      item.visible = false;
      timeline.fromTo(
        item.position,
        { y: 1.8 },
        {
          y: 0,
          duration: 0.6,
          ease: "back.out(1.3)",
          onStart: () => {
            item.visible = true;
          },
        },
        at,
      );
    });
  }

  return {
    setSplit(next) {
      split = Math.min(1, Math.max(0, next));
      requestDraw();
    },
    setPointer(x, y) {
      if (options.reducedMotion) return;
      turnTarget.x = x;
      turnTarget.y = y;
      requestDraw();
    },
    flyToLaptop() {
      if (options.reducedMotion) return Promise.resolve();
      flying = true;
      timeline.progress(1);
      pieces.forEach((item) => {
        item.visible = true;
      });
      // Freeze the pointer turn so the screen holds still while the camera approaches it.
      turnTarget.x = turn.x;
      turnTarget.y = turn.y;
      const screenCentre = new Vector3();
      screen.getWorldPosition(screenCentre);
      const normal = new Vector3(0, 0, 1).transformDirection(screen.matrixWorld);
      const end = screenCentre.clone().addScaledVector(normal, 0.85);
      const look = cameraTarget.clone();
      return new Promise((resolve) => {
        gsap.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: 1.05, ease: "power3.inOut" });
        gsap.to(look, {
          x: screenCentre.x,
          y: screenCentre.y,
          z: screenCentre.z,
          duration: 1.05,
          ease: "power3.inOut",
          onUpdate: () => {
            camera.lookAt(look);
            requestDraw();
          },
          onComplete: () => resolve(),
        });
      });
    },
    dispose() {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      timeline.kill();
      gsap.killTweensOf(camera.position);
      resizeObserver.disconnect();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}

/** An invisible marker so anchors follow the room's transform. */
function anchorObject(point: Vector3): Object3D {
  const marker = new Group();
  marker.position.copy(point);
  return marker;
}

/** Vertical gradient for the night window. */
function gradientTexture(stops: string[]): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    stops.forEach((stop, index) => gradient.addColorStop(index / (stops.length - 1), stop));
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The pinned ticket: pale card, blue band, perforated stub. */
function ticketCanvasTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#e8e8ed";
    context.fillRect(0, 0, 128, 64);
    context.fillStyle = "#2997ff";
    context.fillRect(8, 8, 74, 14);
    context.fillStyle = "#86868b";
    for (let y = 4; y < 60; y += 8) context.fillRect(98, y, 2, 4);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
