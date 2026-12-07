// Canonical 26 Andhra Pradesh Districts (post-2022 reorganisation),
// live 26-district & 670-mandal GeoJSON CDN endpoints, and built-in WGS84 fallback polygons.

// 26-district sources (prioritized over older 13-district shapefiles)
export const AP_GEO_SOURCES = [
  {
    name: 'AP 26 Districts (OpenData GeoJSON)',
    type: 'geojson',
    minFeatures: 24,
    url: 'https://cdn.jsdelivr.net/gh/satishvmadala/andhrapradesh_opendata_locations@main/AndhraPradesh_Districts.geojson',
  },
  {
    name: 'AP 26 Districts (GitHub Raw)',
    type: 'geojson',
    minFeatures: 24,
    url: 'https://raw.githubusercontent.com/satishvmadala/andhrapradesh_opendata_locations/main/AndhraPradesh_Districts.geojson',
  },
];

// Detailed Mandal (Sub-District, ~670 polygons) & Assembly Constituency (175 polygons) sources for ZPTC/MPTC map
export const AP_MANDAL_GEO_SOURCES = [
  {
    name: 'AP 670 Mandals (Sub-District GeoJSON)',
    type: 'geojson',
    level: 'mandal',
    minFeatures: 500,
    url: 'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/master/STATES/ANDHRA%20PRADESH/ANDHRA%20PRADESH_SUBDISTRICTS.geojson',
  },
  {
    name: 'AP 175 Constituencies (OpenData GeoJSON)',
    type: 'geojson',
    level: 'constituency',
    minFeatures: 150,
    url: 'https://cdn.jsdelivr.net/gh/satishvmadala/andhrapradesh_opendata_locations@main/Constituencies_AndhraPradesh_2024.geojson',
  },
];

export const AP_DISTRICTS_META = [
  { name: 'Srikakulam', short: 'SKLM', region: 'North Andhra', center: [83.90, 18.42], zptcCount: 30, mptcCount: 542, turnout: 65.51 },
  { name: 'Parvathipuram Manyam', short: 'Manyam', region: 'North Andhra', center: [83.42, 18.78], zptcCount: 15, mptcCount: 226, turnout: 67.13 },
  { name: 'Vizianagaram', short: 'VZM', region: 'North Andhra', center: [83.40, 18.18], zptcCount: 27, mptcCount: 449, turnout: 76.21 },
  { name: 'Visakhapatnam', short: 'VSP', region: 'North Andhra', center: [83.28, 17.75], zptcCount: 4, mptcCount: 53, turnout: 82.51 },
  { name: 'Anakapalli', short: 'AKP', region: 'North Andhra', center: [82.88, 17.65], zptcCount: 24, mptcCount: 427, turnout: 75.58 },
  { name: 'Alluri Sitharama Raju', short: 'ASR', region: 'North Andhra', center: [82.10, 17.95], zptcCount: 23, mptcCount: 273, turnout: 62.01 },
  { name: 'Kakinada', short: 'KKD', region: 'Coastal Andhra', center: [82.24, 17.12], zptcCount: 20, mptcCount: 401, turnout: 68.94 },
  { name: 'East Godavari', short: 'E. Godavari', region: 'Coastal Andhra', center: [81.80, 17.02], zptcCount: 21, mptcCount: 412, turnout: 71.56 },
  { name: 'Konaseema', short: 'Konaseema', region: 'Coastal Andhra', center: [82.00, 16.65], zptcCount: 19, mptcCount: 379, turnout: 66.33 },
  { name: 'Eluru', short: 'Eluru', region: 'Coastal Andhra', center: [81.20, 16.92], zptcCount: 27, mptcCount: 454, turnout: 75.52 },
  { name: 'West Godavari', short: 'W. Godavari', region: 'Coastal Andhra', center: [81.55, 16.60], zptcCount: 20, mptcCount: 371, turnout: 69.73 },
  { name: 'NTR', short: 'NTR', region: 'Coastal Andhra', center: [80.52, 16.72], zptcCount: 16, mptcCount: 280, turnout: 75.53 },
  { name: 'Krishna', short: 'Krishna', region: 'Coastal Andhra', center: [81.02, 16.28], zptcCount: 26, mptcCount: 352, turnout: 73.21 },
  { name: 'Guntur', short: 'Guntur', region: 'Coastal Andhra', center: [80.48, 16.28], zptcCount: 13, mptcCount: 200, turnout: 73.12 },
  { name: 'Palnadu', short: 'Palnadu', region: 'Coastal Andhra', center: [79.88, 16.36], zptcCount: 28, mptcCount: 419, turnout: 70.93 },
  { name: 'Bapatla', short: 'Bapatla', region: 'Coastal Andhra', center: [80.38, 15.88], zptcCount: 20, mptcCount: 300, turnout: 67.47 },
  { name: 'Prakasam', short: 'Prakasam', region: 'Coastal Andhra', center: [79.55, 15.55], zptcCount: 48, mptcCount: 645, turnout: 68.53 },
  { name: 'SPSR Nellore', short: 'Nellore', region: 'Coastal Andhra', center: [79.75, 14.55], zptcCount: 35, mptcCount: 440, turnout: 70.62 },
  { name: 'Tirupati', short: 'Tirupati', region: 'Rayalaseema', center: [79.68, 13.70], zptcCount: 35, mptcCount: 444, turnout: 68.67 },
  { name: 'Chittoor', short: 'Chittoor', region: 'Rayalaseema', center: [78.92, 13.20], zptcCount: 27, mptcCount: 370, turnout: 76.30 },
  { name: 'Annamayya', short: 'Annamayya', region: 'Rayalaseema', center: [78.80, 14.02], zptcCount: 25, mptcCount: 196, turnout: 69.19 },
  { name: 'YSR Kadapa', short: 'Kadapa', region: 'Rayalaseema', center: [78.75, 14.62], zptcCount: 39, mptcCount: 407, turnout: 71.78 },
  { name: 'Nandyal', short: 'Nandyal', region: 'Rayalaseema', center: [78.52, 15.48], zptcCount: 28, mptcCount: 377, turnout: 74.27 },
  { name: 'Kurnool', short: 'Kurnool', region: 'Rayalaseema', center: [77.62, 15.55], zptcCount: 26, mptcCount: 432, turnout: 68.29 },
  { name: 'Ananthapuramu', short: 'Anantapur', region: 'Rayalaseema', center: [77.45, 14.72], zptcCount: 31, mptcCount: 450, turnout: 64.38 },
  { name: 'Sri Sathya Sai', short: 'Sathya Sai', region: 'Rayalaseema', center: [77.78, 14.08], zptcCount: 32, mptcCount: 397, turnout: 73.71 },
];

