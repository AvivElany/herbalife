// חישובי המחשבון התזונתי. כדי לשנות נוסחה, משנים כאן

export type Gender = 'male' | 'female'

const CALORIES_PER_KG = 25
const PROTEIN_PER_KG: Record<Gender, number> = { male: 2, female: 1.8 }
const FAT_PER_KG = 0.8
// BMR לפי Mifflin-St Jeor
const BMR_BY_GENDER: Record<Gender, number> = { male: 5, female: -161 }

export function calculateNutrition({ gender, age, height, weight }: { gender: Gender; age: number; height: number; weight: number }) {
  const bmi = weight / (height / 100) ** 2
  const bmr = 10 * weight + 6.25 * height - 5 * age + BMR_BY_GENDER[gender]
  const calories = weight * CALORIES_PER_KG
  const protein = weight * PROTEIN_PER_KG[gender]
  const fat = weight * FAT_PER_KG
  // בחלבון ובפחמימה 4 קלוריות לגרם, בשומן 9
  const carbs = (calories - protein * 4 - fat * 9) / 4

  return { bmi, bmr, calories, protein, fat, carbs }
}
