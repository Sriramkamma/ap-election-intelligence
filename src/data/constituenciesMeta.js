// Canonical Registry of all 25 Parliamentary Constituencies (PCs) & 175 Assembly Constituencies (ACs)
// of Andhra Pradesh, organized into 5 Zones, with GeoJSON endpoints & name disambiguation.

export const AP_CONSTITUENCY_GEO_SOURCES = [
  {
    name: 'AP 175 Assembly Constituencies (OpenData GeoJSON)',
    type: 'geojson',
    minFeatures: 170,
    url: 'https://cdn.jsdelivr.net/gh/satishvmadala/andhrapradesh_opendata_locations@main/Constituencies_AndhraPradesh_2024.geojson',
  },
  {
    name: 'AP 175 Assembly Constituencies (GitHub Raw)',
    type: 'geojson',
    minFeatures: 170,
    url: 'https://raw.githubusercontent.com/satishvmadala/andhrapradesh_opendata_locations/main/Constituencies_AndhraPradesh_2024.geojson',
  },
];

export const ISSUE_TYPES = [
  'Counting and Recounting',
  'Polling Issues',
  'EVM/VVPAT',
  'Political Clashes',
  'Law and Order',
  'Election Officer / RO Issues',
  'Administrative Issues',
  'Candidate / Party Disputes',
  'Infrastructure and Logistics',
  'Other / Unclassified',
];

export const ZONES = [
  'Zone 1 · North Andhra',
  'Zone 2 · Godavari',
  'Zone 3 · Central Coastal',
  'Zone 4 · South Coastal',
  'Zone 5 · Rayalaseema',
];

