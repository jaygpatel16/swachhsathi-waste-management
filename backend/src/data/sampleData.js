// =============================================================
// DEMO / SAMPLE DATA  – Municipal Solid Waste Management Platform
// Gujarat Municipal Corporations – Fictional ward data
// =============================================================

// ── WARDS ─────────────────────────────────────────────────────
const wards = [
  { wardId: 'W01', name: 'Naranpura Ward 1', population: 28500, area: 'North', wasteGenerated: 8.2, wasteCollected: 7.6, segregationCompliance: 72, complaintCount: 14, missedCollections: 3 },
  { wardId: 'W02', name: 'Satellite Ward 2', population: 32100, area: 'West', wasteGenerated: 9.8, wasteCollected: 9.1, segregationCompliance: 81, complaintCount: 8, missedCollections: 1 },
  { wardId: 'W03', name: 'Maninagar Ward 3', population: 41200, area: 'East', wasteGenerated: 12.4, wasteCollected: 10.9, segregationCompliance: 58, complaintCount: 27, missedCollections: 8 },
  { wardId: 'W04', name: 'Bopal Ward 4', population: 22800, area: 'South-West', wasteGenerated: 6.7, wasteCollected: 6.5, segregationCompliance: 88, complaintCount: 4, missedCollections: 0 },
  { wardId: 'W05', name: 'Vatwa Ward 5', population: 38600, area: 'South-East', wasteGenerated: 11.2, wasteCollected: 9.4, segregationCompliance: 49, complaintCount: 35, missedCollections: 12 },
  { wardId: 'W06', name: 'Chandkheda Ward 6', population: 29400, area: 'North', wasteGenerated: 8.9, wasteCollected: 8.3, segregationCompliance: 76, complaintCount: 11, missedCollections: 2 },
  { wardId: 'W07', name: 'Nikol Ward 7', population: 44100, area: 'East', wasteGenerated: 13.1, wasteCollected: 11.2, segregationCompliance: 61, complaintCount: 31, missedCollections: 9 },
  { wardId: 'W08', name: 'Ghatlodia Ward 8', population: 26700, area: 'North', wasteGenerated: 7.8, wasteCollected: 7.5, segregationCompliance: 83, complaintCount: 6, missedCollections: 1 },
];

// ── VEHICLES ──────────────────────────────────────────────────
const vehicles = [
  { vehicleId: 'VH01', registrationNo: 'GJ-01-WM-1234', type: 'Compactor Truck', capacity: 6.0, currentLoad: 2.4, status: 'active', assignedWard: 'W01', driver: 'Ramesh Patel', lat: 23.0395, lng: 72.5765, fuelLevel: 78, lastMaintenance: '2024-12-10' },
  { vehicleId: 'VH02', registrationNo: 'GJ-01-WM-1235', type: 'Compactor Truck', capacity: 6.0, currentLoad: 4.1, status: 'active', assignedWard: 'W02', driver: 'Suresh Modi', lat: 23.0215, lng: 72.5280, fuelLevel: 61, lastMaintenance: '2024-12-08' },
  { vehicleId: 'VH03', registrationNo: 'GJ-01-WM-1236', type: 'Mini Loader', capacity: 2.5, currentLoad: 1.8, status: 'active', assignedWard: 'W03', driver: 'Mahesh Joshi', lat: 22.9893, lng: 72.6180, fuelLevel: 45, lastMaintenance: '2024-11-28' },
  { vehicleId: 'VH04', registrationNo: 'GJ-01-WM-1237', type: 'Compactor Truck', capacity: 6.0, currentLoad: 5.9, status: 'overloaded', assignedWard: 'W05', driver: 'Dinesh Shah', lat: 22.9650, lng: 72.6480, fuelLevel: 32, lastMaintenance: '2024-12-01' },
  { vehicleId: 'VH05', registrationNo: 'GJ-01-WM-1238', type: 'Mini Loader', capacity: 2.5, currentLoad: 0.0, status: 'maintenance', assignedWard: 'W06', driver: 'Kamlesh Rana', lat: 23.1050, lng: 72.5890, fuelLevel: 90, lastMaintenance: '2025-01-03' },
  { vehicleId: 'VH06', registrationNo: 'GJ-01-WM-1239', type: 'Compactor Truck', capacity: 6.0, currentLoad: 3.2, status: 'active', assignedWard: 'W07', driver: 'Nilesh Trivedi', lat: 23.0050, lng: 72.6680, fuelLevel: 55, lastMaintenance: '2024-12-15' },
  { vehicleId: 'VH07', registrationNo: 'GJ-01-WM-1240', type: 'Tricycle', capacity: 0.8, currentLoad: 0.3, status: 'active', assignedWard: 'W04', driver: 'Bharat Dave', lat: 23.0320, lng: 72.4820, fuelLevel: 100, lastMaintenance: '2025-01-01' },
  { vehicleId: 'VH08', registrationNo: 'GJ-01-WM-1241', type: 'Compactor Truck', capacity: 6.0, currentLoad: 1.1, status: 'active', assignedWard: 'W08', driver: 'Viral Mehta', lat: 23.0680, lng: 72.5690, fuelLevel: 88, lastMaintenance: '2024-12-20' },
];

