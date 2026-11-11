---
type: feature
---
# Students choose a college and filter its sample class channels

## Why
Students need a way to find a class discussion space. A college selector and searchable sample channels establish the first part of that journey and introduce components and state before persistent channels are added.

## Where it lives
- `apps/web/app/page.tsx`: responsive homepage, introduction, prototype label, sample-channel composition, and development-details footer.
- `apps/web/app/layout.tsx`: page metadata and full-width responsive shell.
- `apps/web/app/components/channel-browser.tsx`: client component containing college choices, sample channel data, college/search state, and results.
- `docs/specs/channels/channel-browser.md`: this behavior contract.

## Behavior
- The homepage displays “CUNYVerse” with the subtitle “Connect with students across CUNY.” Its introduction explains the community idea, and a visible prototype label distinguishes the current sample browser from planned discussion features.
- The introduction and sample cards adapt to narrow and wide screens. Sample cards remain informational; layout changes introduce no membership or posting actions.
- The browser-tab title is “CUNYVerse | Your CUNY community”.
- A native dropdown has a visible, associated “Choose your college” label and these initial prototype choices, in order: Queens College, Brooklyn College, Hunter College, City College. This selection is not presented as the complete CUNY directory.
- Queens College is selected initially. The section heading displays the selected college name followed by “— sample channels”.
- Changing colleges clears the search text. The choices and search are component state; refreshing resets to Queens College with an empty search.
- Only Queens College has sample courses. Each sample channel carries a college ID, and search applies only to the selected college's samples.
- For colleges without sample courses, the browser displays “No sample channels available for this college yet.”, disables search, and offers “Show Queens College samples”. Activating that button selects Queens College, clears search, re-enables search, and displays all three samples. The message describes sample-data availability, not actual course or channel availability.
- For Queens College, the browser lists these illustrative courses in this order: CS 111 — Introduction to Programming; CS 211 — Object-Oriented Programming in C++; CS 313 — Data Structures. These are examples, not a live course catalog.
- A text input has a visible, associated “Search classes” label.
- Typing filters the list immediately by a substring of either course code or course name, ignoring letter case and leading or trailing search whitespace.
- For Queens College, an empty or whitespace-only search displays all three sample channels.
- When a search within a college with samples has no matches, the browser displays “No classes found. Try another search.” The search input remains available.
- Clearing the input restores all samples for the selected college in their original order.
- The selector does not filter the separate My posts section. That section uses the current author scope described in [community/posts.md](../community/posts.md).
- Sample cards are informational; they do not offer join or discussion actions.
- A footer disclosure labeled “Development details” contains the existing development identity, an explanation that it is not student verification, and the health-check link. The starter's identity stub remains in use; this feature adds no signed-out access rule.
- College selection and filtering make no API request, database query, or write. Resource IDs, ownership rejection, and atomic writes do not apply to this local sample list. The native selector offers only the listed prototype colleges; unmatched search text produces an empty result.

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
| Select Brooklyn College, Hunter College, or City College | Selected heading updates; no sample cards; search disabled; sample-availability message and return button appear. |
| Search `cs 211`, then change colleges | Search clears; Queens College cards do not appear under another college. |
| Return with “Show Queens College samples” | Queens College is selected, search is empty and enabled, and all three cards appear. |
| Switch back with the dropdown | Same reset behavior as the return button. |
| Refresh after selecting another college | Queens College is selected, search is empty and enabled, and all samples reappear. |

## Verify
- From the repository root, run `pnpm test`, `pnpm typecheck`, and `pnpm build`; each succeeds before the change is considered complete.
- Run `pnpm dev`, open `http://localhost:3000`, and perform every example above.
- Confirm the main heading, subtitle, and sample-channel section heading match the Behavior section.
- Use only the keyboard to operate the college dropdown, search input, and return button. Confirm associated labels and visible focus. Search is disabled only for colleges without samples.
- In browser developer tools, confirm college changes and typing produce no new API requests from the channel browser. The existing My posts request is independent.
- Open “Development details” with the keyboard and confirm the development identity appears and the health-check link works with a healthy database.
- At 390 px and 1280 px viewport widths, verify no horizontal scrolling or clipped text, a single-column phone layout, and a three-column desktop card layout. Confirm the browser-tab title matches the Behavior section.
- These checks are required before completion; this specification does not assert that a particular verification run has passed.

## Constraints & decisions
- The homepage remains a server component so its existing development-identity lookup stays on the server. The interactive channel browser is a client component; the separate My posts component is documented in its own feature specification.
- Sample data and filtering stay in the web app; there is no database or domain query in this increment.
- The prototype offers four college choices; its sample data exists only for Queens College. Selection does not verify enrollment or persist a user preference.
- Search uses substring matching without fuzzy matching or pagination because the list contains only three examples.
- The component uses existing project tools and styling conventions; it adds no dependencies.
- This increment teaches components and state. It does not, by itself, satisfy an assignment requiring an API-connected component.

## Out of scope
- Persistent channels, membership, joining, replies, and resource sharing are not implemented by this feature.
- Real sign-in, college email verification, and enrollment verification: feature specifications are not supplied for this increment.
- Complete CUNY directory coverage, live course catalogs, saved college preferences, student-created channels, and study-session scheduling are deferred.
- Post APIs and the My posts section are described in [community/posts.md](../community/posts.md); this selector does not change that feature.
