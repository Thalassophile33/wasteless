## Questions for this analysis
1. What does a typical day of food waste look like, and are there extreme days?
2. Which food categories waste the most, in total and on average?
3. Does waste change by weekday or over the months?
4. Do days with more meals served produce more waste?
5. Do special events or staff experience change the amount of waste?
6. What else is associated with waste (temperature, humidity, staff, previous waste)?



```python
import pandas as pd, numpy as np
import matplotlib.pyplot as plt, seaborn as sns
sns.set_theme(style="whitegrid")

df = pd.read_csv("../backend/data/processed/clean.csv", parse_dates=["date"])
T = "food_waste_kg"
df["month"] = df["date"].dt.to_period("M").astype(str)
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
df["weekday"] = df["day_of_week"].map(dict(enumerate(days)))

def save(fig, name):
    fig.savefig(f"../docs/figures/{name}.png", dpi=150, bbox_inches="tight")
```

# Chart 1
## Guess 1: temperature vs waste




```python

fig, ax = plt.subplots(figsize=(8, 4.5))
sns.scatterplot(data=df, x="temperature_c", y=T, alpha=0.4, ax=ax, color="#1E7A4C")
ax.set_title("Temperature vs daily food waste")
ax.set_xlabel("Temperature (°C)"); ax.set_ylabel("Food waste (kg)")
save(fig, "temperature_vs_waste"); plt.show()

```


    
![png](02_eda_files/02_eda_3_0.png)
    


What I see: Temperature and waste show no visible relationship (correlation -0.01). Days above 100 kg occur at all temperatures. The vertical stripe near 22 °C is the repaired readings.

My guess: hotter days would waste more because people eat less.

 Result: not supported by this data.

Possible reason (hypothesis): this cafeteria may be indoors and cooled, so outside temperature may not change eating.

Extra observation: 21 days with waste above 100 kg appear at all temperatures. All of them are days with more than 1000 meals served, so volume, not temperature, is associated with these extreme days.



# Chart 2
## Guess 2: average waste per category (fair comparison)



```python

avg = df.groupby("waste_category")[T].mean().sort_values()
fig, ax = plt.subplots(figsize=(7, 4))
avg.plot.barh(ax=ax, color="#1E7A4C")
ax.bar_label(ax.containers[0], fmt="%.1f", padding=3)
ax.set_xlim(0, 52)
ax.set_title("Average daily food waste by category")
ax.set_xlabel("Average waste (kg)"); ax.set_ylabel("")
save(fig, "avg_waste_by_category"); plt.show()
```


    
![png](02_eda_files/02_eda_6_0.png)
    


What I see: Average daily waste is highest for meat (46.1 kg), followed closely by vegetables (45.5 kg), then dairy (43.9 kg) and grains (42.0 kg). All four averages are within about 4 kg of each other, while waste on a single day varies much more, so the differences between categories are small.

My guess: vegetables and grains would be wasted the most. Result: only partly right. Vegetables are near the top, but grains are the lowest.

Possible reason (hypothesis): meat portions may be heavier or harder to reuse than other foods.

What to do: because the gap is small, food type alone is not a strong guide for reducing waste. Other factors, such as the number of meals served, are worth looking at.



# Chart 3: distribution of waste




```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.histplot(df[T], kde=True, ax=ax, color="#1E7A4C")
ax.set_title("Distribution of daily food waste")
ax.set_xlabel("Food waste (kg)"); ax.set_ylabel("Number of days")
save(fig, "01_waste_distribution"); plt.show()

```


    
![png](02_eda_files/02_eda_9_0.png)
    


What I see: Almost all normal days fall between about 11 and 75 kg, with a peak around 40 to 45 kg. The mean is 44.7 kg and the median is 41.3 kg. 97.6% of days are under 100 kg. A few days stretch the right side up to 274 kg, so the shape has a long tail to the right (skewed).
Possible reason (hypothesis): the rare extreme days come from unusually busy days.
What to do: keep these days, but remember they pull the average up and can affect the model, so I will compare model results with and without them.

# Chart 4: outliers



```python
fig, ax = plt.subplots(figsize=(8, 2.5))
sns.boxplot(x=df[T], ax=ax, color="#9BD3B5")
ax.set_title("Food waste: spread and outliers"); ax.set_xlabel("Food waste (kg)")
save(fig, "02_waste_boxplot"); plt.show()

```


    
![png](02_eda_files/02_eda_12_0.png)
    


What I see: The middle half of days is between about 33 and 50 kg (median 41 kg). 22 days are outliers above 75 kg, and 18 of them are above 150 kg, which is about four times a normal day.
Possible reason (hypothesis): I first guessed special events or gatherings, but only 2 of the 21 days above 100 kg were marked as special events. All 21 had over 1000 meals served, so very busy days fit the data better.
What to do: treat these as real high-volume days and watch them separately.


## Chart 5 : spread by food type




```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.boxplot(data=df, x="waste_category", y=T, ax=ax, color="#9BD3B5")
ax.set_title("Food waste per day by category")
ax.set_xlabel("Category"); ax.set_ylabel("Food waste (kg)")
save(fig, "04_spread_by_category"); plt.show()

```


    
![png](02_eda_files/02_eda_15_0.png)
    


What I see: The four boxes look almost the same: medians are about 40 to 43 kg and the middle half of days is in the same range. Meat shows the most outlier dots (10), but it also has about twice as many records (361 vs about 170). As a share of its days, meat's extreme-day rate (2.8%) is about the same as dairy's (2.9%).
Possible reason (hypothesis): food type changes normal-day waste very little, and extreme days seem linked to volume, not category.
What to do: don't target one food type. Watch busy days instead.


