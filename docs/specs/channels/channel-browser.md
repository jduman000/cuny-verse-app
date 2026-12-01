---
type: feature
---
# Students choose a college and filter its sample class channels

## Why
Students need a way to find a class discussion space. A college selector and searchable sample channels establish the first part of that journey and introduce components and state before persistent channels are added.

## Where it lives
- `apps/web/app/page.tsx`: responsive homepage, introduction, prototype label, sample-channel composition, and development-details footer.
- `apps/web/app/layout.tsx`: page metadata and full-width responsive shell.
- `apps/web/app/components/channel-browser.tsx`: client component containing college/search state, results, and links to sample channel pages.
- `apps/web/app/components/sample-channels.ts`: shared sample data and channel-ID lookup.
- `apps/web/app/channels/[channelId]/page.tsx`: sample channel details.
- `apps/web/app/channels/[channelId]/not-found.tsx`: unknown-channel recovery page.
- `apps/web/tests/sample-channels.test.ts`: channel-ID generation and lookup tests.
- `docs/specs/channels/channel-browser.md`: this behavior contract.

## Behavior
- The homepage displays “CUNYVerse” with the subtitle “Connect with students across CUNY.” Its introduction explains the community idea, and a visible prototype label distinguishes the current sample browser from planned discussion features.
- The introduction and sample cards adapt to narrow and wide screens. Sample cards link to informational channel pages; they introduce no membership or posting actions.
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
- Each sample card is a keyboard-accessible link to `/channels/<channelId>`. Its ID combines the college ID and lower-case, hyphen-separated course code, such as `queens-college-cs-211`.
- The channel page displays the college name, course code, course name, “Sample channel”, and “Discussions are coming soon.” It identifies the page as illustrative rather than a live discussion.
- “Back to channels” returns to `/`; the selector and search reset to their defaults. The page also has a CUNYVerse home link.
- Unknown IDs render the channel not-found page with “Channel not found” and a working “Back to channels” link. These public sample lookups do not query user-owned resources.
- Browser and detail pages use a shared sample dataset so their course information agrees. Channel pages introduce no API request, database write, membership action, post list, or reply form.
- A footer disclosure labeled “Development details” contains the signed-in student's email and the health-check link.
- The homepage and channel pages require a signed-in student with a name; signed-out visitors are redirected to `/login` (see [auth/email-sign-in.md](../auth/email-sign-in.md)). This feature adds no access rule of its own.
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
| Open CS 211 | `/channels/queens-college-cs-211` shows Queens College and Object-Oriented Programming in C++. |
| Open CS 111 or CS 313 | The corresponding sample channel page shows the correct course. |
| Back to channels | Returns to `/` with initial college/search state. |
| Open `/channels/unknown` | Not-found page with a return link; no sample course is guessed. |

## Verify
- From the repository root, run `pnpm test`, `pnpm typecheck`, and `pnpm build`; each succeeds before the change is considered complete.
- Run `pnpm dev`, open `http://localhost:3000`, and perform every example above.
- Confirm the main heading, subtitle, and sample-channel section heading match the Behavior section.
- Use only the keyboard to operate the college dropdown, search input, and return button. Confirm associated labels and visible focus. Search is disabled only for colleges without samples.
- In browser developer tools, confirm college changes and typing produce no new API requests from the channel browser. The existing My posts request is independent.
- Sign in first (see [auth/email-sign-in.md](../auth/email-sign-in.md)). Open “Development details” with the keyboard and confirm the signed-in email appears and the health-check link works with a healthy database.
- At 390 px and 1280 px viewport widths, verify no horizontal scrolling or clipped text, a single-column phone layout, and a three-column desktop card layout. Confirm the browser-tab title matches the Behavior section.
- Open each of the three sample cards with the mouse and keyboard; verify its URL, college, course code/name, sample label, and discussion placeholder. Open a detail URL directly and refresh it as well.
- Verify Back to channels returns to the homepage and resets search/college state. Check the new pages at 390 px and 1280 px widths.
- Open `/channels/unknown` and verify the not-found message and return link. Verify an unknown route returns HTTP 404 when requested without a client-navigation stream.
- `pnpm --dir apps/web test` includes the existing filtering tests and the sample-channel ID/lookup tests.
- These checks are required before completion; this specification does not assert that a particular verification run has passed.

## Constraints & decisions
- The homepage remains a server component so its session lookup stays on the server. The interactive channel browser is a client component; the separate My posts component is documented in its own feature specification.
- Public sample data is shared within the web app and is independent of database Space IDs. There is no database or domain query in this increment.
- The prototype offers four college choices; its sample data exists only for Queens College. Selection does not verify enrollment or persist a user preference.
- Search uses substring matching without fuzzy matching or pagination because the list contains only three examples.
- The component uses existing project tools and styling conventions; it adds no dependencies.
- Sample channel pages teach routing; they do not implement a shared discussion feed or replace the author-scoped My posts API.

## Out of scope
- Persistent channels, membership, joining, replies, and resource sharing are not implemented by this feature.
- Sign-in and CUNY email verification are described in [auth/email-sign-in.md](../auth/email-sign-in.md). Enrollment verification is not specified yet.
- Complete CUNY directory coverage, live course catalogs, saved college preferences, student-created channels, and study-session scheduling are deferred.
- Post APIs and the My posts section are described in [community/posts.md](../community/posts.md); this selector does not change that feature.
