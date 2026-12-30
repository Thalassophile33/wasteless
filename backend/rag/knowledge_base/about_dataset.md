# About this dataset
WasteLess uses the Kaggle "Messy Food Waste Prediction Dataset" (CC0 public domain).
The raw file has 911 rows. After removing 44 near-duplicates, 867 rows remain, one per date,
from 2022-01-01 to 2024-09-26. The target is food_waste_kg.
21 impossible temperature_c readings were replaced with the median, and missing
staff_experience values were filled with "unknown".
Prepared and leftover quantities are not available, so no waste percentage, cost or profit is reported.