# Chart 6: average waste by weekday




```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.barplot(data=df, x="weekday", y=T, order=days, errorbar=None, color="#1E7A4C", ax=ax)
ax.set_title("Average food waste by weekday")
ax.set_xlabel("Weekday"); ax.set_ylabel("Average waste (kg)")
save(fig, "avg_waste_by_weekday"); plt.show()

```


    
![png](02_eda_files/02_eda_18_0.png)
    


### What I see: Average waste is similar on every weekday, between 42.5 kg (Tuesday) and 46.6 kg (Wednesday). That is a gap of about 4 kg, and weekends are no different from weekdays.
### Possible reason (hypothesis): the cafeteria runs the same way every day, so the day of the week has little effect on waste.
###  What to do: no weekday-specific rules are needed; look at other factors instead.


# Chart 7: monthly average




```python
monthly = df.set_index("date")[T].resample("MS").mean()
fig, ax = plt.subplots(figsize=(9, 4))
monthly.plot(ax=ax, marker="o", color="#1E7A4C")
ax.set_title("Average daily food waste per month")
ax.set_xlabel("Month"); ax.set_ylabel("Average waste (kg)")
save(fig, "monthly_trend"); plt.show()
```


    
![png](02_eda_files/02_eda_21_0.png)
    


### What I see: The monthly average ranges from 38.2 to 61.9 kg. The highest month, August 2022, reached 61.9 kg, but its median was only 45.3 kg. Two days above 100 kg lifted the average. Monthly medians stay between 35.4 and 45.7 kg, and there is no repeating yearly pattern.
### Possible reason (hypothesis): the spikes come from a few extreme days, not from a season.
### What to do: don't read these spikes as seasonality. The number of recorded days also varies from 20 to 29 per month, so on the dashboard prefer monthly averages over monthly totals, or say how many days each month has.


# Chart 8: meals served vs waste



```python
fig, ax = plt.subplots(figsize=(8, 4.5))
sns.scatterplot(data=df, x="meals_served", y=T, alpha=0.4, ax=ax, color="#1E7A4C")
ax.set_title("Meals served vs daily food waste")
ax.set_xlabel("Meals served"); ax.set_ylabel("Food waste (kg)")
save(fig, "meals_vs_waste"); plt.show()

```


    
![png](02_eda_files/02_eda_24_0.png)
    


### What I see: Waste rises with meals served (correlation 0.85). Most days sit in a tight group of 100 to 499 meals and 10 to 80 kg. A second group of 21 days has over 1,000 meals (1,070 to 4,730) and 127 to 274 kg of waste. No day has between 500 and 1,070 meals. Inside the normal group the link is still there (correlation 0.53). Above 1,000 meals waste doesn't keep climbing: 1,750 meals gave 249 kg while 4,730 meals gave 237 kg.
### Possible reason (hypothesis): large gatherings or bulk orders create a different kind of day, with much more food prepared.
### What to do: a straight line may fit these two groups poorly, so check the model with and without the high-volume days.


# Chart 9: correlation heatmap



```python
num = ["meals_served", "kitchen_staff", "temperature_c", "humidity_percent",
       "special_event", "past_waste_kg", T]
fig, ax = plt.subplots(figsize=(8, 6))
sns.heatmap(df[num].corr(), annot=True, fmt=".2f", cmap="coolwarm", center=0, ax=ax)
ax.set_title("Correlation matrix")
save(fig, "correlation_heatmap"); plt.show()

```


    
![png](02_eda_files/02_eda_27_0.png)
    


### What I see: Meals served has the strongest link with waste (0.85). Past waste is next (0.27), then special events (0.12). Kitchen staff (0.02), temperature (-0.01) and humidity (-0.02) show almost no link. The input columns also barely relate to each other, which is good for the model.
### Possible reason (hypothesis): waste depends mainly on how many people are served.
### What to do: use meals served, past waste and special events as the main model inputs.
#### On normal days (up to 499 meals) past waste has a correlation of 0.70 with waste; the overall 0.27 is lowered by the 21 extreme days.


# Chart 10: special events and staff experience



```python
fig, axes = plt.subplots(1, 2, figsize=(11, 4))
sns.boxplot(data=df, x="special_event", y=T, ax=axes[0], color="#9BD3B5")
axes[0].set_title("Waste: normal days vs special events")
axes[0].set_xlabel("Special event (0 = no, 1 = yes)"); axes[0].set_ylabel("Food waste (kg)")
sns.boxplot(data=df, x="staff_experience", y=T,
            order=["beginner", "intermediate", "expert", "unknown"],
            ax=axes[1], color="#9BD3B5")
axes[1].set_title("Waste by staff experience")
axes[1].set_xlabel("Staff experience"); axes[1].set_ylabel("Food waste (kg)")
save(fig, "special_event_staff"); plt.show()
```


    
![png](02_eda_files/02_eda_30_0.png)
    


### What I see: On special-event days the median waste is 51.3 kg, about 10 kg higher than on normal days (40.6 kg), and the middle half of event days is higher too (43.1 to 56.8 vs 32.2 to 48.5 kg). Event days served about the same number of meals (375 vs 370 on average), so more meals doesn't explain it. Staff experience matters little: medians are 42.9 (beginner), 41.2 (intermediate), 41.2 (expert) and 39.8 (unknown), and the boxes overlap almost fully.
### Possible reason (hypothesis): special events may involve extra food being prepared. Beginners may portion less accurately, but the gap is too small to be sure.
### What to do: keep special_event as a model input. Only 76 days (9%) are events, so treat this as a hint, not a rule.



