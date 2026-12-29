import { z } from 'zod'

/** שורות סל: מפתח מוצר (ואולי טעם) וכמות */
export const cartItems = z
  .record(z.string().regex(/^[a-f0-9]{24}(\|.{1,60})?$/), z.number().int().min(1).max(99))
  .refine((items) => Object.keys(items).length <= 100)
