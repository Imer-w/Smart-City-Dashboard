const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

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

function buildSimulation() {
  const now = new Date();
  const hour = now.getUTCHours();
  const minute = now.getUTCMinutes();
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
    updated_at: now.toISOString(),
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

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders,
  });
}

const routes = {
  "/api/traffic": () => buildSimulation().traffic,
  "/api/air": () => buildSimulation().air,
  "/api/energy": () => buildSimulation().energy,
  "/api/alerts": () => buildSimulation().alerts,
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const handler = routes[url.pathname];

    if (!handler) {
      return jsonResponse(
        {
          error: "Not Found",
          availableEndpoints: Object.keys(routes),
        },
        404,
      );
    }

    return jsonResponse(handler());
  },
};
