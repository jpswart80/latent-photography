import { revalidatePath } from 'next/cache'

// Rebuild every page after content changes. The site is small, so one sweep is simplest.
// Outside Next (the seed script) there is nothing to revalidate.
export const revalidateSite = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    /* not running inside Next */
  }
}
