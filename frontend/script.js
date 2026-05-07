const API_BASE = window.SMART_CITY_API_BASE || "";

const state = {
  traffic: null,
  air: null,
  energy: null,
  alerts: null,
  summary: null,
  currentSection: "dashboard",
  dataMode: "live",
};

const pageMeta = {
  dashboard: {
    title: "Executive Monitoring Overview",
    status: "Operations feed online",
  },
  traffic: {
    title: "Traffic Intelligence Console",
    status: "Mobility analytics synchronized",
  },
  air: {
    title: "Air Quality Intelligence",
    status: "Atmospheric telemetry active",
  },
  energy: {
    title: "Energy Operations Analytics",
    status: "Grid efficiency engine online",
  },
  alerts: {
    title: "Alert Response Command Center",
    status: "Priority incident monitoring active",
  },
};

const elements = {
  refreshButton: document.getElementById("refreshButton"),
  pageTitle: document.getElementById("pageTitle"),
  pageStatus: document.getElementById("pageStatus"),
  uptimeValue: document.getElementById("uptimeValue"),
  lastUpdated: document.getElementById("lastUpdated"),
  lastUpdatedSidebar: document.getElementById("lastUpdatedSidebar"),
  navItems: [...document.querySelectorAll(".nav-item")],
  sections: [...document.querySelectorAll(".view-section")],
  dashboardOverviewCards: document.getElementById("dashboardOverviewCards"),
  executiveKpis: document.getElementById("executiveKpis"),
  dashboardHighlights: document.getElementById("dashboardHighlights"),
  trafficStatus: document.getElementById("trafficStatus"),
  trafficKpis: document.getElementById("trafficKpis"),
  trafficBars: document.getElementById("trafficBars"),
  trafficDetail: document.getElementById("trafficDetail"),
  airStatus: document.getElementById("airStatus"),
  airKpis: document.getElementById("airKpis"),
  airMetrics: document.getElementById("airMetrics"),
  airDetail: document.getElementById("airDetail"),
  energyStatus: document.getElementById("energyStatus"),
  energyKpis: document.getElementById("energyKpis"),
  energyBars: document.getElementById("energyBars"),
  energyDetail: document.getElementById("energyDetail"),
  alertsStatus: document.getElementById("alertsStatus"),
  alertsKpis: document.getElementById("alertsKpis"),
  alertsList: document.getElementById("alertsList"),
};

