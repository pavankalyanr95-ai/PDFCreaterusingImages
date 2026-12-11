export function closeBinaryMask(mask, width, height) {
  if (!(mask instanceof Uint8Array) || !Number.isInteger(width) || !Number.isInteger(height)
    || width < 1 || height < 1 || mask.length !== width * height) {
    throw new RangeError("The paper mask dimensions are invalid.");
  }

  const radius = 2;
  if (width <= radius * 2 || height <= radius * 2) return mask.slice();
  const horizontalDilation = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let found = false;
      for (let neighborX = Math.max(0, x - radius); neighborX <= Math.min(width - 1, x + radius); neighborX += 1) {
        if (mask[y * width + neighborX]) {
          found = true;
          break;
        }
      }
      if (found) horizontalDilation[y * width + x] = 1;
    }
  }

  const dilated = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      for (let neighborY = Math.max(0, y - radius); neighborY <= Math.min(height - 1, y + radius); neighborY += 1) {
        if (horizontalDilation[neighborY * width + x]) {
          dilated[y * width + x] = 1;
          break;
        }
      }
    }
  }

  const horizontalErosion = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = radius; x < width - radius; x += 1) {
      let filled = true;
      for (let neighborX = x - radius; neighborX <= x + radius; neighborX += 1) {
        if (!dilated[y * width + neighborX]) {
          filled = false;
          break;
        }
      }
      if (filled) horizontalErosion[y * width + x] = 1;
    }
  }

  const closed = new Uint8Array(mask.length);
  for (let y = radius; y < height - radius; y += 1) {
    for (let x = radius; x < width - radius; x += 1) {
      let filled = true;
      for (let neighborY = y - radius; neighborY <= y + radius && filled; neighborY += 1) {
        if (!horizontalErosion[neighborY * width + x]) {
          filled = false;
        }
      }
      if (filled) closed[y * width + x] = 1;
    }
  }
  return closed;
}

export function createPaperMask(pixels, width, height) {
  if (!(pixels instanceof Uint8Array || pixels instanceof Uint8ClampedArray)
    || !Number.isInteger(width) || !Number.isInteger(height)
    || width < 1 || height < 1 || pixels.length !== width * height * 4) {
    throw new RangeError("The paper image dimensions are invalid.");
  }

  const histogram = new Uint32Array(256);
  const borderHistogram = new Uint32Array(256);
  const borderWidth = Math.max(1, Math.round(Math.min(width, height) * 0.02));
  let borderPixels = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const brightness = Math.floor((pixels[offset] * 299 + pixels[offset + 1] * 587 + pixels[offset + 2] * 114) / 1000);
      histogram[brightness] += 1;
      if (x < borderWidth || x >= width - borderWidth || y < borderWidth || y >= height - borderWidth) {
        borderHistogram[brightness] += 1;
        borderPixels += 1;
      }
    }
  }

  const backgroundBrightness = histogramMedian(borderHistogram, borderPixels);
  const threshold = Math.max(65, Math.min(245,
    Math.max(backgroundBrightness + 10, otsuThreshold(histogram, width * height) - 4)));
  const mask = new Uint8Array(width * height);
  let count = 0;
  for (let pixelIndex = 0; pixelIndex < mask.length; pixelIndex += 1) {
    const offset = pixelIndex * 4;
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    const maximum = Math.max(red, green, blue);
    const minimum = Math.min(red, green, blue);
    const saturation = maximum === 0 ? 0 : (maximum - minimum) / maximum;
    if (pixels[offset + 3] > 0 && (red * 299 + green * 587 + blue * 114) / 1000 >= threshold && saturation <= 0.42) {
      mask[pixelIndex] = 1;
      count += 1;
    }
  }
  return { mask, count, threshold };
}

function histogramMedian(histogram, count) {
  const middle = Math.ceil(count / 2);
  let cumulative = 0;
  for (let brightness = 0; brightness < histogram.length; brightness += 1) {
    cumulative += histogram[brightness];
    if (cumulative >= middle) return brightness;
  }
  return 0;
}

