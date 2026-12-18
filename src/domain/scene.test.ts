import { describe, expect, it } from 'vitest';
import { clampRoomPosition, validateSceneDocument } from './scene';

const validScene = {
  schemaVersion: 1,
  units: 'm',
  room: { id: 'room_1', roomType: 'living-room', width: 4.2, length: 3.6, height: 2.7, floorMaterial: 'oak', wallMaterial: 'warm-white' },
  objects: [{ id: 'object_1', assetId: 'monstera-120', position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 }, scale: { x: 1, y: 1, z: 1 }, placementType: 'floor' }],
};

describe('scene domain', () => {
  it('accepts a versioned metric scene', () => {
    expect(validateSceneDocument(validScene).valid).toBe(true);
  });
  it('rejects invalid dimensions and duplicate object IDs', () => {
    const invalid = structuredClone(validScene);
    invalid.room.width = -1;
    invalid.objects.push({ ...invalid.objects[0] });
    const result = validateSceneDocument(invalid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((error) => error.includes('width'))).toBe(true);
    expect(result.errors.some((error) => error.includes('Duplicate'))).toBe(true);
  });
  it('clamps a dragged object inside the room bounds', () => {
    expect(clampRoomPosition(9, -9, 4, 3, 0.8, 0.6)).toEqual({ x: 1.6, y: 0, z: -1.2 });
  });
});