const DISTRICT_ALIAS_MAP = {
  srikakulam: 'Srikakulam',
  parvathipurammanyam: 'Parvathipuram Manyam',
  parvatipurammanyam: 'Parvathipuram Manyam',
  manyam: 'Parvathipuram Manyam',
  vizianagaram: 'Vizianagaram',
  visakhapatnam: 'Visakhapatnam',
  vishakhapatnam: 'Visakhapatnam',
  visakha: 'Visakhapatnam',
  anakapalli: 'Anakapalli',
  anakapalle: 'Anakapalli',
  allurisitharamaraju: 'Alluri Sitharama Raju',
  allurisitaramaraju: 'Alluri Sitharama Raju',
  polavaram: 'Alluri Sitharama Raju',
  asr: 'Alluri Sitharama Raju',
  kakinada: 'Kakinada',
  eastgodavari: 'East Godavari',
  konaseema: 'Konaseema',
  drbrambedkarkonaseema: 'Konaseema',
  ambedkarkonaseema: 'Konaseema',
  eluru: 'Eluru',
  westgodavari: 'West Godavari',
  ntr: 'NTR',
  ntrdistrict: 'NTR',
  krishna: 'Krishna',
  guntur: 'Guntur',
  palnadu: 'Palnadu',
  bapatla: 'Bapatla',
  prakasam: 'Prakasam',
  markapuram: 'Prakasam',
  spsrnellore: 'SPSR Nellore',
  spsnellore: 'SPSR Nellore',
  sripottisriramulunellore: 'SPSR Nellore',
  nellore: 'SPSR Nellore',
  tirupati: 'Tirupati',
  tirupathi: 'Tirupati',
  chittoor: 'Chittoor',
  chittor: 'Chittoor',
  annamayya: 'Annamayya',
  ysrkadapa: 'YSR Kadapa',
  ysr: 'YSR Kadapa',
  ysrdistrict: 'YSR Kadapa',
  kadapa: 'YSR Kadapa',
  cuddapah: 'YSR Kadapa',
  nandyal: 'Nandyal',
  nandyala: 'Nandyal',
  kurnool: 'Kurnool',
  ananthapuramu: 'Ananthapuramu',
  anantapur: 'Ananthapuramu',
  anantapuramu: 'Ananthapuramu',
  ananthapur: 'Ananthapuramu',
  srisathyasai: 'Sri Sathya Sai',
  srisatyasai: 'Sri Sathya Sai',
  sathyasai: 'Sri Sathya Sai',
};

