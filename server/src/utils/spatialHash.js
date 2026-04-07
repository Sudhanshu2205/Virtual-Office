export class SpatialHash {
  constructor(cellSize) {
    this.cellSize = cellSize;
    this.buckets = new Map();
    this.playerCells = new Map();
  }

  getCellKey(position) {
    const cellX = Math.floor(position.x / this.cellSize);
    const cellY = Math.floor(position.y / this.cellSize);

    return `${cellX}:${cellY}`;
  }

  insert(playerId, position) {
    const key = this.getCellKey(position);

    if (!this.buckets.has(key)) {
      this.buckets.set(key, new Set());
    }

    this.buckets.get(key).add(playerId);
    this.playerCells.set(playerId, key);
  }

  update(playerId, position) {
    const nextKey = this.getCellKey(position);
    const currentKey = this.playerCells.get(playerId);

    if (currentKey === nextKey) {
      return;
    }

    if (currentKey && this.buckets.has(currentKey)) {
      const currentBucket = this.buckets.get(currentKey);
      currentBucket.delete(playerId);

      if (currentBucket.size === 0) {
        this.buckets.delete(currentKey);
      }
    }

    if (!this.buckets.has(nextKey)) {
      this.buckets.set(nextKey, new Set());
    }

    this.buckets.get(nextKey).add(playerId);
    this.playerCells.set(playerId, nextKey);
  }

  remove(playerId) {
    const key = this.playerCells.get(playerId);

    if (!key) {
      return;
    }

    const bucket = this.buckets.get(key);

    if (bucket) {
      bucket.delete(playerId);

      if (bucket.size === 0) {
        this.buckets.delete(key);
      }
    }

    this.playerCells.delete(playerId);
  }

  query(position) {
    const centerKey = this.getCellKey(position);
    const [baseX, baseY] = centerKey.split(":").map(Number);
    const nearbyPlayers = new Set();

    for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
      for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
        const key = `${baseX + offsetX}:${baseY + offsetY}`;
        const bucket = this.buckets.get(key);

        if (!bucket) {
          continue;
        }

        bucket.forEach((playerId) => nearbyPlayers.add(playerId));
      }
    }

    return nearbyPlayers;
  }
}