// All 25 AP Parliamentary Constituencies & their exact 7 constituent Assembly Constituencies (25 x 7 = 175 ACs)
export const AP_PCS = [
  {
    pc: 'Araku',
    zone: 'Zone 1 · North Andhra',
    center: [82.65, 18.25],
    acs: ['ARAKU VALLEY', 'KURUPAM', 'PADERU', 'PALAKONDA', 'PARVATHIPURAM', 'RAMPACHODAVARAM', 'SALUR'],
  },
  {
    pc: 'Srikakulam',
    zone: 'Zone 1 · North Andhra',
    center: [84.10, 18.55],
    acs: ['AMADALAVALASA', 'ICHAPURAM', 'NARASANNAPETA', 'PALASA', 'PATHAPATNAM', 'SRIKAKULAM', 'TEKKALI'],
  },
  {
    pc: 'Vizianagaram',
    zone: 'Zone 1 · North Andhra',
    center: [83.42, 18.20],
    acs: ['BOBBILI', 'CHEEPURUPALLI', 'ETCHERLA', 'GAJAPATHINAGARAM', 'NELLIMARLA', 'RAJAM', 'VIZIANAGARAM'],
  },
  {
    pc: 'Visakhapatnam',
    zone: 'Zone 1 · North Andhra',
    center: [83.25, 17.80],
    acs: ['BHIMILI', 'GAJUWAKA', 'SRUNGAVARAPUKOTA', 'VISAKHAPATNAM EAST', 'VISAKHAPATNAM NORTH', 'VISAKHAPATNAM SOUTH', 'VISAKHAPATNAM WEST'],
  },
  {
    pc: 'Anakapalli',
    zone: 'Zone 1 · North Andhra',
    center: [82.85, 17.62],
    acs: ['ANAKAPALLI', 'CHODAVARAM', 'ELAMANCHILI', 'MADUGULA', 'NARSIPATNAM', 'PAYAKARAOPETA', 'PENDURTHI'],
  },
  {
    pc: 'Kakinada',
    zone: 'Zone 2 · Godavari',
    center: [82.25, 17.15],
    acs: ['JAGGAMPETA', 'KAKINADA CITY', 'KAKINADA RURAL', 'PEDDAPURAM', 'PITHAPURAM', 'PRATHIPAD', 'TUNI'],
  },
  {
    pc: 'Amalapuram',
    zone: 'Zone 2 · Godavari',
    center: [82.00, 16.65],
    acs: ['AMALAPURAM', 'GANNAVARAM (EG)', 'KOTHAPETA', 'MANDAPETA', 'MUMMIDIVARAM', 'RAMACHANDRAPURAM', 'RAZOLE'],
  },
  {
    pc: 'Rajahmundry',
    zone: 'Zone 2 · Godavari',
    center: [81.75, 17.02],
    acs: ['ANAPARTHY', 'GOPALPURAM', 'KOVVUR', 'NIDADAVOLE', 'RAJAHMUNDRY CITY', 'RAJAHMUNDRY RURAL', 'RAJANAGARAM'],
  },
  {
    pc: 'Narsapuram',
    zone: 'Zone 2 · Godavari',
    center: [81.55, 16.62],
    acs: ['ACHANTA', 'BHIMAVARAM', 'NARASAPUR', 'PALACOLE', 'TADEPALLIGUDEM', 'TANUKU', 'UNDI'],
  },
  {
    pc: 'Eluru',
    zone: 'Zone 2 · Godavari',
    center: [81.15, 16.88],
    acs: ['CHINTALAPUDI', 'DENDULUR', 'ELURU', 'KAIKALUR', 'NUZVID', 'POLAVARAM', 'UNGUTUR'],
  },
  {
    pc: 'Machilipatnam',
    zone: 'Zone 3 · Central Coastal',
    center: [81.02, 16.28],
    acs: ['AVANIGADDA', 'GANNAVARAM (KRISHNA)', 'GUDIVADA', 'MACHILIPATNAM', 'PAMARRU', 'PEDANA', 'PENAMALURU'],
  },
  {
    pc: 'Vijayawada',
    zone: 'Zone 3 · Central Coastal',
    center: [80.52, 16.72],
    acs: ['JAGGAYYAPET', 'MYLAVARAM', 'NANDIGAMA', 'TIRUVURU', 'VIJAYAWADA CENTRAL', 'VIJAYAWADA EAST', 'VIJAYAWADA WEST'],
  },
  {
    pc: 'Guntur',
    zone: 'Zone 3 · Central Coastal',
    center: [80.48, 16.32],
    acs: ['GUNTUR EAST', 'GUNTUR WEST', 'MANGALAGIRI', 'PONNUR', 'PRATHIPADU', 'TADIKONDA', 'TENALI'],
  },
  {
    pc: 'Narasaraopet',
    zone: 'Zone 3 · Central Coastal',
    center: [79.88, 16.36],
    acs: ['CHILAKALURIPET', 'GURZALA', 'MACHERLA', 'NARASARAOPET', 'PEDAKURAPADU', 'SATTENAPALLI', 'VINUKONDA'],
  },
  {
    pc: 'Bapatla',
    zone: 'Zone 3 · Central Coastal',
    center: [80.35, 15.88],
    acs: ['ADDANKI', 'BAPATLA', 'CHIRALA', 'PARCHUR', 'REPALLE', 'SANTHANUTHALAPADU', 'VEMURU'],
  },
  {
    pc: 'Ongole',
    zone: 'Zone 4 · South Coastal',
    center: [79.52, 15.55],
    acs: ['DARSI', 'GIDDALUR', 'KANIGIRI', 'KONDEPI', 'MARKAPUR', 'ONGOLE', 'YERRAGONDAPALEM'],
  },
  {
    pc: 'Nellore',
    zone: 'Zone 4 · South Coastal',
    center: [79.75, 14.62],
    acs: ['ATMAKUR', 'KANDUKUR', 'KAVALI', 'KOVUR', 'NELLORE CITY', 'NELLORE RURAL', 'UDAYAGIRI'],
  },
  {
    pc: 'Tirupati',
    zone: 'Zone 4 · South Coastal',
    center: [79.72, 13.75],
    acs: ['GUDUR', 'SARVEPALLI', 'SATYAVEDU', 'SRIKALAHASTI', 'SULLURPET', 'TIRUPATI', 'VENKATAGIRI'],
  },
  {
    pc: 'Chittoor',
    zone: 'Zone 4 · South Coastal',
    center: [78.92, 13.20],
    acs: ['CHANDRAGIRI', 'CHITTOOR', 'GANGADHARA NELLORE', 'KUPPAM', 'NAGARI', 'PALAMANER', 'PUTHALAPATTU'],
  },
  {
    pc: 'Rajampet',
    zone: 'Zone 5 · Rayalaseema',
    center: [78.80, 13.95],
    acs: ['KODUR', 'MADANPALLE', 'PILERU', 'PUNGANUR', 'RAJAMPET', 'RAYACHOTY', 'THAMBALLAPALLE'],
  },
  {
    pc: 'Kadapa',
    zone: 'Zone 5 · Rayalaseema',
    center: [78.75, 14.62],
    acs: ['BADVEL', 'JAMMALAMADUGU', 'KADAPA', 'KAMALAPURAM', 'MYDUKUR', 'PRODDATUR', 'PULIVENDLA'],
  },
  {
    pc: 'Nandyal',
    zone: 'Zone 5 · Rayalaseema',
    center: [78.52, 15.48],
    acs: ['ALLAGADDA', 'BANAGANAPALLE', 'DHONE', 'NANDIKOTKUR', 'NANDYAL', 'PANYAM', 'SRISAILAM'],
  },
  {
    pc: 'Kurnool',
    zone: 'Zone 5 · Rayalaseema',
    center: [77.62, 15.55],
    acs: ['ADONI', 'ALUR', 'KODUMUR', 'KURNOOL', 'MANTRALAYAM', 'PATTIKONDA', 'YEMMIGANUR'],
  },
  {
    pc: 'Anantapur',
    zone: 'Zone 5 · Rayalaseema',
    center: [77.45, 14.72],
    acs: ['ANANTAPUR URBAN', 'GUNTAKAL', 'KALYANDURG', 'RAYADURG', 'SINGANAMALA', 'TADPATRI', 'URAVAKONDA'],
  },
  {
    pc: 'Hindupur',
    zone: 'Zone 5 · Rayalaseema',
    center: [77.78, 14.08],
    acs: ['DHARMAVARAM', 'HINDUPUR', 'KADIRI', 'MADAKASIRA', 'PENUKONDA', 'PUTTAPARTHI', 'RAPTADU'],
  },
];

