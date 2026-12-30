
# Data dictionary - clean.csv (867 rows, 12 columns)

| Column | Meaning | Type | Unit / values | How it was cleaned |
|---|---|---|---|---|
| id | Row label from the Kaggle file; not used as a model input | int | none | unchanged |
| date | Day of the record | date | YYYY-MM-DD | converted from text, sorted oldest to newest |
| meals_served | Number of meals served that day | int | meals | unchanged; 22 values above 1000 kept (they move with waste) |
| kitchen_staff | Kitchen staff on duty | int | people | unchanged |
| temperature_c | Air temperature | float | degrees C | 21 impossible readings (below 0 or above 45) replaced with the median of good rows (22.4) |
| humidity_percent | Relative humidity | float | percent (30 to 90) | unchanged |
| day_of_week | Day of the week | int | 0 = Monday ... 6 = Sunday | checked against the date, no mismatches |
| special_event | Whether a special event took place | int | 0 = no, 1 = yes | unchanged |
| past_waste_kg | Food waste generated in the previous cycle (cycle length is not specified by Kaggle); treated as known before prediction, so used as a model input | float | kg | unchanged |
| staff_experience | Experience level of the kitchen staff | text | beginner, intermediate, expert, unknown | lowercased and stripped; 156 missing filled with "unknown" |
| waste_category | Type of food waste | text | meat, dairy, grains, vegetables | lowercased and stripped (merged MeAt/MEAT and similar variants) |
| food_waste_kg | TARGET: food waste on that day (what the model predicts) | float | kg | unchanged; 21 values above 100 kept |
Rows: 911 raw, 44 near-duplicates removed, 867 kept (one row per date).