export function normalizeDistrictName(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw
    .toLowerCase()
    .replace(/district$/i, '')
    .replace(/[^a-z]/g, '');
  if (DISTRICT_ALIAS_MAP[cleaned]) return DISTRICT_ALIAS_MAP[cleaned];
  for (const [key, canonical] of Object.entries(DISTRICT_ALIAS_MAP)) {
    if (cleaned.includes(key) || key.includes(cleaned)) {
      return canonical;
    }
  }
  return raw.trim();
}

export function extractDistrictNameFromProps(props = {}) {
  const candidates = [
    props.district,
    props.DISTRICT,
    props.District,
    props.dtname,
    props.DTNAME,
    props.DIST_NAME,
    props.dist_name,
    props.NAME_2,
    props.name,
    props.NAME,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) {
      return normalizeDistrictName(val);
    }
  }
  return '';
}

export function extractMandalNameFromProps(props = {}) {
  const candidates = [
    props.sdtname,
    props.SDTNAME,
    props.MANDAL_NAME,
    props.mandal_name,
    props.mandal,
    props.Mandal,
    props.SUB_DIST,
    props.AC_NAME,
    props.ac_name,
    props.NAME_3,
    props.name,
    props.NAME,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) {
      // Title-case ALL CAPS names cleanly
      const trimmed = val.trim();
      if (trimmed === trimmed.toUpperCase()) {
        return trimmed
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());
      }
      return trimmed;
    }
  }
  return 'Mandal';
}

/**
 * Find the nearest canonical 26-district name from a [lng, lat] coordinate.
 * Useful when 670-mandal sub-district GeoJSON carries older 13-district dtname tags.
 */
export function inferDistrictFromCoords([lng, lat], fallbackDistrict = '') {
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return fallbackDistrict || 'Guntur';
  let bestName = fallbackDistrict || 'Guntur';
  let bestDist = Infinity;
  for (const d of AP_DISTRICTS_META) {
    const dx = lng - d.center[0];
    const dy = lat - d.center[1];
    const dist = dx * dx + dy * dy;
    if (dist < bestDist) {
      bestDist = dist;
      bestName = d.name;
    }
  }
  return bestName;
}

/**
 * Built-in WGS84 ([lng, lat]) 26-district Andhra Pradesh fallback GeoJSON FeatureCollection.
 */