function otsuThreshold(histogram, count) {
  let totalBrightness = 0;
  for (let brightness = 0; brightness < histogram.length; brightness += 1) {
    totalBrightness += brightness * histogram[brightness];
  }

  let backgroundCount = 0;
  let backgroundBrightness = 0;
  let bestVariance = -1;
  let threshold = 0;
  for (let brightness = 0; brightness < histogram.length; brightness += 1) {
    backgroundCount += histogram[brightness];
    if (!backgroundCount) continue;
    const foregroundCount = count - backgroundCount;
    if (!foregroundCount) break;
    backgroundBrightness += brightness * histogram[brightness];
    const backgroundMean = backgroundBrightness / backgroundCount;
    const foregroundMean = (totalBrightness - backgroundBrightness) / foregroundCount;
    const variance = backgroundCount * foregroundCount * (backgroundMean - foregroundMean) ** 2;
    if (variance > bestVariance) {
      bestVariance = variance;
      threshold = brightness;
    }
  }
  return threshold;
}

export function findLargestPaperRegion(mask, width, height) {
  const paperMask = closeBinaryMask(mask, width, height);
  const visited = new Uint8Array(mask.length);
  const queue = new Int32Array(mask.length);
  let largest = null;

  for (let start = 0; start < mask.length; start += 1) {
    if (!paperMask[start] || visited[start]) continue;

    let head = 0;
    let tail = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    const extremes = Array.from({ length: 8 }, () => ({ score: Infinity, point: null }));
    queue[tail++] = start;
    visited[start] = 1;

    while (head < tail) {
      const point = queue[head++];
      const x = point % width;
      const y = Math.floor(point / width);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      if (x < extremes[0].score) extremes[0] = { score: x, point: { x, y } };
      if (-x < extremes[1].score) extremes[1] = { score: -x, point: { x, y } };
      if (y < extremes[2].score) extremes[2] = { score: y, point: { x, y } };
      if (-y < extremes[3].score) extremes[3] = { score: -y, point: { x, y } };
      if (x + y < extremes[4].score) extremes[4] = { score: x + y, point: { x, y } };
      if (-x - y < extremes[5].score) extremes[5] = { score: -x - y, point: { x, y } };
      if (x - y < extremes[6].score) extremes[6] = { score: x - y, point: { x, y } };
      if (-x + y < extremes[7].score) extremes[7] = { score: -x + y, point: { x, y } };

      if (x > 0 && paperMask[point - 1] && !visited[point - 1]) {
        visited[point - 1] = 1;
        queue[tail++] = point - 1;
      }
      if (x + 1 < width && paperMask[point + 1] && !visited[point + 1]) {
        visited[point + 1] = 1;
        queue[tail++] = point + 1;
      }
      if (y > 0 && paperMask[point - width] && !visited[point - width]) {
        visited[point - width] = 1;
        queue[tail++] = point - width;
      }
      if (y + 1 < height && paperMask[point + width] && !visited[point + width]) {
        visited[point + width] = 1;
        queue[tail++] = point + width;
      }
    }

    if (!largest || tail > largest.count) {
      largest = {
        count: tail,
        minX,
        minY,
        maxX,
        maxY,
        extremePoints: extremes.map((extreme) => extreme.point)
      };
    }
  }
  return largest;
}