// ── DEPARTMENTS ───────────────────────────────────────────────
const departments = [
  { deptId: 'D01', name: 'Solid Waste Management', head: 'Commissioner Anand Desai', email: 'swm@amcgov.in', phone: '079-25321100' },
  { deptId: 'D02', name: 'Sanitation & Cleaning', head: 'Deputy Commissioner Priya Sharma', email: 'sanitation@amcgov.in', phone: '079-25321101' },
  { deptId: 'D03', name: 'Collection Operations', head: 'Superintendent Vijay Patel', email: 'ops@amcgov.in', phone: '079-25321102' },
  { deptId: 'D04', name: 'Hazardous Waste Division', head: 'Officer Rekha Nair', email: 'hazwaste@amcgov.in', phone: '079-25321103' },
  { deptId: 'D05', name: 'Public Health', head: 'Health Officer Dr. Mittal', email: 'health@amcgov.in', phone: '079-25321104' },
  { deptId: 'D06', name: 'Recycling & Recovery', head: 'Manager Sanjay Gupta', email: 'recycle@amcgov.in', phone: '079-25321105' },
];

// ── CITIZENS ──────────────────────────────────────────────────
const citizens = [
  { citizenId: 'C001', name: 'Meena Patel', phone: '9876543210', email: 'meena@example.com', language: 'Gujarati', wardId: 'W03', address: '12, Shiv Shakti Society, Maninagar', role: 'citizen', password: 'citizen123', segregationScore: 45 },
  { citizenId: 'C002', name: 'Rajesh Shah', phone: '9876543211', email: 'rajesh@example.com', language: 'Hindi', wardId: 'W01', address: '7, Rajpath Society, Naranpura', role: 'citizen', password: 'citizen123', segregationScore: 88 },
  { citizenId: 'C003', name: 'Fatima Sheikh', phone: '9876543212', email: 'fatima@example.com', language: 'English', wardId: 'W05', address: '23, Industrial Area, Vatwa', role: 'citizen', password: 'citizen123', segregationScore: 32 },
  { citizenId: 'C004', name: 'Amit Kumar', phone: '9876543213', email: 'amit@example.com', language: 'Hindi', wardId: 'W07', address: '45, Nikol Main Road', role: 'citizen', password: 'citizen123', segregationScore: 61 },
  { citizenId: 'C005', name: 'Sunita Joshi', phone: '9876543214', email: 'sunita@example.com', language: 'Gujarati', wardId: 'W02', address: '3, Satellite Garden, Satellite', role: 'citizen', password: 'citizen123', segregationScore: 94 },
];

// ── USERS (officers/admin) ────────────────────────────────────
const users = [
  { userId: 'U001', name: 'Officer Anand Desai', email: 'officer@amcgov.in', role: 'officer', wardId: 'W01', password: 'officer123', department: 'D01' },
  { userId: 'U002', name: 'Admin Priya Sharma', email: 'admin@amcgov.in', role: 'admin', wardId: null, password: 'admin123', department: 'D02' },
  { userId: 'U003', name: 'Worker Ramesh Patel', email: 'worker@amcgov.in', role: 'worker', wardId: 'W01', password: 'worker123', vehicleId: 'VH01' },
];

