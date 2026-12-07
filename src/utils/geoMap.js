// Lightweight RFC 7946 GeoJSON + TopoJSON decoder, vertex simplifier, and SVG projection utilities
// Zero external dependencies — optimized for both 26-district and 670-mandal Andhra Pradesh maps.

/**
 * Decode a TopoJSON Topology object into a standard GeoJSON FeatureCollection.
 */
export function topojsonToGeojson(topology) {
  if (!topology || topology.type !== 'Topology' || !topology.objects) {
    return null;
  }
  const objectKeys = Object.keys(topology.objects);
  if (objectKeys.length === 0) return null;

  const targetObj = topology.objects[objectKeys[0]];
  const scale = topology.transform?.scale || [1, 1];
  const translate = topology.transform?.translate || [0, 0];

  const decodedArcs = (topology.arcs || []).map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map((point) => {
      x += point[0];
      y += point[1];
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });

  const stitchRing = (arcIndices) => {
    const coords = [];
    arcIndices.forEach((idx) => {
      const reversed = idx < 0;
      const arc = decodedArcs[reversed ? ~idx : idx];
      if (!arc) return;
      const pts = reversed ? [...arc].reverse() : arc;
      for (let i = 0; i < pts.length; i++) {
        if (coords.length > 0 && i === 0) continue;
        coords.push(pts[i]);
      }
    });
    return coords;
  };

  const decodeGeometry = (geom) => {
    if (!geom) return null;
    if (geom.type === 'Polygon') {
      return {
        type: 'Polygon',
        coordinates: geom.arcs.map(stitchRing),
      };
    }
    if (geom.type === 'MultiPolygon') {
      return {
        type: 'MultiPolygon',
        coordinates: geom.arcs.map((poly) => poly.map(stitchRing)),
      };
    }
    return null;
  };

  const geometries = targetObj.type === 'GeometryCollection' ? targetObj.geometries : [targetObj];
  const features = geometries
    .map((g, idx) => {
      const geometry = decodeGeometry(g);
      if (!geometry) return null;
      return {
        type: 'Feature',
        id: g.id ?? idx,
        properties: g.properties || {},
        geometry,
      };
    })
    .filter(Boolean);

  return {
    type: 'FeatureCollection',
    features,
  };
}

/**
 * Compute geographic bounding box [minLng, minLat, maxLng, maxLat] for a FeatureCollection.
 */
export function computeGeoBounds(featureCollection) {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  const visitRing = (ring) => {
    for (let i = 0; i < ring.length; i++) {
      const [lng, lat] = ring[i];
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  };

  (featureCollection?.features || []).forEach((f) => {
    const geom = f?.geometry;
    if (!geom) return;
    if (geom.type === 'Polygon') {
      geom.coordinates.forEach(visitRing);
    } else if (geom.type === 'MultiPolygon') {
      geom.coordinates.forEach((poly) => poly.forEach(visitRing));
    }
  });

  if (!Number.isFinite(minLng)) {
    return [76.7, 12.6, 84.8, 19.2];
  }
  return [minLng, minLat, maxLng, maxLat];
}

/**
 * Create an aspect-ratio-preserving equirectangular projection (cosine-corrected for AP ~16°N)
 * mapping [lng, lat] -> [svgX, svgY].
 */
export function createProjector(bounds, width = 760, height = 640, padding = 28) {
  const [minLng, minLat, maxLng, maxLat] = bounds;
  const midLatRad = (((minLat + maxLat) / 2) * Math.PI) / 180;
  const cosLat = Math.cos(midLatRad);

  const geoWidth = Math.max(0.001, (maxLng - minLng) * cosLat);
  const geoHeight = Math.max(0.001, maxLat - minLat);

  const usableW = width - padding * 2;
  const usableH = height - padding * 2;
  const scale = Math.min(usableW / geoWidth, usableH / geoHeight);

  const renderedW = geoWidth * scale;
  const renderedH = geoHeight * scale;
  const offsetX = (width - renderedW) / 2;
  const offsetY = (height - renderedH) / 2;

  const project = ([lng, lat]) => {
    const x = offsetX + (lng - minLng) * cosLat * scale;
    const y = offsetY + (maxLat - lat) * scale;
    return [x, y];
  };

  return { project, width, height, scale };
}

/**
 * Convert a GeoJSON Polygon or MultiPolygon into an SVG path string + SVG bounding box + centroid.
 * Supports optional minVertexDist (in SVG px) to keep 670-mandal GeoJSON rendering fast & crisp.
 */
export function geometryToSvgData(geometry, project, minVertexDist = 0.5) {
  if (!geometry) return { d: '', bbox: [0, 0, 0, 0], centroid: [0, 0] };

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  let largestArea = -1;
  let bestCentroid = [0, 0];
  const minDistSq = minVertexDist * minVertexDist;

  const ringToPath = (ring) => {
    if (!ring || ring.length < 3) return '';
    let area = 0;
    let cx = 0;
    let cy = 0;
    const projected = [];
    let lastX = -1e9;
    let lastY = -1e9;

    for (let i = 0; i < ring.length; i++) {
      const [x, y] = project(ring[i]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const isEnd = i === 0 || i === ring.length - 1;
      const dx = x - lastX;
      const dy = y - lastY;
      if (isEnd || dx * dx + dy * dy >= minDistSq) {
        projected.push([x, y]);
        lastX = x;
        lastY = y;
      }
    }

    if (projected.length < 3) return '';

    for (let i = 0; i < projected.length - 1; i++) {
      const [x0, y0] = projected[i];
      const [x1, y1] = projected[i + 1];
      const cross = x0 * y1 - x1 * y0;
      area += cross;
      cx += (x0 + x1) * cross;
      cy += (y0 + y1) * cross;
    }

    const absArea = Math.abs(area) / 2;
    if (absArea > largestArea && Math.abs(area) > 1e-4) {
      largestArea = absArea;
      bestCentroid = [cx / (3 * area), cy / (3 * area)];
    }

    return (
      projected
        .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
        .join('') + 'Z'
    );
  };

  const parts = [];
  if (geometry.type === 'Polygon') {
    geometry.coordinates.forEach((ring) => {
      const p = ringToPath(ring);
      if (p) parts.push(p);
    });
  } else if (geometry.type === 'MultiPolygon') {
    geometry.coordinates.forEach((poly) => {
      poly.forEach((ring) => {
        const p = ringToPath(ring);
        if (p) parts.push(p);
      });
    });
  }

  if (!Number.isFinite(minX)) {
    return { d: '', bbox: [0, 0, 0, 0], centroid: [0, 0] };
  }

  if (largestArea <= 0) {
    bestCentroid = [(minX + maxX) / 2, (minY + maxY) / 2];
  }

  return {
    d: parts.join(' '),
    bbox: [minX, minY, maxX, maxY],
    centroid: bestCentroid,
  };
}

/**
 * Simple deterministic string hash for consistent mandal coloring when individual SEC mandal XML is pending.
 */
export function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
