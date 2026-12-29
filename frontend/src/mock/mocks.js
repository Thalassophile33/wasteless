export default {
  "/api/meta": {
    waste_categories: ["dairy", "grains", "meat", "vegetables"],
    staff_levels: ["beginner", "expert", "intermediate", "unknown"],
    date_min: "2022-01-01", date_max: "2024-09-26"
  },
  "/api/summary": { total_waste: 38900.5, avg_waste: 44.9, records: 867, avg_waste_per_meal: 0.12 },
  "/api/waste-by-category": [
    { category: "meat", total_waste: 9800.2, avg_waste: 51.3, records: 190 },
    { category: "dairy", total_waste: 7000.1, avg_waste: 40.2, records: 180 }
  ],
  "/api/waste-by-weekday": [{ day: 0, total_waste: 5200.1, avg_waste: 43.0 }],
  "/api/trend": [
    { period: "2022-01-31", total_waste: 1200.4 },
    { period: "2022-02-28", total_waste: 1100.0 }
  ],
  "/api/scatter": [{ x: 196, y: 28.9 }],
  "/api/records": {
    total: 867, page: 1,
    rows: [{
      date: "2022-12-19", meals_served: 196, kitchen_staff: 13, temperature_c: 27.89,
      humidity_percent: 45.36, day_of_week: 0, special_event: 0, past_waste_kg: 7.74,
      staff_experience: "intermediate", waste_category: "dairy", food_waste_kg: 28.95
    }]
  },
  "/api/model-info": {
    metrics: { mae: 0.0, rmse: 0.0, r2: 0.0 },
    baseline: { mae: 0.0, rmse: 0.0, r2: 0.0 },
    split: "chronological 80/20",
    inputs: [
      { name: "meals_served", type: "number", min: 100, max: 5000 },
      { name: "kitchen_staff", type: "number", min: 5, max: 19 },
      { name: "temperature_c", type: "number", min: 0, max: 45 },
      { name: "humidity_percent", type: "number", min: 30, max: 90 },
      { name: "day_of_week", type: "number", min: 0, max: 6 },
      { name: "special_event", type: "number", min: 0, max: 1 },
      { name: "past_waste_kg", type: "number", min: 5, max: 50 },
      { name: "staff_experience", type: "select", options: ["beginner", "intermediate", "expert", "unknown"] },
      { name: "waste_category", type: "select", options: ["meat", "dairy", "vegetables", "grains"] }
    ]
  },
  "/api/predict": {
    prediction: 41.2, unit: "kg",
    note: "Model estimate based on historical data, not a guarantee."
  },
  "/api/chat": {
    answer: "...",
    sources: [{ title: "...", snippet: "...", url: "..." }],
    used: ["docs"],
    sufficient_evidence: true
  }
};