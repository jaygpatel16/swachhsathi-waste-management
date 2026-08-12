// =============================================================
// IBM Granite LLM Service
// Integrates with IBM watsonx.ai to use IBM Granite models
// Falls back to intelligent mock responses for demo/offline mode
// =============================================================

const axios = require('axios');

class GraniteService {
  constructor() {
    this.apiKey = process.env.IBM_WATSON_API_KEY;
    this.url = process.env.IBM_WATSON_URL || 'https://us-south.ml.cloud.ibm.com';
    this.projectId = process.env.IBM_WATSON_PROJECT_ID;
    this.modelId = process.env.IBM_GRANITE_MODEL_ID || 'ibm/granite-13b-chat-v2';
    this.accessToken = null;
    this.tokenExpiry = null;
    this.isConfigured = !!(this.apiKey && this.projectId);

    if (!this.isConfigured) {
      console.log('[Granite] Running in DEMO mode – IBM watsonx.ai credentials not configured.');
    } else {
      console.log('[Granite] IBM watsonx.ai configured. Model:', this.modelId);
    }
  }

  // ── IAM Token ─────────────────────────────────────────────
  async getAccessToken() {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }
    const resp = await axios.post(
      'https://iam.cloud.ibm.com/identity/token',
      `grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=${this.apiKey}`,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    this.accessToken = resp.data.access_token;
    this.tokenExpiry = Date.now() + (resp.data.expires_in - 60) * 1000;
    return this.accessToken;
  }