// ── COLLECTION RECORDS ────────────────────────────────────────
const collections = [
  { collectionId: 'COL001', wardId: 'W01', vehicleId: 'VH01', address: '12-20 Memnagar Cross Roads', wetWaste: 1.2, dryWaste: 0.8, hazardousWaste: 0.05, totalWaste: 2.05, status: 'completed', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), missedCount: 0 },
  { collectionId: 'COL002', wardId: 'W03', vehicleId: 'VH03', address: 'Maninagar East Market', wetWaste: 2.1, dryWaste: 1.4, hazardousWaste: 0.1, totalWaste: 3.6, status: 'completed', timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), missedCount: 0 },
  { collectionId: 'COL003', wardId: 'W05', vehicleId: 'VH04', address: 'Vatwa GIDC Zone B', wetWaste: 3.2, dryWaste: 2.1, hazardousWaste: 0.6, totalWaste: 5.9, status: 'completed', timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), missedCount: 0 },
  { collectionId: 'COL004', wardId: 'W07', vehicleId: 'VH06', address: 'Nikol Crossing Area', wetWaste: 0.0, dryWaste: 0.0, hazardousWaste: 0.0, totalWaste: 0.0, status: 'missed', timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), missedCount: 3 },
  { collectionId: 'COL005', wardId: 'W07', vehicleId: 'VH06', address: 'Nikol Shantinagar Society', wetWaste: 0.0, dryWaste: 0.0, hazardousWaste: 0.0, totalWaste: 0.0, status: 'missed', timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), missedCount: 2 },
  { collectionId: 'COL006', wardId: 'W02', vehicleId: 'VH02', address: 'Satellite Road Apartments', wetWaste: 1.8, dryWaste: 1.2, hazardousWaste: 0.02, totalWaste: 3.02, status: 'completed', timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), missedCount: 0 },
  { collectionId: 'COL007', wardId: 'W05', vehicleId: null, address: 'Vatwa Residential Block 4', wetWaste: 0.0, dryWaste: 0.0, hazardousWaste: 0.0, totalWaste: 0.0, status: 'pending', timestamp: new Date().toISOString(), missedCount: 4 },
  { collectionId: 'COL008', wardId: 'W08', vehicleId: 'VH08', address: 'Ghatlodia Park Area', wetWaste: 1.5, dryWaste: 0.9, hazardousWaste: 0.01, totalWaste: 2.41, status: 'in_progress', timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), missedCount: 0 },
];