export function fitPaperQuadrilateral(points, width, height) {
  const unique = [];
  for (const point of points) {
    if (point && !unique.some((candidate) => Math.hypot(candidate.x - point.x, candidate.y - point.y) < 2)) {
      unique.push(point);
    }
  }
  const hull = convexHull(unique);
  if (hull.length < 3) return null;
  if (hull.length === 3) {
    // Complete a detected three-corner page from the corner where its visible edges meet.
    const diagonalCorner = largestTriangleAngle(hull);
    const missing = {
      x: hull[(diagonalCorner + 1) % 3].x + hull[(diagonalCorner + 2) % 3].x - hull[diagonalCorner].x,
      y: hull[(diagonalCorner + 1) % 3].y + hull[(diagonalCorner + 2) % 3].y - hull[diagonalCorner].y
    };
    const quadrilateral = [];
    for (let index = 0; index < 3; index += 1) {
      quadrilateral.push(hull[index]);
      if (index === (diagonalCorner + 1) % 3) quadrilateral.push(missing);
    }
    return validPaperQuadrilateral(quadrilateral, width, height) ? normalizePaperCorners(quadrilateral) : null;
  }
  if (hull.length === 4) return validPaperQuadrilateral(hull, width, height) ? normalizePaperCorners(hull) : null;

  let best = null;
  let bestArea = 0;
  for (let first = 0; first < hull.length - 3; first += 1) {
    for (let second = first + 1; second < hull.length - 2; second += 1) {
      for (let third = second + 1; third < hull.length - 1; third += 1) {
        for (let fourth = third + 1; fourth < hull.length; fourth += 1) {
          const candidate = [hull[first], hull[second], hull[third], hull[fourth]];
          const area = polygonArea(candidate);
          if (area > bestArea && validPaperQuadrilateral(candidate, width, height)) {
            best = candidate;
            bestArea = area;
          }
        }
      }
    }
  }
  return best ? normalizePaperCorners(best) : null;
}

export function isValidPaperQuadrilateral(corners, width, height) {
  return Array.isArray(corners) && corners.length === 4
    && corners.every((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y))
    && validPaperQuadrilateral(corners, width, height);
}

function normalizePaperCorners(corners) {
  const start = corners.reduce((best, point, index) =>
    point.x + point.y < corners[best].x + corners[best].y ? index : best, 0);
  const forward = corners[(start + 1) % corners.length];
  const backward = corners[(start + corners.length - 1) % corners.length];
  const step = forward.x >= backward.x ? 1 : -1;
  return corners.map((_, offset) => corners[(start + step * offset + corners.length) % corners.length]);
}

function convexHull(points) {
  const sorted = [...points].sort((first, second) => first.x - second.x || first.y - second.y);
  if (sorted.length <= 2) return sorted;
  const cross = (origin, first, second) =>
    (first.x - origin.x) * (second.y - origin.y) - (first.y - origin.y) * (second.x - origin.x);
  const lower = [];
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), point) <= 0) lower.pop();
    lower.push(point);
  }
  const upper = [];
  for (const point of [...sorted].reverse()) {
    while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), point) <= 0) upper.pop();
    upper.push(point);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function largestTriangleAngle(points) {
  let largest = -Infinity;
  let corner = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const first = points[(index + 1) % 3];
    const second = points[(index + 2) % 3];
    const firstVector = { x: first.x - current.x, y: first.y - current.y };
    const secondVector = { x: second.x - current.x, y: second.y - current.y };
    const cosine = (firstVector.x * secondVector.x + firstVector.y * secondVector.y)
      / (Math.hypot(firstVector.x, firstVector.y) * Math.hypot(secondVector.x, secondVector.y));
    const angle = Math.acos(Math.max(-1, Math.min(1, cosine)));
    if (angle > largest) {
      largest = angle;
      corner = index;
    }
  }
  return corner;
}

function validPaperQuadrilateral(corners, width, height) {
  if (corners.some((corner) => corner.x < -width * 0.04 || corner.x > width * 1.04
    || corner.y < -height * 0.04 || corner.y > height * 1.04)) return false;
  let direction = 0;
  for (let index = 0; index < corners.length; index += 1) {
    const first = corners[index];
    const second = corners[(index + 1) % corners.length];
    const third = corners[(index + 2) % corners.length];
    const cross = (second.x - first.x) * (third.y - second.y)
      - (second.y - first.y) * (third.x - second.x);
    if (Math.abs(cross) < 1) return false;
    if (direction && Math.sign(cross) !== direction) return false;
    direction = Math.sign(cross);
  }
  return polygonArea(corners) > width * height * 0.08;
}

function polygonArea(points) {
  return Math.abs(points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0)) / 2;
}
