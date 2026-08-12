// =============================================================
// AGENT ORCHESTRATION – All 5 specialized agents
// =============================================================

const granite = require('./graniteService');

// In-memory store (replace with DB in production)
let db = null;
const getDb = () => db;
const setDb = (store) => { db = store; };

// ══════════════════════════════════════════════════════════════
// AGENT 1: GRIEVANCE INTAKE AGENT
// ══════════════════════════════════════════════════════════════
class GrievanceIntakeAgent {
  async processComplaint(input) {
    const { description, citizenId, wardId, location, language = 'English', images = [] } = input;

    console.log(`[GrievanceIntakeAgent] Processing complaint from citizen ${citizenId}`);

    // Step 1: AI classification via Granite
    const classification = await granite.classifyGrievance(description, language);

    // Step 2: Build structured grievance
    const grievance = {
      grievanceId: 'GR' + Date.now().toString().slice(-6),
      citizenId,
      citizenName: this._getCitizenName(citizenId),
      wardId,
      category: classification.category,
      description,
      location: location || classification.location_hint || 'Location not provided',
      priority: classification.priority,
      departmentId: this._mapDepartment(classification.department),
      status: 'submitted',
      aiSummary: classification.summary,
      aiClassification: classification,
      images,
      language,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resolvedAt: null,
      sla: classification.suggested_sla,
      escalated: false,
      statusHistory: [
        { status: 'submitted', timestamp: new Date().toISOString(), note: 'Complaint received via AI intake agent' }
      ],
    };

    // Step 3: Persist
    const store = getDb();
    if (store) store.grievances.push(grievance);

    console.log(`[GrievanceIntakeAgent] Created grievance ${grievance.grievanceId}, category: ${grievance.category}, priority: ${grievance.priority}`);

    // Step 4: Hand off to Municipal Routing Agent
    const routing = await municipalRoutingAgent.route(grievance);

    // Step 5: Notify Route Optimization Agent if collection-related
    if (['missed_collection', 'overflowing_bin'].includes(grievance.category)) {
      await routeOptimizationAgent.flagPriorityCollection(grievance);
    }

    // Step 6: Update Ward Analytics
    await wardAnalyticsAgent.recordGrievance(grievance);

    return { grievance, routing };
  }

  _getCitizenName(citizenId) {
    const store = getDb();
    if (!store) return 'Unknown';
    const citizen = store.citizens.find(c => c.citizenId === citizenId);
    return citizen ? citizen.name : 'Unknown';
  }

  _mapDepartment(deptName) {
    const store = getDb();
    if (!store) return 'D01';
    const dept = store.departments.find(d => d.name === deptName);
    return dept ? dept.deptId : 'D01';
  }
}

// ══════════════════════════════════════════════════════════════
// AGENT 2: MUNICIPAL ROUTING AGENT
// ══════════════════════════════════════════════════════════════
class MunicipalRoutingAgent {
  async route(grievance) {
    console.log(`[MunicipalRoutingAgent] Routing grievance ${grievance.grievanceId}`);

    const routingRules = {
      missed_collection: { deptId: 'D03', slaHours: 8, escalateAfterHours: 16 },
      overflowing_bin: { deptId: 'D03', slaHours: 8, escalateAfterHours: 16 },
      illegal_dumping: { deptId: 'D02', slaHours: 12, escalateAfterHours: 24 },
      mixed_waste_collection: { deptId: 'D01', slaHours: 24, escalateAfterHours: 48 },
      hazardous_waste: { deptId: 'D04', slaHours: 4, escalateAfterHours: 6 },
      stray_animals_waste: { deptId: 'D05', slaHours: 48, escalateAfterHours: 96 },
      vehicle_delay: { deptId: 'D03', slaHours: 24, escalateAfterHours: 48 },
      other: { deptId: 'D01', slaHours: 48, escalateAfterHours: 96 },
    };

    const rule = routingRules[grievance.category] || routingRules.other;
    const slaDeadline = new Date(Date.now() + rule.slaHours * 3600000).toISOString();
    const escalateAt = new Date(Date.now() + rule.escalateAfterHours * 3600000).toISOString();

    // Update grievance
    grievance.departmentId = rule.deptId;
    grievance.slaDeadline = slaDeadline;
    grievance.escalateAt = escalateAt;
    grievance.status = 'assigned';
    grievance.updatedAt = new Date().toISOString();
    grievance.statusHistory.push({
      status: 'assigned',
      timestamp: new Date().toISOString(),
      note: `Auto-routed to department ${rule.deptId} by Municipal Routing Agent`,
    });

    const store = getDb();
    const dept = store?.departments.find(d => d.deptId === rule.deptId);

    console.log(`[MunicipalRoutingAgent] Routed to ${dept?.name || rule.deptId}, SLA: ${rule.slaHours}h`);

    return {
      department: dept?.name || rule.deptId,
      slaDeadline,
      escalateAt,
      contactEmail: dept?.email,
    };
  }

