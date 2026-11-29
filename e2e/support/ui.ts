import type { Page } from '@playwright/test'

/** Coordinator / PEC proposal card (collapsible `div.rounded-lg.border`) located by its title. */
export function proposalCard(page: Page, title: string) {
  return page.locator('div.rounded-lg.border').filter({ has: page.getByText(title, { exact: true }) })
}

/** Expand a collapsible proposal card by clicking its title row. */
export async function expandCard(page: Page, title: string) {
  const card = proposalCard(page, title)
  await card.getByText(title, { exact: true }).click()
  return card
}

/** Coordinator dashboard tabs; labels carry live counts, e.g. "Needs Review (3)". */
export async function coordinatorTab(
  page: Page,
  tab: 'Unclaimed' | 'Needs Review' | 'In PEC Review' | 'Agreement Phase' | 'Completed',
) {
  await page.getByRole('tab', { name: new RegExp(`^${tab}`) }).click()
}
