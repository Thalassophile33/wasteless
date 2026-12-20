# Data notes - WasteLess

Source: Kaggle "Messy Food Waste Prediction Dataset" (CC0 public domain).
Only train.csv is used (911 rows, 12 columns). test.csv has no target and submission.csv is a competition template.

## Key facts
| Question | Answer |
|---|---|
| Target | food_waste_kg (kg) |
| Date column | date, 2022-01-01 to 2024-09-26, unsorted in the file |
| Category columns | waste_category (4 after cleaning), staff_experience (3 + unknown) |
| Prepared / leftover quantities | Not available, so no waste percentage. We report waste per meal (kg) instead. |
| Demand / environment columns | meals_served, kitchen_staff, temperature_C, humidity_percent, special_event, day_of_week |
| Leakage | Only the target. past_waste_kg is the previous cycle's waste and is known in advance, so it is allowed. ID is only a row label and is not used. |
| Not claimed | Waste percentage, profit, costs |

## Issues found (counts measured on the raw 911 rows)
- Near-duplicates: 44 pairs of rows are identical in every column except ID and temperature_C
  (e.g. IDs 499 and 519, temperature 17.08 vs 17.39). Rule: keep the first, drop the extra copy
  (44 rows removed -> 867 rows, exactly one row per date). Otherwise copies could land in both
  train and test and inflate the scores.
- staff_experience: 164 missing (18%); inconsistent casing (Intermediate / intermediate / EXPERT).
  Rule: lowercase, fill missing with "unknown".
- waste_category: inconsistent casing (MEAT / MeAt). Rule: lowercase -> meat, dairy, vegetables, grains.
- temperature_C: 22 implausible values (13 below 0 C, 9 above 45 C, range -10.4 to 60).
  Rule: set to missing, then fill with the median; log the count.
- Extreme volumes: 24 rows with meals_served > 1000 (max 4730) and 23 rows with food_waste_kg > 100.
  They move together (correlation meals vs waste = 0.85), so they are kept as high-volume days.
  All values above 1000 are multiples of 10, which may mean artificial scaling; cause unknown.
  Model metrics will be reported with and without these rows.
- meals_served and kitchen_staff are already numeric in this file (no text cleaning needed).
- humidity_percent is within 30-90; day_of_week matches date in every row; special_event is 0/1
  (78 events in 911 rows); no unparseable dates; no negative targets.

## Decisions for modelling
- Sort by date, then chronological split: first 80% train, last 20% test (about 693 / 174 rows).
- Inputs: meals_served, kitchen_staff, temperature_C, humidity_percent, day_of_week, special_event,
  past_waste_kg, staff_experience, waste_category (optionally month).
- Dashboard trends use monthly totals (data is one record per day, sparse).