export const FALLBACK_AP_DISTRICTS_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { district: 'Srikakulam' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [83.68, 18.14], [83.82, 18.42], [83.85, 18.68], [84.12, 18.88],
          [84.56, 19.12], [84.78, 19.04], [84.52, 18.74], [84.22, 18.48],
          [83.95, 18.25], [83.68, 18.14],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Parvathipuram Manyam' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [83.05, 18.55], [83.24, 18.92], [83.55, 19.02], [83.85, 18.88],
          [83.85, 18.68], [83.82, 18.42], [83.48, 18.46], [83.05, 18.55],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Vizianagaram' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [83.05, 18.55], [83.48, 18.46], [83.82, 18.42], [83.68, 18.14],
          [83.55, 17.92], [83.25, 17.95], [83.08, 18.18], [83.05, 18.55],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Visakhapatnam' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [83.14, 17.95], [83.55, 17.92], [83.40, 17.68], [83.16, 17.62],
          [83.10, 17.78], [83.14, 17.95],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Anakapalli' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [82.58, 17.84], [83.08, 18.02], [83.14, 17.95], [83.16, 17.62],
          [82.92, 17.42], [82.64, 17.28], [82.52, 17.52], [82.58, 17.84],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Alluri Sitharama Raju' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.18, 17.65], [81.48, 17.92], [81.95, 18.22], [82.42, 18.38],
          [82.92, 18.45], [83.05, 18.55], [83.08, 18.02], [82.58, 17.84],
          [82.52, 17.52], [82.18, 17.34], [81.75, 17.34], [81.35, 17.38],
          [81.18, 17.65],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Kakinada' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [82.02, 17.34], [82.52, 17.52], [82.64, 17.28], [82.42, 17.02],
          [82.28, 16.82], [82.06, 16.86], [81.98, 17.12], [82.02, 17.34],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'East Godavari' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.55, 17.34], [82.02, 17.34], [81.98, 17.12], [82.06, 16.86],
          [81.78, 16.78], [81.58, 16.90], [81.55, 17.34],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Konaseema' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.78, 16.78], [82.06, 16.86], [82.28, 16.82], [82.24, 16.58],
          [81.96, 16.40], [81.74, 16.44], [81.72, 16.62], [81.78, 16.78],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Eluru' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [80.82, 17.25], [81.35, 17.38], [81.55, 17.34], [81.58, 16.90],
          [81.38, 16.72], [81.05, 16.58], [80.82, 16.82], [80.82, 17.25],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'West Godavari' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.38, 16.72], [81.58, 16.90], [81.78, 16.78], [81.72, 16.62],
          [81.74, 16.44], [81.46, 16.32], [81.28, 16.45], [81.38, 16.72],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'NTR' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [80.02, 16.92], [80.42, 17.12], [80.82, 17.08], [80.82, 16.82],
          [80.78, 16.52], [80.48, 16.48], [80.18, 16.65], [80.02, 16.92],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Krishna' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [80.78, 16.52], [81.05, 16.58], [81.28, 16.45], [81.46, 16.32],
          [81.24, 16.02], [80.92, 15.86], [80.78, 16.18], [80.78, 16.52],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Guntur' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [80.18, 16.65], [80.48, 16.48], [80.78, 16.52], [80.78, 16.18],
          [80.56, 16.08], [80.22, 16.15], [80.18, 16.65],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Palnadu' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [79.25, 16.62], [79.68, 16.76], [80.18, 16.65], [80.22, 16.15],
          [80.06, 15.96], [79.62, 15.98], [79.28, 16.25], [79.25, 16.62],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Bapatla' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [80.06, 15.96], [80.22, 16.15], [80.56, 16.08], [80.78, 16.18],
          [80.86, 15.86], [80.42, 15.72], [80.08, 15.54], [79.96, 15.74],
          [80.06, 15.96],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Prakasam' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [78.95, 16.12], [79.28, 16.25], [79.62, 15.98], [80.06, 15.96],
          [79.96, 15.74], [80.08, 15.54], [80.04, 15.16], [79.65, 15.02],
          [79.12, 15.05], [78.88, 15.48], [78.95, 16.12],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'SPSR Nellore' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [79.12, 15.05], [79.65, 15.02], [80.04, 15.16], [80.16, 14.62],
          [80.14, 14.12], [79.56, 14.10], [79.24, 14.32], [79.12, 14.72],
          [79.12, 15.05],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Tirupati' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [79.24, 14.32], [79.56, 14.10], [80.14, 14.12], [80.26, 13.56],
          [80.04, 13.36], [79.56, 13.28], [79.16, 13.52], [79.16, 13.95],
          [79.24, 14.32],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Chittoor' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [78.22, 13.38], [78.68, 13.58], [79.16, 13.52], [79.56, 13.28],
          [79.32, 13.02], [78.82, 12.92], [78.32, 12.64], [78.18, 12.98],
          [78.22, 13.38],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Annamayya' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [78.25, 14.18], [78.65, 14.32], [79.24, 14.32], [79.16, 13.95],
          [79.16, 13.52], [78.68, 13.58], [78.22, 13.38], [78.18, 13.78],
          [78.25, 14.18],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'YSR Kadapa' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [78.08, 14.92], [78.62, 15.08], [79.12, 15.05], [79.12, 14.72],
          [79.24, 14.32], [78.65, 14.32], [78.25, 14.18], [78.06, 14.52],
          [78.08, 14.92],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Nandyal' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [78.02, 15.92], [78.46, 16.08], [78.95, 16.12], [78.88, 15.48],
          [79.12, 15.05], [78.62, 15.08], [78.08, 14.92], [77.96, 15.36],
          [78.02, 15.92],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Kurnool' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [76.95, 15.65], [77.38, 15.98], [78.02, 15.92], [77.96, 15.36],
          [78.08, 14.92], [77.52, 15.12], [77.02, 15.22], [76.95, 15.65],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Ananthapuramu' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [76.78, 14.88], [77.02, 15.22], [77.52, 15.12], [78.08, 14.92],
          [78.06, 14.52], [77.52, 14.35], [76.88, 14.42], [76.78, 14.88],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { district: 'Sri Sathya Sai' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [76.88, 14.42], [77.52, 14.35], [78.06, 14.52], [78.25, 14.18],
          [78.18, 13.78], [77.78, 13.68], [77.32, 13.74], [76.95, 13.98],
          [76.88, 14.42],
        ]],
      },
    },
  ],
};