async function fetchJson(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}`);
  }
  return response.json();
}

function round(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function percentChange(current, previous) {
  const delta = ((current - previous) / previous) * 100;
  const rounded = round(Math.abs(delta), 1);
  return `${delta >= 0 ? "+" : "-"}${rounded}%`;
}

function directionFrom(current, previous, inverse = false) {
  if (Math.abs(current - previous) < 0.2) {
    return "stable";
  }

  const upward = current > previous ? "up" : "down";
  if (!inverse) {
    return upward;
  }

  return upward === "up" ? "down" : "up";
}

function formatSeverity(count) {
  if (count >= 2) {
    return "critical";
  }
  if (count === 1) {
    return "high";
  }
  return "low";
}

function buildLocalSimulation() {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const commuterPulse = Math.sin(((hour - 7) / 24) * Math.PI * 2);
  const eveningPulse = Math.sin(((hour - 17) / 24) * Math.PI * 2);
  const dayPulse = Math.sin(((hour + minute / 60) / 24) * Math.PI * 2);

  const trafficCongestion = Math.max(28, Math.min(88, round(54 + commuterPulse * 18 + eveningPulse * 14 + minute / 20)));
  const yesterdayTrafficCongestion = round(trafficCongestion - (commuterPulse > 0 ? 4.2 : -2.7));
  const averageSpeed = round(Math.max(18, 52 - trafficCongestion * 0.28));
  const yesterdayAverageSpeed = round(averageSpeed + 2.8);
  const incidentsCount = Math.max(2, Math.round(trafficCongestion / 14));
  const transitReliability = Math.max(89, round(98 - trafficCongestion * 0.07));

  const morningTraffic = Math.min(95, Math.round(trafficCongestion + 11));
  const afternoonTraffic = Math.round(trafficCongestion - 2);
  const nightTraffic = Math.max(22, Math.round(trafficCongestion - 24));

  const airAqi = Math.max(38, Math.min(142, Math.round(34 + trafficCongestion * 0.72 + Math.max(dayPulse, 0) * 12)));
  const yesterdayAqi = Math.max(34, Math.round(airAqi - 6));
  const pm25 = round(8 + trafficCongestion * 0.24);
  const pm10 = round(19 + trafficCongestion * 0.46);
  const no2 = round(16 + trafficCongestion * 0.19);
  const o3 = round(24 + Math.max(dayPulse, 0) * 14);

  const baseEnergy = round(338 + Math.max(dayPulse, -0.3) * 88 + Math.max(eveningPulse, 0) * 72);
  const totalConsumption = Math.round(baseEnergy);
  const yesterdayConsumption = Math.round(totalConsumption - 18);
  const efficiencyScore = round(95 - Math.max(0, (totalConsumption - 420) * 0.03));
  const yesterdayEfficiency = round(efficiencyScore - 0.8);
  const renewableRatio = Math.round(57 + Math.max(0, Math.sin(((hour - 10) / 24) * Math.PI * 2)) * 10);
  const peakForecast = totalConsumption + 34;

  const activeAlerts = Math.max(3, incidentsCount + (airAqi >= 95 ? 1 : 0));
  const criticalAlerts = airAqi >= 110 || trafficCongestion >= 82 ? 1 : 0;
  const resolvedAlerts = Math.max(4, activeAlerts + 5);

  const trafficStatus = trafficCongestion >= 75 ? "Warning" : trafficCongestion >= 55 ? "Moderate" : "Good";
  const airStatus = airAqi <= 50 ? "Good" : airAqi <= 100 ? "Moderate" : "Unhealthy";
  const healthRisk = airAqi <= 50 ? "low" : airAqi <= 100 ? "medium" : "high";
  const efficiencyStatus = efficiencyScore >= 92 ? "Good" : efficiencyScore >= 88 ? "Warning" : "High";
  const loadStatus = totalConsumption >= 480 ? "Warning" : "Good";

  return {
    traffic: {
      updated_at: now.toISOString(),
      congestion_level: trafficCongestion,
      target_congestion: 48,
      peak_hours: ["07:00-09:00", "17:00-19:00"],
      average_speed: averageSpeed,
      incidents_count: incidentsCount,
      prediction_trend: directionFrom(trafficCongestion, yesterdayTrafficCongestion),
      status_classification: trafficStatus,
      health_risk_level: trafficStatus.toLowerCase(),
      vehicle_count: 12480 + Math.round(trafficCongestion * 34),
      average_delay_minutes: round(4 + trafficCongestion * 0.09),
      transit_reliability: transitReliability,
      focus_corridor: "Central Loop Corridor",
      time_segments: [
        { label: "Morning", value: morningTraffic },
        { label: "Afternoon", value: afternoonTraffic },
        { label: "Night", value: nightTraffic },
      ],
      comparison: {
        congestion_change: percentChange(trafficCongestion, yesterdayTrafficCongestion),
        average_speed_change: percentChange(averageSpeed, yesterdayAverageSpeed),
        average_speed_direction: directionFrom(averageSpeed, yesterdayAverageSpeed),
        commute_volume_change: "+4.8%",
        prediction_change: "+6.1%",
        transit_reliability_change: "-1.2%",
      },
    },
    air: {
      updated_at: now.toISOString(),
      aqi_index: airAqi,
      pm25_level: pm25,
      pm10_level: pm10,
      health_risk_level: healthRisk,
      status_classification: airStatus,
      trend_direction: directionFrom(airAqi, yesterdayAqi, true),
      no2_level: no2,
      o3_level: o3,
      humidity: 56,
      visibility_km: airAqi <= 60 ? 10 : airAqi <= 100 ? 8 : 6,
      traffic_correlation: Math.min(92, Math.round(trafficCongestion * 0.9)),
      focus_zone: "South Innovation District",
      public_advisory:
        airAqi <= 50
          ? "Outdoor activity remains unrestricted."
          : airAqi <= 100
            ? "Sensitive groups should limit prolonged roadside exposure."
            : "Residents should reduce heavy outdoor exertion during peak traffic windows.",
      comparison: {
        aqi_change: percentChange(airAqi, yesterdayAqi),
        pm25_change: percentChange(pm25, pm25 - 1.8),
        pm10_change: percentChange(pm10, pm10 - 2.4),
        health_risk_change: airAqi <= 50 ? "0.0%" : "+1.0%",
      },
    },
    energy: {
      updated_at: now.toISOString(),
      total_consumption: totalConsumption,
      peak_usage_time: "18:00-20:00",
      peak_demand_forecast: peakForecast,
      efficiency_score: efficiencyScore,
      renewable_ratio: renewableRatio,
      trend_direction: directionFrom(totalConsumption, yesterdayConsumption),
      efficiency_status: efficiencyStatus,
      load_status: loadStatus,
      platform_uptime: "99.98",
      storage_reserve: 74,
      carbon_intensity: 126,
      load_profile: [
        { label: "Morning", value: Math.round(totalConsumption * 0.82) },
        { label: "Afternoon", value: Math.round(totalConsumption * 0.92) },
        { label: "Evening", value: totalConsumption },
      ],
      comparison: {
        yesterday_total_consumption: yesterdayConsumption,
        total_consumption_change: percentChange(totalConsumption, yesterdayConsumption),
        peak_shift_change: "+3.5%",
        efficiency_score_change: percentChange(efficiencyScore, yesterdayEfficiency),
        efficiency_direction: directionFrom(efficiencyScore, yesterdayEfficiency),
        renewable_ratio_change: "+2.4%",
        platform_uptime_change: "0.0%",
      },
    },
    alerts: {
      updated_at: now.toISOString(),
      summary: {
        active: activeAlerts,
        active_change: "+1.0%",
        active_direction: "up",
        critical: criticalAlerts,
        critical_change: criticalAlerts ? "+100.0%" : "0.0%",
        critical_direction: criticalAlerts ? "up" : "stable",
        resolved: resolvedAlerts,
        resolution_rate: 84,
        resolution_rate_change: "+4.3%",
        resolution_rate_direction: "up",
        mean_resolution_time: "17 min",
        escalated: criticalAlerts + 1,
        latest_severity: formatSeverity(criticalAlerts),
        latest_shift_change: criticalAlerts ? "+1.0%" : "0.0%",
        latest_shift_direction: criticalAlerts ? "up" : "stable",
        latest_zone: criticalAlerts ? "Central Loop" : "Harbor Edge",
      },
      items: [
        {
          alert_id: "ALR-1042",
          severity: criticalAlerts ? "critical" : "high",
          timestamp: new Date(now.getTime() - 4 * 60 * 1000).toISOString(),
          description: "Traffic signal latency detected across Central Loop adaptive controllers.",
          status: "active",
          source: "Traffic Control Mesh",
          zone: "Central Loop",
        },
        {
          alert_id: "ALR-1039",
          severity: airAqi >= 95 ? "high" : "medium",
          timestamp: new Date(now.getTime() - 19 * 60 * 1000).toISOString(),
          description: "Air quality threshold approaching action band in South Innovation District.",
          status: "active",
          source: "Atmospheric Sensor Cluster",
          zone: "South Innovation District",
        },
        {
          alert_id: "ALR-1031",
          severity: "medium",
          timestamp: new Date(now.getTime() - 42 * 60 * 1000).toISOString(),
          description: "Battery reserve redistribution initiated to protect evening peak efficiency.",
          status: "resolved",
          source: "Energy Load Orchestrator",
          zone: "West Grid",
        },
        {
          alert_id: "ALR-1027",
          severity: "low",
          timestamp: new Date(now.getTime() - 65 * 60 * 1000).toISOString(),
          description: "Transit sensor recalibration completed after minor telemetry drift.",
          status: "resolved",
          source: "Transit Telemetry Array",
          zone: "North Hub",
        },
      ],
    },
  };
}

function formatTimestamp(isoString) {
  return new Date(isoString).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function trendArrow(direction) {
  return direction === "up" ? "&uarr;" : direction === "down" ? "&darr;" : "&rarr;";
}

function trendClass(direction) {
  return direction === "up" ? "trend-up" : direction === "down" ? "trend-down" : "trend-stable";
}

function statusClass(status) {
  return String(status).toLowerCase().replace(/\s+/g, "-");
}

function createTrendChip(change, direction, label) {
  return `
    <span class="trend-chip ${trendClass(direction)}">
      <span class="trend-dot ${direction}"></span>
      <span>${trendArrow(direction)} ${change} ${label}</span>
    </span>
  `;
}

function createStatusBadge(label, tone) {
  return `<span class="status-badge ${statusClass(tone || label)}">${label}</span>`;
}

function setActiveNav(sectionName) {
  elements.navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.section === sectionName);
  });
}

function showSection(sectionName) {
  state.currentSection = sectionName;

  elements.sections.forEach((section) => {
    section.classList.toggle("active", section.dataset.view === sectionName);
  });

  setActiveNav(sectionName);
  elements.pageTitle.textContent = pageMeta[sectionName].title;
  elements.pageStatus.textContent =
    state.dataMode === "live" ? pageMeta[sectionName].status : "Local simulation mode active";
}

function setupNavigation() {
  elements.navItems.forEach((item) => {
    item.addEventListener("click", () => showSection(item.dataset.section));
  });
}

function createOverviewCard(card) {
  return `
    <article class="overview-card glass-card ${card.highlight ? "highlight" : ""}">
      <div class="overview-head">
        <div>
          <span>${card.title}</span>
          <strong class="overview-value">${card.value}</strong>
          <p class="overview-note">${card.note}</p>
        </div>
        ${createStatusBadge(card.status, card.statusTone)}
      </div>
      <div class="overview-foot">
        ${createTrendChip(card.change, card.direction, "vs yesterday")}
        <small class="kpi-subtitle">${card.subtext}</small>
      </div>
    </article>
  `;
}

function createMiniKpi(item) {
  return `
    <div class="mini-kpi glass-card">
      <span class="mini-label">${item.label}</span>
      <strong class="mini-value">${item.value}</strong>
      ${createTrendChip(item.change, item.direction, "daily shift")}
    </div>
  `;
}

function createKpiCard(kpi) {
  return `
    <article class="kpi-card glass-card ${kpi.highlight ? "highlight" : ""}">
      <div class="kpi-head">
        <div>
          <span>${kpi.label}</span>
          <strong class="kpi-value">${kpi.value}</strong>
          <p class="kpi-subtitle">${kpi.subtitle}</p>
        </div>
        ${createStatusBadge(kpi.status, kpi.statusTone)}
      </div>
      <div class="kpi-foot">
        ${createTrendChip(kpi.change, kpi.direction, "vs yesterday")}
        <small class="kpi-subtitle">${kpi.context}</small>
      </div>
    </article>
  `;
}

function createDetailCard(title, body, badgeLabel, badgeTone) {
  return `
    <div class="detail-card glass-card">
      <div class="detail-head">
        <strong>${title}</strong>
        ${badgeLabel ? createStatusBadge(badgeLabel, badgeTone || badgeLabel) : ""}
      </div>
      <div class="detail-copy">
        <p>${body}</p>
      </div>
    </div>
  `;
}

function createMetricCard(label, value, status) {
  return `
    <div class="metric-card glass-card">
      <span class="metric-label">${label}</span>
      <strong class="metric-value">${value}</strong>
      ${createStatusBadge(status.label, status.tone)}
    </div>
  `;
}

function createBarCard(item, unit, maxValue) {
  const height = Math.max(Math.round((item.value / maxValue) * 180), 60);
  return `
    <div class="analytics-bar-card">
      <div class="bar-shell">
        <div class="bar-visual" style="height: ${height}px"></div>
      </div>
      <div class="bar-meta">
        <strong>${item.label}</strong>
        <span>${item.value}${unit}</span>
      </div>
    </div>
  `;
}

function renderDashboard() {
  const { summary, traffic, air, energy, alerts } = state;

  const overviewCards = [
    {
      title: "Traffic Congestion",
      value: `${traffic.congestion_level}%`,
      note: `${traffic.average_speed} km/h corridor speed`,
      status: traffic.status_classification,
      statusTone: traffic.health_risk_level || traffic.status_classification,
      change: traffic.comparison.congestion_change,
      direction: traffic.prediction_trend,
      subtext: `Peak ${traffic.peak_hours.join(" | ")}`,
      highlight: traffic.congestion_level >= 70,
    },
    {
      title: "Air Quality Index",
      value: `${air.aqi_index}`,
      note: `${air.status_classification} air condition`,
      status: air.status_classification,
      statusTone: air.health_risk_level,
      change: air.comparison.aqi_change,
      direction: air.trend_direction,
      subtext: `${air.pm25_level} PM2.5 | ${air.pm10_level} PM10`,
      highlight: air.aqi_index >= 100,
    },
    {
      title: "Energy Consumption",
      value: `${energy.total_consumption} MW`,
      note: `${energy.renewable_ratio}% renewable supply`,
      status: energy.efficiency_status,
      statusTone: energy.efficiency_score >= 90 ? "good" : "warning",
      change: energy.comparison.total_consumption_change,
      direction: energy.trend_direction,
      subtext: `Peak window ${energy.peak_usage_time}`,
      highlight: energy.total_consumption >= 500,
    },
  ];

  elements.dashboardOverviewCards.innerHTML = overviewCards.map(createOverviewCard).join("");

  const executiveKpis = [
    {
      label: "Open Alerts",
      value: `${summary.open_alerts}`,
      change: summary.alert_delta,
      direction: summary.alert_direction,
    },
    {
      label: "Platform Uptime",
      value: `${summary.platform_uptime}%`,
      change: summary.uptime_change,
      direction: "stable",
    },
    {
      label: "Transit Reliability",
      value: `${summary.transit_reliability}%`,
      change: summary.transit_change,
      direction: traffic.prediction_trend === "up" ? "down" : "up",
    },
    {
      label: "Renewable Coverage",
      value: `${energy.renewable_ratio}%`,
      change: energy.comparison.renewable_ratio_change,
      direction: "up",
    },
  ];

  elements.executiveKpis.innerHTML = executiveKpis.map(createMiniKpi).join("");

  elements.dashboardHighlights.innerHTML = [
    createDetailCard(
      "Traffic pressure is rising in the central corridors",
      `Congestion has moved ${traffic.comparison.congestion_change} from yesterday, with predicted ${traffic.prediction_trend} direction into the ${traffic.peak_hours[1]} peak.`,
      traffic.status_classification,
      traffic.status_classification,
    ),
    createDetailCard(
      "Air quality is tracking mobility conditions",
      `AQI is ${air.aqi_index} and remains ${air.trend_direction}, largely influenced by traffic density across ${air.focus_zone}.`,
      air.health_risk_level,
      air.health_risk_level,
    ),
    createDetailCard(
      "Energy demand is clustering toward evening",
      `Total demand is ${energy.total_consumption} MW with a projected peak at ${energy.peak_usage_time}, while efficiency remains ${energy.efficiency_score}%.`,
      energy.efficiency_status,
      energy.efficiency_score >= 90 ? "good" : "warning",
    ),
  ].join("");
}

function renderTraffic() {
  const { traffic } = state;
  elements.trafficStatus.textContent = traffic.status_classification;

  const trafficKpis = [
    {
      label: "Congestion Level",
      value: `${traffic.congestion_level}%`,
      subtitle: "Realtime network occupancy",
      status: traffic.status_classification,
      statusTone: traffic.status_classification,
      change: traffic.comparison.congestion_change,
      direction: traffic.prediction_trend,
      context: `Target ${traffic.target_congestion}%`,
      highlight: traffic.congestion_level > traffic.target_congestion,
    },
    {
      label: "Average Speed",
      value: `${traffic.average_speed} km/h`,
      subtitle: "Weighted corridor average",
      status: "Healthy flow",
      statusTone: traffic.average_speed >= 35 ? "good" : "warning",
      change: traffic.comparison.average_speed_change,
      direction: traffic.comparison.average_speed_direction,
      context: `${traffic.incidents_count} incidents active`,
    },
    {
      label: "Peak Hours",
      value: traffic.peak_hours.join(" / "),
      subtitle: "Highest observed demand windows",
      status: "Forecasted",
      statusTone: "active",
      change: traffic.comparison.commute_volume_change,
      direction: traffic.prediction_trend,
      context: `${traffic.vehicle_count.toLocaleString()} vehicles/hour`,
    },
    {
      label: "Prediction Trend",
      value: `${trendArrow(traffic.prediction_trend)} ${traffic.prediction_trend}`,
      subtitle: "Next 90-minute directional model",
      status: traffic.prediction_trend === "up" ? "Warning" : "Stable",
      statusTone: traffic.prediction_trend === "up" ? "warning" : "good",
      change: traffic.comparison.prediction_change,
      direction: traffic.prediction_trend,
      context: `Delay ${traffic.average_delay_minutes} min`,
    },
  ];

  elements.trafficKpis.innerHTML = trafficKpis.map(createKpiCard).join("");

  const maxCongestion = Math.max(...traffic.time_segments.map((item) => item.value));
  elements.trafficBars.innerHTML = traffic.time_segments
    .map((item) => createBarCard(item, "%", maxCongestion))
    .join("");

  elements.trafficDetail.innerHTML = [
    createDetailCard(
      "Mobility forecast",
      `Congestion is expected to move ${traffic.prediction_trend} as the network approaches ${traffic.peak_hours[1]}. Average corridor speed is ${traffic.average_speed} km/h with ${traffic.incidents_count} live incidents requiring response.`,
      traffic.status_classification,
      traffic.status_classification,
    ),
    createDetailCard(
      "District hotspot",
      `${traffic.focus_corridor} remains the primary constraint point. Today is ${traffic.comparison.congestion_change} versus yesterday, while commute volume is ${traffic.comparison.commute_volume_change}.`,
      "Priority watch",
      "warning",
    ),
  ].join("");
}

function renderAir() {
  const { air } = state;
  elements.airStatus.textContent = air.status_classification;

  const airKpis = [
    {
      label: "AQI Index",
      value: `${air.aqi_index}`,
      subtitle: "0 to 500 environmental scale",
      status: air.status_classification,
      statusTone: air.health_risk_level,
      change: air.comparison.aqi_change,
      direction: air.trend_direction,
      context: air.health_risk_level,
      highlight: air.aqi_index >= 100,
    },
    {
      label: "PM2.5",
      value: `${air.pm25_level} ug/m3`,
      subtitle: "Fine particulate density",
      status: "Exposure",
      statusTone: air.pm25_level <= 15 ? "good" : "warning",
      change: air.comparison.pm25_change,
      direction: air.trend_direction,
      context: `Target below 15`,
    },
    {
      label: "PM10",
      value: `${air.pm10_level} ug/m3`,
      subtitle: "Coarse particulate density",
      status: "Exposure",
      statusTone: air.pm10_level <= 40 ? "good" : "warning",
      change: air.comparison.pm10_change,
      direction: air.trend_direction,
      context: `Urban corridor dust`,
    },
    {
      label: "Health Risk",
      value: air.health_risk_level,
      subtitle: "Population sensitivity level",
      status: air.health_risk_level,
      statusTone: air.health_risk_level,
      change: air.comparison.health_risk_change,
      direction: air.trend_direction,
      context: `${air.traffic_correlation}% traffic correlation`,
    },
  ];

  elements.airKpis.innerHTML = airKpis.map(createKpiCard).join("");

  elements.airMetrics.innerHTML = [
    createMetricCard("NO2", `${air.no2_level} ppb`, { label: "Vehicle linked", tone: "warning" }),
    createMetricCard("O3", `${air.o3_level} ppb`, { label: "Stable", tone: "good" }),
    createMetricCard("Humidity", `${air.humidity}%`, { label: "Balanced", tone: "active" }),
    createMetricCard("Visibility", `${air.visibility_km} km`, { label: air.visibility_km >= 8 ? "Good" : "Moderate", tone: air.visibility_km >= 8 ? "good" : "moderate" }),
  ].join("");

  elements.airDetail.innerHTML = [
    createDetailCard(
      "Air-health relationship",
      `${air.focus_zone} is carrying the highest pollutant load. AQI is ${air.comparison.aqi_change} from yesterday and is currently ${air.trend_direction} alongside elevated traffic throughput.`,
      air.status_classification,
      air.health_risk_level,
    ),
    createDetailCard(
      "Public guidance",
      `${air.public_advisory} Sensitive groups should note that PM2.5 is at ${air.pm25_level} ug/m3 and PM10 is at ${air.pm10_level} ug/m3.`,
      air.health_risk_level,
      air.health_risk_level,
    ),
  ].join("");
}

function renderEnergy() {
  const { energy } = state;
  elements.energyStatus.textContent = energy.efficiency_status;

  const energyKpis = [
    {
      label: "Total Consumption",
      value: `${energy.total_consumption} MW`,
      subtitle: "Citywide live demand",
      status: energy.load_status,
      statusTone: energy.load_status,
      change: energy.comparison.total_consumption_change,
      direction: energy.trend_direction,
      context: `Yesterday ${energy.comparison.yesterday_total_consumption} MW`,
      highlight: energy.total_consumption >= 500,
    },
    {
      label: "Peak Usage Time",
      value: energy.peak_usage_time,
      subtitle: "Projected maximum demand window",
      status: "Forecasted",
      statusTone: "active",
      change: energy.comparison.peak_shift_change,
      direction: energy.trend_direction,
      context: `${energy.peak_demand_forecast} MW forecast`,
    },
    {
      label: "Efficiency Score",
      value: `${energy.efficiency_score}%`,
      subtitle: "Distribution performance",
      status: energy.efficiency_status,
      statusTone: energy.efficiency_score >= 90 ? "good" : "warning",
      change: energy.comparison.efficiency_score_change,
      direction: energy.comparison.efficiency_direction,
      context: `${energy.storage_reserve}% reserve`,
    },
    {
      label: "Renewable Ratio",
      value: `${energy.renewable_ratio}%`,
      subtitle: "Live supply mix",
      status: "Decarbonized",
      statusTone: "good",
      change: energy.comparison.renewable_ratio_change,
      direction: "up",
      context: `${energy.carbon_intensity} gCO2/kWh`,
    },
  ];

  elements.energyKpis.innerHTML = energyKpis.map(createKpiCard).join("");

  const maxLoad = Math.max(...energy.load_profile.map((item) => item.value));
  elements.energyBars.innerHTML = energy.load_profile
    .map((item) => createBarCard(item, " MW", maxLoad))
    .join("");

  elements.energyDetail.innerHTML = [
    createDetailCard(
      "Demand concentration",
      `Energy demand is rising toward ${energy.peak_usage_time}. Total draw is ${energy.total_consumption} MW and the forecasted peak is ${energy.peak_demand_forecast} MW.`,
      energy.load_status,
      energy.load_status,
    ),
    createDetailCard(
      "Efficiency and sustainability",
      `Grid efficiency is ${energy.efficiency_score}% with ${energy.renewable_ratio}% renewable coverage. This is ${energy.comparison.efficiency_score_change} and ${energy.comparison.renewable_ratio_change} respectively versus yesterday.`,
      energy.efficiency_status,
      energy.efficiency_score >= 90 ? "good" : "warning",
    ),
  ].join("");
}

function renderAlerts() {
  const { alerts } = state;
  elements.alertsStatus.textContent = `${alerts.summary.active} active`;

  const alertKpis = [
    {
      label: "Active Alerts",
      value: `${alerts.summary.active}`,
      subtitle: "Current unresolved incidents",
      status: "Active",
      statusTone: "active",
      change: alerts.summary.active_change,
      direction: alerts.summary.active_direction,
      context: `${alerts.summary.resolved} resolved today`,
    },
    {
      label: "Critical Alerts",
      value: `${alerts.summary.critical}`,
      subtitle: "Highest priority cases",
      status: alerts.summary.critical > 0 ? "Critical" : "Stable",
      statusTone: alerts.summary.critical > 0 ? "critical" : "good",
      change: alerts.summary.critical_change,
      direction: alerts.summary.critical_direction,
      context: `${alerts.summary.mean_resolution_time} avg resolution`,
      highlight: alerts.summary.critical > 0,
    },
    {
      label: "Resolution Rate",
      value: `${alerts.summary.resolution_rate}%`,
      subtitle: "Closed vs opened today",
      status: "Response",
      statusTone: alerts.summary.resolution_rate >= 80 ? "good" : "warning",
      change: alerts.summary.resolution_rate_change,
      direction: alerts.summary.resolution_rate_direction,
      context: `${alerts.summary.escalated} escalated`,
    },
    {
      label: "Latest Severity",
      value: alerts.summary.latest_severity,
      subtitle: "Most recent incident level",
      status: alerts.summary.latest_severity,
      statusTone: alerts.summary.latest_severity,
      change: alerts.summary.latest_shift_change,
      direction: alerts.summary.latest_shift_direction,
      context: alerts.summary.latest_zone,
    },
  ];

  elements.alertsKpis.innerHTML = alertKpis.map(createKpiCard).join("");

  elements.alertsList.innerHTML = alerts.items
    .map(
      (alert) => `
        <article class="alert-item glass-card ${alert.severity}">
          <div class="alert-head">
            <div>
              <span class="alert-id">${alert.alert_id}</span>
              <strong>${alert.description}</strong>
            </div>
            ${createStatusBadge(alert.severity, alert.severity)}
          </div>
          <div class="detail-copy">
            <p>Status: ${alert.status}. Source: ${alert.source}. Affected zone: ${alert.zone}.</p>
          </div>
          <div class="overview-foot">
            ${createStatusBadge(alert.status, alert.status)}
            <span class="alert-meta">${formatTimestamp(alert.timestamp)}</span>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderAll() {
  const lastUpdated = formatTimestamp(state.summary.generated_at);
  elements.lastUpdated.textContent = lastUpdated;
  elements.lastUpdatedSidebar.textContent =
    state.dataMode === "live" ? `Updated ${lastUpdated}` : `Fallback data ${lastUpdated}`;
  elements.uptimeValue.textContent = `${state.summary.platform_uptime}%`;
  elements.pageStatus.textContent =
    state.dataMode === "live" ? pageMeta[state.currentSection].status : "Local simulation mode active";

  renderDashboard();
  renderTraffic();
  renderAir();
  renderEnergy();
  renderAlerts();
}