export const PC_META_MAP = {};
export const AC_TO_PC_MAP = {};
export const ALL_ACS = [];

AP_PCS.forEach((pcObj) => {
  PC_META_MAP[pcObj.pc] = pcObj;
  pcObj.acs.forEach((ac) => {
    AC_TO_PC_MAP[ac] = pcObj.pc;
    ALL_ACS.push({ ac, pc: pcObj.pc, zone: pcObj.zone });
  });
});

const AC_SPELLING_ALIASES = {
  ichchapuram: 'ICHAPURAM',
  bheemunipatnam: 'BHIMILI',
  bhimili: 'BHIMILI',
  srungavarapukota: 'SRUNGAVARAPUKOTA',
  skota: 'SRUNGAVARAPUKOTA',
  anakapalle: 'ANAKAPALLI',
  elamanchili: 'ELAMANCHILI',
  yelamanchili: 'ELAMANCHILI',
  payakaraopet: 'PAYAKARAOPETA',
  anaparthi: 'ANAPARTHY',
  kovvuru: 'KOVVUR',
  nidadavolu: 'NIDADAVOLE',
  rajamahendravaramcity: 'RAJAHMUNDRY CITY',
  rajamahendravaramrural: 'RAJAHMUNDRY RURAL',
  narasapuram: 'NARASAPUR',
  narsapur: 'NARASAPUR',
  palakollu: 'PALACOLE',
  palakol: 'PALACOLE',
  palacole: 'PALACOLE',
  denduluru: 'DENDULUR',
  unguturu: 'UNGUTUR',
  kaikaluru: 'KAIKALUR',
  jaggayyapeta: 'JAGGAYYAPET',
  gurazala: 'GURZALA',
  sattenapalle: 'SATTENAPALLI',
  santhanuthalapadu: 'SANTHANUTHALAPADU',
  snspadu: 'SANTHANUTHALAPADU',
  sntpadu: 'SANTHANUTHALAPADU',
  giddaluru: 'GIDDALUR',
  kondapi: 'KONDEPI',
  markapuram: 'MARKAPUR',
  kandukuru: 'KANDUKUR',
  kovuru: 'KOVUR',
  sullurpeta: 'SULLURPET',
  sullurupeta: 'SULLURPET',
  gangadharanellore: 'GANGADHARA NELLORE',
  gdnellore: 'GANGADHARA NELLORE',
  puthalapattu: 'PUTHALAPATTU',
  koduru: 'KODUR',
  madanapalle: 'MADANPALLE',
  rayachoti: 'RAYACHOTY',
  thamballapalle: 'THAMBALLAPALLE',
  tamballapalle: 'THAMBALLAPALLE',
  pulivendula: 'PULIVENDLA',
  pulivendla: 'PULIVENDLA',
  banaganapalli: 'BANAGANAPALLE',
  nandikotkuru: 'NANDIKOTKUR',
  kodumuru: 'KODUMUR',
  anantapur: 'ANANTAPUR URBAN',
  ananthapuramu: 'ANANTAPUR URBAN',
  ananthapururban: 'ANANTAPUR URBAN',
  tadipatri: 'TADPATRI',
  rayadurgam: 'RAYADURG',
  kalyandurgam: 'KALYANDURG',
  dharmavaram: 'DHARMAVARAM',
};