  async updateStatus(grievanceId, status, note, officerId) {
    const store = getDb();
    if (!store) return null;
    const grievance = store.grievances.find(g => g.grievanceId === grievanceId);
    if (!grievance) return null;

    grievance.status = status;
    grievance.updatedAt = new Date().toISOString();
    if (status === 'resolved') grievance.resolvedAt = new Date().toISOString();
    grievance.statusHistory.push({
      status,
      timestamp: new Date().toISOString(),
      note: note || `Status updated to ${status}`,
      updatedBy: officerId,
    });

    // Escalation logic
    if (status === 'escalated') grievance.escalated = true;

    // Notify ward analytics
    if (status === 'resolved') {
      await wardAnalyticsAgent.recordResolution(grievance);
    }

    return grievance;
  }
}

// ══════════════════════════════════════════════════════════════
// AGENT 3: ROUTE OPTIMIZATION AGENT
// ══════════════════════════════════════════════════════════════
class RouteOptimizationAgent {
  async flagPriorityCollection(grievance) {
    console.log(`[RouteOptimizationAgent] Flagging priority collection for grievance ${grievance.grievanceId}`);
    const store = getDb();
    if (!store) return;

    // Find pending collections in this ward
    const pending = store.collections.filter(
      c => c.wardId === grievance.wardId && ['pending', 'missed'].includes(c.status)
    );

    if (pending.length === 0) {
      // Create a new collection request
      const newCollection = {
        collectionId: 'COL' + Date.now().toString().slice(-6),
        wardId: grievance.wardId,
        vehicleId: null,
        address: grievance.location,
        wetWaste: 0, dryWaste: 0, hazardousWaste: 0, totalWaste: 0,
        status: 'pending',
        timestamp: new Date().toISOString(),
        missedCount: 1,
        grievanceRef: grievance.grievanceId,
        priority: grievance.priority,
      };
      store.collections.push(newCollection);
    }
  }

  async generateOptimizedRoute(vehicleId) {
    const store = getDb();
    if (!store) return null;

    const vehicle = store.vehicles.find(v => v.vehicleId === vehicleId);
    if (!vehicle) return null;

    const pending = store.collections.filter(
      c => c.wardId === vehicle.assignedWard && ['pending', 'missed'].includes(c.status)
    );
    const wardGrievances = store.grievances.filter(
      g => g.wardId === vehicle.assignedWard && g.status !== 'resolved'
    );

    const aiResult = await granite.optimizeRoute(vehicle, pending, wardGrievances);

    const route = {
      routeId: 'RT' + Date.now().toString().slice(-6),
      vehicleId,
      wardId: vehicle.assignedWard,
      generatedAt: new Date().toISOString(),
      stops: pending.map((c, i) => ({
        stopId: i + 1,
        address: c.address,
        priority: c.missedCount >= 3 ? 'critical' : c.missedCount >= 1 ? 'high' : 'normal',
        missedDays: c.missedCount || 0,
        estimatedTime: this._estimateTime(i),
        collectionType: 'mixed',
        collectionId: c.collectionId,
      })).sort((a, b) => {
        const pOrder = { critical: 0, high: 1, normal: 2 };
        return pOrder[a.priority] - pOrder[b.priority];
      }),
      totalDistance: parseFloat((pending.length * 2.5 + Math.random() * 3).toFixed(1)),
      estimatedDuration: pending.length * 35,
      aiRationale: aiResult.rationale || 'Optimized based on missed collection days and complaint priority.',
      aiRecommendation: aiResult.recommendation,
    };

    // Update or add to routeRecommendations
    const existing = store.routeRecommendations.findIndex(r => r.vehicleId === vehicleId);
    if (existing >= 0) store.routeRecommendations[existing] = route;
    else store.routeRecommendations.push(route);

    console.log(`[RouteOptimizationAgent] Generated route ${route.routeId} for vehicle ${vehicleId} with ${route.stops.length} stops`);
    return route;
  }