// ── GRIEVANCES / COMPLAINTS ───────────────────────────────────
const grievances = [
  {
    grievanceId: 'GR001', citizenId: 'C001', citizenName: 'Meena Patel', wardId: 'W03',
    category: 'missed_collection', description: 'Garbage has not been collected for 3 days from our society.',
    location: '12, Shiv Shakti Society, Maninagar', priority: 'high', departmentId: 'D03',
    status: 'in_progress', aiSummary: 'Missed waste collection – 3 consecutive days',
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(), updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    resolvedAt: null, sla: '24h', escalated: true, language: 'Gujarati',
    statusHistory: [
      { status: 'submitted', timestamp: new Date(Date.now() - 72 * 3600000).toISOString(), note: 'Complaint received' },
      { status: 'assigned', timestamp: new Date(Date.now() - 70 * 3600000).toISOString(), note: 'Assigned to Collection Ops' },
      { status: 'in_progress', timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), note: 'Driver notified' },
    ]
  },
  {
    grievanceId: 'GR002', citizenId: 'C003', citizenName: 'Fatima Sheikh', wardId: 'W05',
    category: 'illegal_dumping', description: 'There is a large pile of garbage dumped near the industrial gate. Very bad smell.',
    location: '23, Industrial Area, Vatwa', priority: 'high', departmentId: 'D02',
    status: 'assigned', aiSummary: 'Illegal garbage dumping near industrial area – health hazard',
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(), updatedAt: new Date(Date.now() - 46 * 3600000).toISOString(),
    resolvedAt: null, sla: '12h', escalated: false, language: 'English',
    statusHistory: [
      { status: 'submitted', timestamp: new Date(Date.now() - 48 * 3600000).toISOString(), note: 'Complaint received' },
      { status: 'assigned', timestamp: new Date(Date.now() - 46 * 3600000).toISOString(), note: 'Assigned to Sanitation team' },
    ]
  },
  {
    grievanceId: 'GR003', citizenId: 'C004', citizenName: 'Amit Kumar', wardId: 'W07',
    category: 'overflowing_bin', description: 'Dustbin on main road is overflowing for 2 days.',
    location: '45, Nikol Main Road', priority: 'medium', departmentId: 'D03',
    status: 'submitted', aiSummary: 'Overflowing community dustbin – immediate clearance needed',
    createdAt: new Date(Date.now() - 20 * 3600000).toISOString(), updatedAt: new Date(Date.now() - 20 * 3600000).toISOString(),
    resolvedAt: null, sla: '8h', escalated: false, language: 'Hindi',
    statusHistory: [
      { status: 'submitted', timestamp: new Date(Date.now() - 20 * 3600000).toISOString(), note: 'Complaint received' },
    ]
  },
  {
    grievanceId: 'GR004', citizenId: 'C002', citizenName: 'Rajesh Shah', wardId: 'W01',
    category: 'mixed_waste_collection', description: 'The garbage van is mixing all types of waste. We segregate but they mix everything.',
    location: '7, Rajpath Society, Naranpura', priority: 'medium', departmentId: 'D01',
    status: 'resolved', aiSummary: 'Mixed waste collection despite citizen segregation',
    createdAt: new Date(Date.now() - 120 * 3600000).toISOString(), updatedAt: new Date(Date.now() - 20 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 20 * 3600000).toISOString(), sla: '24h', escalated: false, language: 'Hindi',
    statusHistory: [
      { status: 'submitted', timestamp: new Date(Date.now() - 120 * 3600000).toISOString(), note: 'Complaint received' },
      { status: 'assigned', timestamp: new Date(Date.now() - 118 * 3600000).toISOString(), note: 'Assigned to SWM' },
      { status: 'in_progress', timestamp: new Date(Date.now() - 48 * 3600000).toISOString(), note: 'Driver counselling done' },
      { status: 'resolved', timestamp: new Date(Date.now() - 20 * 3600000).toISOString(), note: 'Issue resolved, driver retrained' },
    ]
  },
  {
    grievanceId: 'GR005', citizenId: 'C005', citizenName: 'Sunita Joshi', wardId: 'W02',
    category: 'stray_animals_waste', description: 'Stray dogs are scattering garbage near the collection point every morning.',
    location: '3, Satellite Garden, Satellite', priority: 'low', departmentId: 'D05',
    status: 'in_progress', aiSummary: 'Stray animals scattering waste at collection point',
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(), updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    resolvedAt: null, sla: '48h', escalated: false, language: 'Gujarati',
    statusHistory: [
      { status: 'submitted', timestamp: new Date(Date.now() - 36 * 3600000).toISOString(), note: 'Complaint received' },
      { status: 'assigned', timestamp: new Date(Date.now() - 34 * 3600000).toISOString(), note: 'Assigned to Public Health' },
      { status: 'in_progress', timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), note: 'ABCs team notified' },
    ]
  },
];

// ── SEGREGATION RECORDS ───────────────────────────────────────
const segregationRecords = [
  { recordId: 'SR001', citizenId: 'C001', wardId: 'W03', wetCompliance: false, dryCompliance: false, hazardousCompliance: false, overallCompliance: false, timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), notes: 'Mixed all waste in single bin' },
  { recordId: 'SR002', citizenId: 'C002', wardId: 'W01', wetCompliance: true, dryCompliance: true, hazardousCompliance: true, overallCompliance: true, timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), notes: 'Excellent segregation' },
  { recordId: 'SR003', citizenId: 'C003', wardId: 'W05', wetCompliance: false, dryCompliance: true, hazardousCompliance: false, overallCompliance: false, timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), notes: 'Hazardous mixed with dry waste' },
  { recordId: 'SR004', citizenId: 'C004', wardId: 'W07', wetCompliance: true, dryCompliance: false, hazardousCompliance: true, overallCompliance: false, timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), notes: 'Plastic bottles not separated' },
  { recordId: 'SR005', citizenId: 'C005', wardId: 'W02', wetCompliance: true, dryCompliance: true, hazardousCompliance: true, overallCompliance: true, timestamp: new Date(Date.now() - 24 * 3600000).toISOString(), notes: 'Perfect segregation, model citizen' },
];