const CLEAN_AC_SET = {};
ALL_ACS.forEach(({ ac }) => {
  CLEAN_AC_SET[ac.toLowerCase().replace(/[^a-z]/g, '')] = ac;
});

/**
 * Resolve any GeoJSON Assembly Constituency feature's properties + centroid coordinate
 * into our exact canonical AC name & parent PC name (handling Gannavaram, Prathipadu, Kovur/Kovvur cleanly).
 */
export function resolveGeoFeatureToAc(props = {}, sampleCoord = null) {
  const rawAc = String(
    props.AC_NAME || props.ac_name || props.constituency || props.CONSTITUENCY || props.NAME || props.name || ''
  ).trim();
  const rawPc = String(
    props.PC_NAME || props.pc_name || props.parliament || props.PARLIAMENT || ''
  ).trim().toLowerCase();

  const stripped = rawAc.replace(/\s*\((sc|st|gen)\)\s*/gi, '').trim();
  const clean = stripped.toLowerCase().replace(/[^a-z]/g, '');

  if (clean.includes('gannavaram')) {
    const isEastGodavari =
      rawPc.includes('amalapuram') ||
      rawAc.toLowerCase().includes('eg') ||
      rawAc.toLowerCase().includes('sc') ||
      (sampleCoord && sampleCoord[0] > 81.4);
    const ac = isEastGodavari ? 'GANNAVARAM (EG)' : 'GANNAVARAM (KRISHNA)';
    return { ac, pc: AC_TO_PC_MAP[ac] };
  }

  if (clean.startsWith('prathipad') || clean.startsWith('pratipad')) {
    const isKakinada =
      rawPc.includes('kakinada') ||
      (sampleCoord && sampleCoord[0] > 81.5);
    const ac = isKakinada ? 'PRATHIPAD' : 'PRATHIPADU';
    return { ac, pc: AC_TO_PC_MAP[ac] };
  }

  if (clean === 'kovur' || clean === 'kovvur' || clean === 'kovuru' || clean === 'kovvuru') {
    const isRajahmundry =
      rawPc.includes('rajahmundry') ||
      (sampleCoord && sampleCoord[1] > 16.0);
    const ac = isRajahmundry ? 'KOVVUR' : 'KOVUR';
    return { ac, pc: AC_TO_PC_MAP[ac] };
  }

  if (CLEAN_AC_SET[clean]) {
    const ac = CLEAN_AC_SET[clean];
    return { ac, pc: AC_TO_PC_MAP[ac] };
  }

  if (AC_SPELLING_ALIASES[clean]) {
    const ac = AC_SPELLING_ALIASES[clean];
    return { ac, pc: AC_TO_PC_MAP[ac] };
  }

  for (const [k, ac] of Object.entries(CLEAN_AC_SET)) {
    if (k.length >= 5 && (clean.includes(k) || k.includes(clean))) {
      return { ac, pc: AC_TO_PC_MAP[ac] };
    }
  }

  return { ac: stripped.toUpperCase() || 'UNKNOWN', pc: null };
}
