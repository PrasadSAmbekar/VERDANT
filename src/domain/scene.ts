import type { SceneDocument } from './types';

export interface SceneValidation { valid: boolean; errors: string[] }

export function validateSceneDocument(value: unknown): SceneValidation {
  const errors: string[] = [];
  if (!value || typeof value !== 'object') return { valid: false, errors: ['Scene must be an object.'] };
  const scene = value as Partial<SceneDocument>;
  if (scene.schemaVersion !== 1) errors.push('Unsupported scene schema version.');
  if (scene.units !== 'm') errors.push('Scene units must be metres.');
  if (!scene.room || typeof scene.room !== 'object') errors.push('Room dimensions are required.');
  else {
    for (const key of ['width', 'length', 'height'] as const) {
      const dimension = scene.room[key];
      if (typeof dimension !== 'number' || !Number.isFinite(dimension) || dimension <= 0 || dimension > 30) {
        errors.push(`Room ${key} must be a positive number up to 30 metres.`);
      }
    }
  }
  if (!Array.isArray(scene.objects)) errors.push('Scene objects must be an array.');
  else {
    const ids = new Set<string>();
    for (const object of scene.objects) {
      if (!object || typeof object.id !== 'string' || !object.id) errors.push('Each scene object needs an ID.');
      else if (ids.has(object.id)) errors.push(`Duplicate scene object ID: ${object.id}.`);
      else ids.add(object.id);
      if (!object || typeof object.assetId !== 'string' || !object.assetId) errors.push('Each scene object needs an asset ID.');
      for (const axis of ['x', 'y', 'z'] as const) {
        if (typeof object?.position?.[axis] !== 'number' || !Number.isFinite(object.position[axis])) {
          errors.push(`Object ${object?.id ?? '(unknown)'} has an invalid ${axis} position.`);
        }
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function clampRoomPosition(x: number, z: number, roomWidth: number, roomLength: number, objectWidth = 0.3, objectDepth = 0.3) {
  return {
    x: Math.max(-roomWidth / 2 + objectWidth / 2, Math.min(roomWidth / 2 - objectWidth / 2, x)),
    y: 0,
    z: Math.max(-roomLength / 2 + objectDepth / 2, Math.min(roomLength / 2 - objectDepth / 2, z)),
  };
}