  _estimateTime(stopIndex) {
    const base = 7 * 60 + 30; // 7:30 AM in minutes
    const t = base + stopIndex * 45;
    const h = Math.floor(t / 60).toString().padStart(2, '0');
    const m = (t % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }
}

// ══════════════════════════════════════════════════════════════
// AGENT 4: SEGREGATION COMPLIANCE TRACKING AGENT
// ══════════════════════════════════════════════════════════════
class SegregationComplianceAgent {
  async recordCompliance(data) {
    const { citizenId, wardId, wetCompliance, dryCompliance, hazardousCompliance } = data;
    const overall = wetCompliance && dryCompliance && hazardousCompliance;

    const record = {
      recordId: 'SR' + Date.now().toString().slice(-6),
      citizenId, wardId,
      wetCompliance, dryCompliance, hazardousCompliance,
      overallCompliance: overall,
      timestamp: new Date().toISOString(),
      notes: data.notes || '',
    };

    const store = getDb();
    if (store) {
      store.segregationRecords.push(record);
      // Update citizen score
      const citizen = store.citizens.find(c => c.citizenId === citizenId);
      if (citizen) {
        const score = (wetCompliance ? 33 : 0) + (dryCompliance ? 33 : 0) + (hazardousCompliance ? 34 : 0);
        citizen.segregationScore = Math.round((citizen.segregationScore * 0.7) + (score * 0.3));
      }
      // Update ward compliance
      await this._updateWardCompliance(wardId, store);
    }

    // Generate nudge if non-compliant
    if (!overall && store) {
      const citizen = store.citizens.find(c => c.citizenId === citizenId);
      if (citizen) {
        record.nudge = await granite.generateCitizenNudge(citizen);
      }
    }

    return record;
  }

  async generateNudge(citizenId) {
    const store = getDb();
    if (!store) return null;
    const citizen = store.citizens.find(c => c.citizenId === citizenId);
    if (!citizen) return null;
    return granite.generateCitizenNudge(citizen);
  }

  async _updateWardCompliance(wardId, store) {
    const ward = store.wards.find(w => w.wardId === wardId);
    if (!ward) return;
    const recentRecords = store.segregationRecords
      .filter(r => r.wardId === wardId)
      .slice(-50);
    if (recentRecords.length === 0) return;
    const compliant = recentRecords.filter(r => r.overallCompliance).length;
    ward.segregationCompliance = Math.round((compliant / recentRecords.length) * 100);
  }

  getWardComplianceReport(wardId) {
    const store = getDb();
    if (!store) return null;
    const records = store.segregationRecords.filter(r => r.wardId === wardId);
    const total = records.length;
    if (total === 0) return { wardId, compliance: 0, total: 0 };
    const compliant = records.filter(r => r.overallCompliance).length;
    const wetOk = records.filter(r => r.wetCompliance).length;
    const dryOk = records.filter(r => r.dryCompliance).length;
    const hazOk = records.filter(r => r.hazardousCompliance).length;
    return {
      wardId, total, compliant,
      complianceRate: Math.round((compliant / total) * 100),
      wetComplianceRate: Math.round((wetOk / total) * 100),
      dryComplianceRate: Math.round((dryOk / total) * 100),
      hazardousComplianceRate: Math.round((hazOk / total) * 100),
    };
  }
}

// ══════════════════════════════════════════════════════════════
// AGENT 5: WARD ANALYTICS DASHBOARD AGENT
// ══════════════════════════════════════════════════════════════
class WardAnalyticsAgent {
  async recordGrievance(grievance) {
    const store = getDb();
    if (!store) return;
    const ward = store.wards.find(w => w.wardId === grievance.wardId);
    if (ward) ward.complaintCount = (ward.complaintCount || 0) + 1;
  }

