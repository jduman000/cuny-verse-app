---
type: feature
---
# Students filter sample Queens College class channels

## Why
Students need a way to find a class discussion space. A small browser of sample channels establishes the first part of that journey and introduces components and state before persistent channels are added.

## Where it lives
- `apps/web/app/page.tsx`: responsive homepage, introduction, prototype label, sample-channel composition, and development-details footer.
- `apps/web/app/layout.tsx`: page metadata and full-width responsive shell.
- `apps/web/app/components/channel-browser.tsx`: client component containing sample channel data, search state, and results.
- `docs/specs/channels/channel-browser.md`: this behavior contract.

## Behavior
- The homepage displays “CUNYVerse” with the subtitle “Connect with students across CUNY.” Its introduction explains the community idea, and a visible prototype label distinguishes the current sample browser from planned discussion features.
- The introduction and sample cards adapt to narrow and wide screens. Sample cards remain informational; layout changes introduce no membership or posting actions.
- The browser-tab title is “CUNYVerse | Your CUNY community”.
- The channel browser's section heading is “Queens College — sample channels”, identifying the current sample campus without restricting the app's overall identity.
- The browser lists these illustrative courses in this order: CS 111 — Introduction to Programming; CS 211 — Object-Oriented Programming in C++; CS 313 — Data Structures. These are examples, not a live course catalog.
- A text input has a visible, associated “Search classes” label.
- Typing filters the list immediately by a substring of either course code or course name, ignoring letter case and leading or trailing search whitespace.
- An empty or whitespace-only search displays all three sample channels.
- When nothing matches, the browser displays “No classes found. Try another search.” The search input remains available.
- Clearing the input restores all channels in their original order.
- Refreshing the page clears the search because it exists only in component state.
- Sample cards are informational; they do not offer join or discussion actions.
- A footer disclosure labeled “Development details” contains the existing development identity, an explanation that it is not student verification, and the health-check link. The starter's identity stub remains in use; this feature adds no signed-out access rule.
- Filtering makes no API request, database query, or write. Resource IDs, ownership rejection, and atomic writes do not apply to this local sample list. No input is rejected; unmatched text produces an empty result.

## Examples
| State / input | Behavior |
|---|---|
| Initial visit or empty input | All three sample channels appear. |
| Initial visit: page identity | The main heading is “CUNYVerse”; Queens College appears in the sample-channel section heading. |
| `cs 211` | Only the CS 211 sample appears. |
| `PROGRAMMING` | CS 111 and CS 211 appear. |
| `  cs 313  ` | Only the CS 313 sample appears. |
| `biology` (unmatched input) | No cards appear; the no-results message appears. |
| Spaces only (boundary case) | All three sample channels appear. |
| Clear search after no results | All three sample channels reappear. |
| Refresh after filtering | Search is empty and all samples reappear. |

## Verify
- From the repository root, run `pnpm test`, `pnpm typecheck`, and `pnpm build`; each succeeds before the change is considered complete.
- Run `pnpm dev`, open `http://localhost:3000`, and perform every example above.
- Confirm the main heading, subtitle, and sample-channel section heading match the Behavior section.
- Use only the keyboard to reach the search input with Tab, type a query, select its text, and clear it. Confirm the visible label identifies the input and the focus indicator is visible.
- In browser developer tools, confirm typing produces no channel-search API requests.
- Open “Development details” with the keyboard and confirm the development identity appears and the health-check link works with a healthy database.
- At 390 px and 1280 px viewport widths, verify no horizontal scrolling or clipped text, a single-column phone layout, and a three-column desktop card layout. Confirm the browser-tab title matches the Behavior section.
- These checks are required before completion; this specification does not assert that a particular verification run has passed.

## Constraints & decisions
- The homepage remains a server component so its existing development-identity lookup stays on the server. Only the interactive channel browser is a client component.
- Sample data and filtering stay in the web app; there is no database or domain query in this increment.
- The sample list supports Queens College only and does not claim current course availability or verified enrollment.
- Search uses substring matching without fuzzy matching or pagination because the list contains only three examples.
- The component uses existing project tools and styling conventions; it adds no dependencies.
- This increment teaches components and state. It does not, by itself, satisfy an assignment requiring an API-connected component.

## Out of scope
- Persistent channels, membership, joining, posting, replies, and resource sharing: specifications do not exist yet.
- Real sign-in, college email verification, and enrollment verification: feature specifications are not supplied for this increment.
- Other campuses, live course catalogs, student-created channels, and study-session scheduling: specifications do not exist yet.