  // ── Core Generate ──────────────────────────────────────────
  async generate(prompt, maxTokens = 512) {
    if (!this.isConfigured) return null;
    try {
      const token = await this.getAccessToken();
      const resp = await axios.post(
        `${this.url}/ml/v1/text/generation?version=2023-05-29`,
        {
          model_id: this.modelId,
          input: prompt,
          parameters: { max_new_tokens: maxTokens, temperature: 0.3, top_p: 0.9 },
          project_id: this.projectId,
        },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      return resp.data?.results?.[0]?.generated_text?.trim() || null;
    } catch (err) {
      console.error('[Granite] API error:', err.message);
      return null;
    }
  }

  // ── 1. Grievance Classification ────────────────────────────
  async classifyGrievance(description, language = 'English') {
    const prompt = `You are a municipal waste management AI. Classify this citizen complaint into a category and extract details.

Complaint: "${description}"
Language: ${language}

Respond in JSON with:
{
  "category": one of [missed_collection, overflowing_bin, illegal_dumping, mixed_waste_collection, vehicle_delay, hazardous_waste, stray_animals_waste, other],
  "priority": one of [critical, high, medium, low],
  "summary": "one sentence summary in English",
  "location_hint": "extracted location if any",
  "urgency_reason": "why this priority",
  "department": one of [Solid Waste Management, Sanitation & Cleaning, Collection Operations, Hazardous Waste Division, Public Health],
  "suggested_sla": "e.g. 24h"
}`;

    const result = await this.generate(prompt);
    if (result) {
      try {
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
      } catch (e) { /* fall through */ }
    }
    // Mock fallback
    return this._mockClassifyGrievance(description);
  }

  // ── 2. Ward Insights ───────────────────────────────────────
  async generateWardInsights(wardData) {
    const prompt = `You are a municipal analytics AI. Generate 3-5 actionable insights for a ward officer based on the following data:

Ward: ${wardData.name}
Waste Generated: ${wardData.wasteGenerated} MT/day
Waste Collected: ${wardData.wasteCollected} MT/day  
Segregation Compliance: ${wardData.segregationCompliance}%
Missed Collections: ${wardData.missedCollections}
Active Complaints: ${wardData.complaintCount}
Collection Efficiency: ${((wardData.wasteCollected/wardData.wasteGenerated)*100).toFixed(1)}%

Generate insights as a JSON array:
[{"type": "warning|info|alert|positive", "message": "insight text", "action": "recommended action"}]`;

    const result = await this.generate(prompt);
    if (result) {
      try {
        const jsonMatch = result.match(/\[[\s\S]*\]/);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
      } catch (e) { /* fall through */ }
    }
    return this._mockWardInsights(wardData);
  }

  // ── 3. Citizen Nudge ───────────────────────────────────────
  async generateCitizenNudge(citizenData) {
    const score = citizenData.segregationScore || 50;
    const lang = citizenData.language || 'English';
    const prompt = `You are a friendly municipal waste management assistant. Generate a short, encouraging message for a citizen about waste segregation.

Citizen segregation score: ${score}/100
Preferred language: ${lang}
Recent compliance issues: ${score < 60 ? 'wet and dry waste mixed' : score < 80 ? 'occasional mixing' : 'none'}

Write a short, friendly message (2-3 sentences) in ${lang} that encourages proper segregation. Be positive and helpful, not preachy.`;

    const result = await this.generate(prompt, 200);
    return result || this._mockCitizenNudge(score, lang);
  }

  // ── 4. Route Optimization ──────────────────────────────────
  async optimizeRoute(vehicleData, pendingCollections, complaints) {
    const prompt = `You are a route optimization AI for municipal waste collection.

Vehicle: ${vehicleData.vehicleId} (${vehicleData.type})
Current Capacity Used: ${vehicleData.currentLoad}/${vehicleData.capacity} MT
Ward: ${vehicleData.assignedWard}

Pending Collections:
${pendingCollections.map(c => `- ${c.address}: ${c.missedCount} missed days, status: ${c.status}`).join('\n')}

Active Complaints in ward: ${complaints.length}

Generate an optimized collection sequence as JSON:
{
  "rationale": "brief explanation",
  "priority_order": ["address1", "address2"],
  "estimated_total_time_mins": number,
  "critical_stops": ["addresses that need immediate attention"],
  "recommendation": "additional advice for the driver"
}`;

    const result = await this.generate(prompt);
    if (result) {
      try {
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
      } catch (e) { /* fall through */ }
    }
    return this._mockRouteOptimization(pendingCollections);
  }

  // ── 5. Chat Q&A (Waste Assistant) ─────────────────────────
  async answerWasteQuery(question, language = 'English', context = '') {
    const prompt = `You are a helpful municipal waste management assistant for Gujarat Municipal Corporation. Answer citizens' questions about waste management.

Question: "${question}"
Respond in: ${language}
${context ? `Context: ${context}` : ''}

Keep the answer helpful, concise (2-4 sentences), and accurate. Focus on Gujarat's waste management practices. If unsure, suggest contacting the municipal helpline at 1800-XXX-XXXX.`;

    const result = await this.generate(prompt, 300);
    return result || this._mockWasteAnswer(question, language);
  }

  // ── 6. Grievance Summary ───────────────────────────────────
  async summarizeGrievances(grievances) {
    if (!grievances.length) return 'No active grievances to summarize.';
    const prompt = `Summarize these municipal waste management complaints for an officer briefing in 3-4 bullet points:

${grievances.slice(0, 10).map(g => `- [${g.category}] ${g.description} (Ward: ${g.wardId}, Priority: ${g.priority})`).join('\n')}

Provide a brief situation report.`;

    const result = await this.generate(prompt, 300);
    return result || this._mockGrievanceSummary(grievances);
  }

  // ══════════════════════════════════════════════════════════
  // MOCK FALLBACKS (demo mode)
  // ══════════════════════════════════════════════════════════

  _mockClassifyGrievance(description) {
    const lower = description.toLowerCase();
    let category = 'other';
    let priority = 'medium';
    let department = 'Solid Waste Management';
    let sla = '24h';

    if (lower.includes('not collect') || lower.includes('नहीं आया') || lower.includes('ઉઠાવ્યો નહીં')) {
      category = 'missed_collection'; priority = 'high'; department = 'Collection Operations'; sla = '8h';
    } else if (lower.includes('dump') || lower.includes('pile') || lower.includes('heap')) {
      category = 'illegal_dumping'; priority = 'high'; department = 'Sanitation & Cleaning'; sla = '12h';
    } else if (lower.includes('overflow') || lower.includes('full') || lower.includes('overflowing')) {
      category = 'overflowing_bin'; priority = 'medium'; department = 'Collection Operations'; sla = '8h';
    } else if (lower.includes('mix') || lower.includes('segregat') || lower.includes('mixed')) {
      category = 'mixed_waste_collection'; priority = 'medium'; department = 'Solid Waste Management'; sla = '24h';
    } else if (lower.includes('hazard') || lower.includes('chemical') || lower.includes('toxic')) {
      category = 'hazardous_waste'; priority = 'critical'; department = 'Hazardous Waste Division'; sla = '4h';
    } else if (lower.includes('vehicle') || lower.includes('truck') || lower.includes('van')) {
      category = 'vehicle_delay'; priority = 'low'; department = 'Collection Operations'; sla = '48h';
    } else if (lower.includes('animal') || lower.includes('dog') || lower.includes('stray')) {
      category = 'stray_animals_waste'; priority = 'low'; department = 'Public Health'; sla = '48h';
    }

    const days = description.match(/(\d+)\s*days?/i);
    if (days && parseInt(days[1]) >= 3) priority = 'high';
    if (days && parseInt(days[1]) >= 5) priority = 'critical';

    const summaryMap = {
      missed_collection: 'Missed waste collection reported by citizen',
      illegal_dumping: 'Illegal garbage dumping at reported location',
      overflowing_bin: 'Community dustbin overflowing and needs immediate clearance',
      mixed_waste_collection: 'Mixed waste collection despite proper segregation by citizen',
      hazardous_waste: 'Hazardous waste disposal issue – urgent action needed',
      vehicle_delay: 'Waste collection vehicle delay reported',
      stray_animals_waste: 'Stray animals disturbing waste collection point',
      other: 'General waste management complaint',
    };

    return {
      category,
      priority,
      summary: summaryMap[category] || 'Waste management complaint',
      location_hint: null,
      urgency_reason: priority === 'critical' ? 'Public health risk' : priority === 'high' ? 'Service failure affecting multiple days' : 'Standard service issue',
      department,
      suggested_sla: sla,
    };
  }

  _mockWardInsights(wardData) {
    const efficiency = ((wardData.wasteCollected / wardData.wasteGenerated) * 100).toFixed(1);
    const insights = [];

    if (wardData.segregationCompliance < 60) {
      insights.push({ type: 'alert', message: `${wardData.name} segregation compliance is critically low at ${wardData.segregationCompliance}%. Immediate awareness drive recommended.`, action: 'Schedule door-to-door awareness campaign' });
    } else if (wardData.segregationCompliance < 75) {
      insights.push({ type: 'warning', message: `Segregation compliance in ${wardData.name} is below target at ${wardData.segregationCompliance}%.`, action: 'Send automated nudges to non-compliant households' });
    } else {
      insights.push({ type: 'positive', message: `${wardData.name} maintains strong segregation compliance at ${wardData.segregationCompliance}%.`, action: 'Share as best practice with other wards' });
    }

    if (wardData.missedCollections > 5) {
      insights.push({ type: 'alert', message: `${wardData.missedCollections} missed collections recorded in ${wardData.name}. Multiple citizen complaints filed.`, action: 'Deploy additional vehicle or reschedule route' });
    } else if (wardData.missedCollections > 0) {
      insights.push({ type: 'warning', message: `${wardData.missedCollections} missed collection(s) need resolution in ${wardData.name}.`, action: 'Review route efficiency and driver performance' });
    }

    if (efficiency < 85) {
      insights.push({ type: 'warning', message: `Collection efficiency is ${efficiency}% – ${(wardData.wasteGenerated - wardData.wasteCollected).toFixed(1)} MT/day uncollected.`, action: 'Increase vehicle frequency or capacity' });
    } else {
      insights.push({ type: 'positive', message: `Collection efficiency stands at ${efficiency}% – within acceptable range.`, action: 'Maintain current schedule' });
    }

    if (wardData.complaintCount > 20) {
      insights.push({ type: 'alert', message: `High grievance volume (${wardData.complaintCount} complaints) in ${wardData.name} indicates systemic service gaps.`, action: 'Prioritize ward for service improvement review' });
    }

    return insights;
  }

  _mockCitizenNudge(score, language) {
    if (language === 'Gujarati') {
      if (score < 60) return 'નમસ્તે! તમારો કચરો ભીનો, સૂકો અને જોખમી અલગ-અલગ કરો. આ AMC ને સ્વચ્છ રાખવામાં ઘણી મદદ કરે છે. આજથી જ શરૂ કરો!';
      if (score < 80) return 'સારી કામગીરી! તમે ઘણો સારો પ્રયત્ન કરો છો. રસોઈઘરનો ભીનો કચરો અલગ ડબ્બામાં નાખો.';
      return 'ઉત્કૃષ્ટ! તમે કચરા વ્યવ્સ્થાપનમાં ઉત્તમ ઉદાહરણ છો! ➕';
    }
    if (language === 'Hindi') {
      if (score < 60) return 'नमस्ते! कृपया गीला, सूखा और हानिकारक कचरा अलग-अलग डिब्बों में डालें। यह हमारे शहर को साफ रखने में बहुत मदद करता है।';
      if (score < 80) return 'अच्छा प्रयास! बस सब्जियों का कचरा अलग हरे डिब्बे में डालें।';
      return 'शानदार! आप कचरा अलगाव में बेमिसाल हैं! बधाई! 🌟';
    }
    // English
    if (score < 60) return 'Please segregate your waste into wet (green bin), dry (blue bin), and hazardous (red bin). Proper segregation helps keep our city clean!';
    if (score < 80) return 'Good effort! Remember to keep vegetable and food waste separate in your green bin.';
    return 'Excellent work! You are a model citizen for waste segregation. Keep it up! 🌟';
  }

  _mockRouteOptimization(pendingCollections) {
    const sorted = [...pendingCollections].sort((a, b) => (b.missedCount || 0) - (a.missedCount || 0));
    return {
      rationale: 'Prioritizing locations with the most missed collection days to reduce citizen grievances.',
      priority_order: sorted.map(c => c.address),
      estimated_total_time_mins: sorted.length * 35,
      critical_stops: sorted.filter(c => (c.missedCount || 0) >= 3).map(c => c.address),
      recommendation: 'Ensure separate bins for wet and dry waste at each stop. Report any hazardous waste to supervisor before collection.',
    };
  }

  _mockWasteAnswer(question, language) {
  const lower = question.toLowerCase();

  // ============================================================
  // ENGLISH
  // ============================================================
  if (language === 'English') {
    if (
      lower.includes('wet') ||
      lower.includes('vegetable') ||
      lower.includes('food')
    ) {
      return 'Wet waste (green bin) includes food scraps, vegetable peels, leftover food, and garden waste. It can be composted to make useful fertilizer.';
    }

    if (
      lower.includes('dry') ||
      lower.includes('paper') ||
      lower.includes('cardboard')
    ) {
      return 'Dry waste (blue bin) includes paper, cardboard, plastic bottles, glass, metal cans, and cloth. Most dry waste can be recycled.';
    }

    if (
      lower.includes('hazard') ||
      lower.includes('battery') ||
      lower.includes('medicine')
    ) {
      return 'Hazardous waste includes batteries, medicines, pesticides, chemicals, paint, and other harmful materials. Do not mix hazardous waste with regular household waste.';
    }

    if (lower.includes('plastic')) {
      return 'Plastic should generally go into the dry waste (blue) bin. Empty and rinse containers before disposal, and avoid single-use plastics whenever possible.';
    }

    if (
      lower.includes('collection') ||
      lower.includes('when') ||
      lower.includes('schedule')
    ) {
      return 'Waste collection in your ward happens Monday to Saturday. Please check the municipal schedule or app for the exact collection time in your area.';
    }

    if (
      lower.includes('missed') ||
      lower.includes('report') ||
      lower.includes('complaint')
    ) {
      return 'You can report a missed collection through the "Report Problem" section in this app or contact the municipal waste management helpline.';
    }

    return 'I can help you with waste segregation, collection schedules, plastic disposal, hazardous waste, and reporting missed collections. Please ask me your waste-management question.';
  }

  // ============================================================
  // HINDI
  // ============================================================
  if (language === 'Hindi') {
    if (
      lower.includes('गीला') ||
      lower.includes('सब्जी') ||
      lower.includes('खाना') ||
      lower.includes('भोजन')
    ) {
      return 'गीले कचरे में भोजन के अवशेष, सब्जियों के छिलके, बचा हुआ खाना और बगीचे का कचरा शामिल होता है। इसे हरे डिब्बे में डालें और इससे खाद बनाई जा सकती है।';
    }

    if (
      lower.includes('सूखा') ||
      lower.includes('कागज') ||
      lower.includes('प्लास्टिक') ||
      lower.includes('कार्डबोर्ड')
    ) {
      return 'सूखे कचरे में कागज, कार्डबोर्ड, प्लास्टिक की बोतलें, कांच और धातु जैसी चीजें शामिल होती हैं। इन्हें नीले डिब्बे में रखें ताकि इन्हें रिसाइकल किया जा सके।';
    }

    if (
      lower.includes('खतरनाक') ||
      lower.includes('बैटरी') ||
      lower.includes('दवा') ||
      lower.includes('दवाइ')
    ) {
      return 'बैटरी, दवाइयां, कीटनाशक, रसायन और पेंट जैसे पदार्थ खतरनाक कचरे में आते हैं। इन्हें सामान्य घरेलू कचरे के साथ न मिलाएं और उचित संग्रह केंद्र पर जमा करें।';
    }

    if (lower.includes('प्लास्टिक')) {
      return 'प्लास्टिक को सामान्यतः सूखे कचरे वाले नीले डिब्बे में डालें। प्लास्टिक के कंटेनर को खाली और साफ करके डालें तथा जहां संभव हो एकल-उपयोग प्लास्टिक से बचें।';
    }

    if (
      lower.includes('कचरा कब') ||
      lower.includes('कचरा') && lower.includes('कब') ||
      lower.includes('समय') ||
      lower.includes('शेड्यूल')
    ) {
      return 'आपके वार्ड में कचरा संग्रहण सोमवार से शनिवार तक होता है। अपने क्षेत्र का सही समय जानने के लिए नगर निगम की स्थानीय जानकारी या ऐप देखें।';
    }

    if (
      lower.includes('नहीं आया') ||
      lower.includes('नहीं उठाया') ||
      lower.includes('शिकायत') ||
      lower.includes('रिपोर्ट')
    ) {
      return 'यदि आपके घर से कचरा नहीं उठाया गया है, तो आप इस ऐप के "Report Problem" सेक्शन से शिकायत दर्ज कर सकते हैं।';
    }

    return 'मैं कचरा अलग करने, कचरा संग्रहण के समय, प्लास्टिक, खतरनाक कचरे और शिकायत दर्ज करने में आपकी मदद कर सकता हूँ। अपना सवाल हिंदी में पूछें।';
  }

  // ============================================================
  // GUJARATI
  // ============================================================
  if (language === 'Gujarati') {
    if (
      lower.includes('ભીનો') ||
      lower.includes('શાકભાજી') ||
      lower.includes('ખોરાક') ||
      lower.includes('ભોજન')
    ) {
      return 'ભીના કચરામાં ખોરાકના અવશેષો, શાકભાજીના છાલ, બચેલું ભોજન અને બગીચાનો કચરો આવે છે. તેને લીલા ડબ્બામાં નાખવો અને તેમાંથી ખાતર બનાવી શકાય છે.';
    }

    if (
      lower.includes('સૂકો') ||
      lower.includes('કાગળ') ||
      lower.includes('પ્લાસ્ટિક') ||
      lower.includes('કાર્ડબોર્ડ')
    ) {
      return 'સૂકા કચરામાં કાગળ, કાર્ડબોર્ડ, પ્લાસ્ટિકની બોટલો, કાચ અને ધાતુ જેવી વસ્તુઓ આવે છે. તેને વાદળી ડબ્બામાં નાખો જેથી તેનું રિસાયક્લિંગ થઈ શકે.';
    }

    if (
      lower.includes('જોખમી') ||
      lower.includes('બેટરી') ||
      lower.includes('દવા') ||
      lower.includes('રસાયણ')
    ) {
      return 'બેટરી, દવાઓ, જંતુનાશક, રસાયણો અને પેઇન્ટ જેવા પદાર્થો જોખમી કચરામાં આવે છે. તેમને સામાન્ય ઘરેલુ કચરા સાથે ભેળવશો નહીં અને યોગ્ય સંગ્રહ કેન્દ્ર પર આપો.';
    }

    if (lower.includes('પ્લાસ્ટિક')) {
      return 'પ્લાસ્ટિક સામાન્ય રીતે સૂકા કચરાના વાદળી ડબ્બામાં નાખવું જોઈએ. પ્લાસ્ટિકના કન્ટેનરને ખાલી અને સાફ કરીને નાખો અને શક્ય હોય ત્યાં સુધી સિંગલ-યુઝ પ્લાસ્ટિકનો ઉપયોગ ટાળો.';
    }

    if (
      lower.includes('કચરો ક્યારે') ||
      (lower.includes('કચરો') && lower.includes('ક્યારે')) ||
      lower.includes('સમય') ||
      lower.includes('શેડ્યૂલ')
    ) {
      return 'તમારા વોર્ડમાં કચરો સંગ્રહ સોમવારથી શનિવાર સુધી થાય છે. તમારા વિસ્તારનો ચોક્કસ સમય જાણવા માટે સ્થાનિક મ્યુનિસિપલ શેડ્યૂલ અથવા એપ તપાસો.';
    }

    if (
      lower.includes('ઉઠાવ્યો નહીં') ||
      lower.includes('કચરો નથી આવ્યો') ||
      lower.includes('ફરિયાદ') ||
      lower.includes('રિપોર્ટ')
    ) {
      return 'જો તમારા ઘરેથી કચરો લેવામાં આવ્યો નથી, તો તમે આ એપના "Report Problem" વિભાગમાંથી ફરિયાદ નોંધાવી શકો છો.';
    }

    return 'હું કચરાનું વિભાજન, કચરો સંગ્રહ સમય, પ્લાસ્ટિક, જોખમી કચરો અને ફરિયાદ નોંધાવવા અંગે તમારી મદદ કરી શકું છું. તમારો પ્રશ્ન ગુજરાતીમાં પૂછો.';
  }

  // Fallback
  return 'I can help you with waste segregation, collection schedules, plastic disposal, hazardous waste, and complaints.';
}

  _mockGrievanceSummary(grievances) {
    const byCategory = {};
    grievances.forEach(g => {
      byCategory[g.category] = (byCategory[g.category] || 0) + 1;
    });
    const lines = Object.entries(byCategory).map(([cat, count]) => `• ${count} complaint(s) for ${cat.replace(/_/g, ' ')}`);
    const critical = grievances.filter(g => g.priority === 'critical' || g.priority === 'high');
    if (critical.length) lines.push(`• ${critical.length} high/critical priority items need immediate action`);
    const escalated = grievances.filter(g => g.escalated);
    if (escalated.length) lines.push(`• ${escalated.length} complaint(s) have been escalated`);
    return lines.join('\n');
  }
}

module.exports = new GraniteService();