  async recordResolution(grievance) {
    const store = getDb();
    if (!store) return;
    // Could update average resolution time, etc.
    console.log(`[WardAnalyticsAgent] Grievance ${grievance.grievanceId} resolved, updating ward stats`);
  }

  async getDashboardData(wardId = null) {
    const store = getDb();
    if (!store) return null;

    const wards = wardId ? store.wards.filter(w => w.wardId === wardId) : store.wards;

    const totalWasteGenerated = wards.reduce((s, w) => s + w.wasteGenerated, 0);
    const totalWasteCollected = wards.reduce((s, w) => s + w.wasteCollected, 0);
    const avgCompliance = Math.round(wards.reduce((s, w) => s + w.segregationCompliance, 0) / wards.length);
    const totalMissed = wards.reduce((s, w) => s + w.missedCollections, 0);
    const totalComplaints = store.grievances.length;
    const openGrievances = store.grievances.filter(g => g.status !== 'resolved' && g.status !== 'rejected').length;
    const resolvedGrievances = store.grievances.filter(g => g.status === 'resolved').length;
    const escalated = store.grievances.filter(g => g.escalated).length;

    // Avg resolution time
    const resolved = store.grievances.filter(g => g.resolvedAt);
    const avgResolutionHours = resolved.length > 0
      ? Math.round(resolved.reduce((s, g) => {
          return s + (new Date(g.resolvedAt) - new Date(g.createdAt)) / 3600000;
        }, 0) / resolved.length)
      : 0;

    // High-risk wards
    const highRisk = store.wards.filter(w => w.segregationCompliance < 60 || w.missedCollections > 5);

    // Generate AI insights for each ward
    const wardInsights = await Promise.all(
      wards.map(async w => ({
        wardId: w.wardId,
        wardName: w.name,
        insights: await granite.generateWardInsights(w),
      }))
    );

    // Vehicle performance
    const vehicleStats = store.vehicles.map(v => ({
      vehicleId: v.vehicleId,
      type: v.type,
      driver: v.driver,
      status: v.status,
      loadPercent: Math.round((v.currentLoad / v.capacity) * 100),
      fuelLevel: v.fuelLevel,
      assignedWard: v.assignedWard,
    }));

    return {
      summary: {
        totalWasteGenerated: parseFloat(totalWasteGenerated.toFixed(1)),
        totalWasteCollected: parseFloat(totalWasteCollected.toFixed(1)),
        collectionEfficiency: parseFloat(((totalWasteCollected / totalWasteGenerated) * 100).toFixed(1)),
        avgSegregationCompliance: avgCompliance,
        totalMissedCollections: totalMissed,
        totalComplaints,
        openGrievances,
        resolvedGrievances,
        escalatedGrievances: escalated,
        avgResolutionHours,
      },
      wards,
      highRiskWards: highRisk,
      wardInsights,
      vehicleStats,
      circularEconomy: store.circularEconomyStats,
      recentGrievances: store.grievances.slice(-10).reverse(),
    };
  }
}

// ── Instantiate agents ──────────────────────────────────────
const grievanceIntakeAgent = new GrievanceIntakeAgent();
const municipalRoutingAgent = new MunicipalRoutingAgent();
const routeOptimizationAgent = new RouteOptimizationAgent();
const segregationComplianceAgent = new SegregationComplianceAgent();
const wardAnalyticsAgent = new WardAnalyticsAgent();

module.exports = {
  setDb,
  getDb,
  grievanceIntakeAgent,
  municipalRoutingAgent,
  routeOptimizationAgent,
  segregationComplianceAgent,
  wardAnalyticsAgent,
};
