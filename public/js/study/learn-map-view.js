// The Learn map's geometry (strategy "The Learn map": drawn from the course data, never by hand; works like a map app). Pure: no DOM, so the
// tests check it in Node and the page only draws what it says.
//
//   unitSpots(course) → Map(unit id → [x, y]): each unit at its place (map-outline.js project, the outline's own projection); several
//     units at one place on a small circle around it, in the plan's order, so none hides another
//   startView(frame, spot, aspect) → { x, y, w, h }: the view box it opens on, centred on the learner's unit (or the frame's middle), about
//     a third of the country wide (OPEN_ZOOM), the aspect the screen's
//   zoomView(view, factor, [px, py], frame) → the view zoomed by factor (above 1 closer) about a point of the map, kept within the zoom limits
//     (MIN_WIDTH to the whole frame) and the frame
//   panView(view, dx, dy, frame) → the view moved by so many map units, kept within the frame
//   clampView(view, frame) → the view inside the frame (a view wider than the frame is centred on it)

import { project } from "./map-outline.js";

/** How much of the frame's width the map opens on, and how close it may zoom (in map units: the frame is 1000 wide). */
export const OPEN_ZOOM = 0.42;
export const MIN_WIDTH = 120;
/** How far from its place a unit sits when its place has several (map units). */
export const SPREAD = 26;

/** Map(unit id → [x, y]); see the top of this file. */
export function unitSpots(course) {
  const frame = frameOfMap(course.map);
  const byPlace = new Map();
  for (const unit of course.plan.units) byPlace.set(unit.place, [...(byPlace.get(unit.place) ?? []), unit.id]);
  const spots = new Map();
  for (const [placeId, ids] of byPlace) {
    const place = course.places[placeId];
    const [x, y] = project(place.lon, place.lat, frame);
    if (ids.length === 1) spots.set(ids[0], [x, y]);
    else ids.forEach((id, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / ids.length;
      spots.set(id, [Math.round((x + SPREAD * Math.cos(angle)) * 10) / 10, Math.round((y + SPREAD * Math.sin(angle)) * 10) / 10]);
    });
  }
  return spots;
}

/** The frame the outline was drawn in, with what project() needs (the map file keeps its bounds and width). */
export function frameOfMap(map) {
  const { west, south, east, north, width } = map.frame;
  const k = Math.cos(((south + north) / 2) * Math.PI / 180);
  const scale = width / ((east - west) * k);
  return { west, south, east, north, width, height: Math.round((north - south) * scale), k, scale };
}

/** The view box the map opens on; see the top of this file. */
export function startView(frame, spot, aspect) {
  const w = frame.width * OPEN_ZOOM;
  const h = w / aspect;
  const [cx, cy] = spot ?? [frame.width / 2, frame.height / 2];
  return clampView({ x: cx - w / 2, y: cy - h / 2, w, h }, frame);
}

/** The view zoomed about a point; see the top of this file. */
export function zoomView(view, factor, [px, py], frame) {
  const most = Math.max(frame.width, frame.height * (view.w / view.h));
  const w = Math.min(most, Math.max(MIN_WIDTH, view.w / factor));
  const s = w / view.w;
  return clampView({ x: px - (px - view.x) * s, y: py - (py - view.y) * s, w, h: view.h * s }, frame);
}

/** The view moved; see the top of this file. */
export const panView = (view, dx, dy, frame) => clampView({ ...view, x: view.x + dx, y: view.y + dy }, frame);

/** The view inside the frame; see the top of this file. */
export function clampView(view, frame) {
  const fit = (start, size, total) => (size >= total ? (total - size) / 2 : Math.min(Math.max(start, 0), total - size));
  return { ...view, x: fit(view.x, view.w, frame.width), y: fit(view.y, view.h, frame.height) };
}