// ── ROUTE RECOMMENDATIONS (pre-computed sample) ───────────────
const routeRecommendations = [
  {
    routeId: 'RT001', vehicleId: 'VH06', wardId: 'W07', generatedAt: new Date().toISOString(),
    stops: [
      { stopId: 1, address: 'Nikol Crossing Area', priority: 'critical', missedDays: 3, estimatedTime: '08:00', collectionType: 'mixed' },
      { stopId: 2, address: 'Nikol Shantinagar Society', priority: 'high', missedDays: 2, estimatedTime: '08:45', collectionType: 'mixed' },
      { stopId: 3, address: 'Nikol Market Area', priority: 'normal', missedDays: 0, estimatedTime: '09:30', collectionType: 'wet+dry' },
      { stopId: 4, address: 'Nikol BRTS Road', priority: 'normal', missedDays: 0, estimatedTime: '10:15', collectionType: 'wet+dry' },
    ],
    totalDistance: 12.4, estimatedDuration: 180, aiRationale: 'Prioritizing missed collections at stops 1 and 2 due to 3-day backlog and active citizen complaints. Route optimized to minimize backtracking.',
  },
  {
    routeId: 'RT002', vehicleId: 'VH04', wardId: 'W05', generatedAt: new Date().toISOString(),
    stops: [
      { stopId: 1, address: 'Vatwa Residential Block 4', priority: 'critical', missedDays: 4, estimatedTime: '07:30', collectionType: 'mixed' },
      { stopId: 2, address: 'Vatwa GIDC Zone A', priority: 'high', missedDays: 0, estimatedTime: '08:15', collectionType: 'industrial+hazardous' },
      { stopId: 3, address: 'Vatwa Industrial Gate', priority: 'high', missedDays: 0, estimatedTime: '09:00', collectionType: 'mixed' },
    ],
    totalDistance: 8.6, estimatedDuration: 120, aiRationale: 'Block 4 has 4-day pending collection with high grievance count. GIDC zone requires hazardous waste segregation. Additional vehicle support recommended.',
  },
];

// ── CIRCULAR ECONOMY METRICS ──────────────────────────────────
const circularEconomyStats = {
  totalWasteGenerated: 78.1,  // MT/day (all wards)
  totalWasteCollected: 70.5,
  landfillDiverted: 22.4,
  recycled: 14.8,
  composted: 6.2,
  recovered: 1.4,
  landfillBound: 48.1,
  recyclingRate: 21.0,
  compostingRate: 8.8,
  recoveryRate: 2.0,
  wasteByType: {
    wet: 42.3,
    dry: 28.6,
    hazardous: 3.8,
    eWaste: 1.4,
    biomedical: 0.9,
    construction: 3.5,
  },
  monthlyTrend: [
    { month: 'Aug', generated: 75.2, diverted: 18.1 },
    { month: 'Sep', generated: 76.8, diverted: 19.4 },
    { month: 'Oct', generated: 77.4, diverted: 20.2 },
    { month: 'Nov', generated: 77.9, diverted: 21.1 },
    { month: 'Dec', generated: 78.1, diverted: 22.4 },
  ],
};

// ── NOTIFICATIONS ─────────────────────────────────────────────
const notifications = [
  { id: 'N001', type: 'info', title: 'Collection Schedule Updated', message: 'Ward 7 collection timings changed to 7:00–10:00 AM effective tomorrow.', target: 'all', wardId: 'W07', createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: 'N002', type: 'warning', title: 'Segregation Alert', message: 'Ward 5 segregation compliance has dropped to 49%. Please segregate waste correctly.', target: 'citizens', wardId: 'W05', createdAt: new Date(Date.now() - 6 * 3600000).toISOString() },
  { id: 'N003', type: 'success', title: 'Grievance Resolved', message: 'Your complaint GR004 regarding mixed waste collection has been resolved.', target: 'citizen', citizenId: 'C002', createdAt: new Date(Date.now() - 20 * 3600000).toISOString() },
  { id: 'N004', type: 'urgent', title: 'Vehicle Overloaded', message: 'Vehicle VH04 is overloaded. Additional support dispatched to Vatwa Ward.', target: 'officers', wardId: 'W05', createdAt: new Date(Date.now() - 1 * 3600000).toISOString() },
];

module.exports = {
  wards,
  vehicles,
  departments,
  citizens,
  users,
  collections,
  grievances,
  segregationRecords,
  routeRecommendations,
  circularEconomyStats,
  notifications,
};