async function loadDashboardData() {
  elements.refreshButton.disabled = true;
  elements.refreshButton.textContent = "Syncing...";

  try {
    const [traffic, air, energy, alerts] = await Promise.all([
      fetchJson("/api/traffic"),
      fetchJson("/api/air"),
      fetchJson("/api/energy"),
      fetchJson("/api/alerts"),
    ]);

    state.traffic = traffic;
    state.air = air;
    state.energy = energy;
    state.alerts = alerts;
    state.dataMode = "live";
    state.summary = {
      generated_at: traffic.updated_at,
      platform_uptime: energy.platform_uptime,
      open_alerts: alerts.summary.active,
      alert_delta: alerts.summary.active_change,
      alert_direction: alerts.summary.active_direction,
      transit_reliability: traffic.transit_reliability,
      transit_change: traffic.comparison.transit_reliability_change,
      uptime_change: energy.comparison.platform_uptime_change,
    };

    renderAll();
  } catch (error) {
    const fallback = buildLocalSimulation();

    state.traffic = fallback.traffic;
    state.air = fallback.air;
    state.energy = fallback.energy;
    state.alerts = fallback.alerts;
    state.dataMode = "fallback";
    state.summary = {
      generated_at: fallback.traffic.updated_at,
      platform_uptime: fallback.energy.platform_uptime,
      open_alerts: fallback.alerts.summary.active,
      alert_delta: fallback.alerts.summary.active_change,
      alert_direction: fallback.alerts.summary.active_direction,
      transit_reliability: fallback.traffic.transit_reliability,
      transit_change: fallback.traffic.comparison.transit_reliability_change,
      uptime_change: fallback.energy.comparison.platform_uptime_change,
    };

    renderAll();
    elements.dashboardHighlights.innerHTML = `
      ${createDetailCard(
        "Worker API unavailable",
        `${error.message}. The dashboard is now using built-in smart city simulation data so the interface remains fully functional.`,
        "Fallback active",
        "warning",
      )}
    ` + elements.dashboardHighlights.innerHTML;
  } finally {
    elements.refreshButton.disabled = false;
    elements.refreshButton.textContent = "Refresh Data";
  }
}

elements.refreshButton.addEventListener("click", loadDashboardData);

setupNavigation();
showSection("dashboard");
loadDashboardData();
