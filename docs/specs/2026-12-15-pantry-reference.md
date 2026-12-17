# Ingredient categories and reference nutrition

**December 15, 2026 · Pantry only**

The [category index](../../src/lib/pantry-category.ts) assigns each of the 946 known ingredient IDs to exactly one of 18 browsing groups. It does not supply dietary or allergen metadata. Checked foods can be filtered by category. Searching clears that filter. Use **Show nutrition** to expand the calorie, protein, carbohydrate and fat information for individual rows.

The [local reference table](../../src/data/pantry-nutrition.json) maps 342 ingredient IDs to 261 USDA food records. The remaining 604 show an unavailable state. This covers 18,976 of 19,728 ingredient occurrences in the bundled recipe data, heavily weighted toward repeated templates. That count cannot establish a complete nutritional breakdown for any recipe.

## Data boundary

Each row displays one example food form per 100 g of edible portion and links to its FoodData Central entry. Read the full description for details like raw versus cooked rice, milk fat percentage or canned versus dry beans. Brand and preparation differences matter. A pantry checkbox records presence only. No consumption, quantity, meal calories or intake targets are inferred. The separate [meal nutrition contract](2026-10-10-nutrition-and-intake.md) still applies.

## Rechecking the data

Use the public [USDA FoodData Central archives](https://fdc.nal.usda.gov/download-datasets/). The checked-in table carries the source food ID, food description and ingredient aliases. Reference values are numerical data from USDA, independent of the AI illustration on the landing page.

| Source | Selection | Archive SHA-256 |
| --- | --- | --- |
| [Foundation Foods, April 2026](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-04-30.zip) | 24 records in the [existing mapping](../../tools/catalog/usda-foundation-mapping.json), with explicit synonyms | `186e988ec542e913f51ef62b86a47758e8cdd0d1dc3889e7b055581f3c09c77a` |
| [SR Legacy, April 2018](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip) | 237 additional explicit food IDs | `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0` |

1. Look up Foundation rows by `fdcId` and read `foodNutrients`. For SR Legacy join `food.csv` to `food_nutrient.csv` on `fdc_id`.
2. Keep nutrient IDs 1003 (protein), 1004 (fat) and 1005 (carbohydrate by difference), all in grams. For energy in kcal, use the existing Foundation importer priority 2048, 1008, 2047. SR Legacy uses 1008. Preserve documented zeros. Omit records missing any measure.
3. Match only specific food forms by exact ingredient ID. Keep prepared variants separate. Do not fill a missing value with the closest name. Check food descriptions, nutrient values, and source links when changing a mapping. Keep the category index separate from regenerated recipe data.
4. Run `npm test -- src/lib/pantry-category.test.ts src/lib/pantry-nutrition.test.ts src/components/PantryFilters.test.ts`. Confirm the link opens separately from the ingredient checkbox and turning nutrition on or off leaves pantry contents unchanged.
