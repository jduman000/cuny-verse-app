---
type: feature
---
# Students choose a college and filter its sample class channels

## Why
Students need a way to find a class discussion space. A college selector and searchable sample channels establish the discovery path to the limited database-backed spaces available in the prototype.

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
- The homepage uses a purple community shell with a CUNYVerse header, Explore channels and My posts navigation, the signed-in name and sign-out control, and a prototype footer. A compact welcome banner introduces the community and links to the channel browser. The channel browser heading is “Explore channels”; the college selector identifies the current campus.
- The welcome banner and sample cards adapt to narrow and wide screens. Sample cards link to channel pages. Queens College samples have database-backed discussions; other college choices remain illustrative samples without discussion spaces.
- The browser-tab title is “CUNYVerse | Your CUNY community”.
- A native dropdown has a visible, associated “Choose your college” label and these initial prototype choices, in order: Queens College, Brooklyn College, Hunter College, City College. This selection is not presented as the complete CUNY directory.
- Queens College is selected initially. Each course card identifies the selected college.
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
- The channel page displays the college name, course code, course name, and “Sample channel”. Queens College channel pages provide the membership-gated discussion flow described in [community/discussions.md](../community/discussions.md); other colleges remain illustrative.
- “Back to channels” returns to `/`; the selector and search reset to their defaults. The page also has a CUNYVerse home link.
- Unknown IDs render the channel not-found page with “Channel not found” and a working “Back to channels” link. These public sample lookups do not query user-owned resources.
- Browser and detail pages use a shared sample dataset so their course information agrees. College selection and search are local state; opening a channel starts the discussion API flow.
- A footer disclosure labeled “Development details” contains the signed-in student's email and the health-check link.
- The homepage and channel pages require a signed-in student with a name; signed-out visitors are redirected to `/login` (see [auth/email-sign-in.md](../auth/email-sign-in.md)). This feature adds no access rule of its own.
- College selection and filtering make no API request, database query, or write. Channel discussion and membership operations are specified in [community/discussions.md](../community/discussions.md). The native selector offers only the listed prototype colleges; unmatched search text produces an empty result.

## Examples
| State / input | Behavior |
|---|---|
| Initial visit or empty input | All three sample channels appear. |
| Initial visit: page identity | The welcome banner introduces the community; Queens College appears in the selector and course cards. |
| `cs 211` | Only the CS 211 sample appears. |
| `PROGRAMMING` | CS 111 and CS 211 appear. |
| `  cs 313  ` | Only the CS 313 sample appears. |
| `biology` (unmatched input) | No cards appear; the no-results message appears. |
| Spaces only (boundary case) | All three sample channels appear. |
| Clear search after no results | All three sample channels reappear. |
| Select Brooklyn College, Hunter College, or City College | Selected college updates; no sample cards; search disabled; sample-availability message and return button appear. |
| Search `cs 211`, then change colleges | Search clears; Queens College cards do not appear under another college. |
| Return with “Show Queens College samples” | Queens College is selected, search is empty and enabled, and all three cards appear. |
| Switch back with the dropdown | Same reset behavior as the return button. |
| Refresh after selecting another college | Queens College is selected, search is empty and enabled, and all samples reappear. |
| Open CS 211 | `/channels/queens-college-cs-211` shows Queens College, Object-Oriented Programming in C++, and its discussion or join prompt. |
| Open CS 111 or CS 313 | The corresponding channel page shows the correct course and its discussion or join prompt. |
| Back to channels | Returns to `/` with initial college/search state. |
| Open `/channels/unknown` | Not-found page with a return link; no sample course is guessed. |

## Verify
- From the repository root, run `pnpm test`, `pnpm typecheck`, and `pnpm build`; each succeeds before the change is considered complete.
- Run `pnpm dev`, open `http://localhost:3000`, and perform every example above.
- Confirm the welcome banner, Explore channels heading, campus selector, and account navigation match the Behavior section.
- Use only the keyboard to operate the college dropdown, search input, and return button. Confirm associated labels and visible focus. Search is disabled only for colleges without samples.
- In browser developer tools, confirm college changes and typing produce no new API requests from the channel browser. Opening a channel may request its discussion; the existing My posts request is independent.
- Sign in first (see [auth/email-sign-in.md](../auth/email-sign-in.md)). Open “Development details” with the keyboard and confirm the signed-in email appears and the health-check link works with a healthy database.
- At 390 px and 1280 px viewport widths, verify no horizontal scrolling or clipped text, a single-column phone layout, and a three-column desktop card layout. Confirm the browser-tab title matches the Behavior section.
- Open each of the three sample cards with the mouse and keyboard; verify its URL, college, course code/name, sample label, and discussion or join prompt. Open a detail URL directly and refresh it as well.
- Verify Back to channels returns to the homepage and resets search/college state. Check the new pages at 390 px and 1280 px widths.
- Open `/channels/unknown` and verify the not-found message and return link. Verify an unknown route returns HTTP 404 when requested without a client-navigation stream.
- `pnpm --dir apps/web test` includes the existing filtering tests and the sample-channel ID/lookup tests.
- These checks are required before completion; this specification does not assert that a particular verification run has passed.

## Constraints & decisions
- The homepage remains a server component so its session lookup stays on the server. The interactive channel browser is a client component; the separate My posts component is documented in its own feature specification.
- Public sample course details are shared within the web app. The three Queens College sample IDs also identify their seeded database Spaces; other college selections have no associated Space.
- The prototype offers four college choices; its sample channels and database-backed discussions exist only for Queens College. Selection does not verify enrollment or persist a user preference.
- Search uses substring matching without fuzzy matching or pagination because the list contains only three examples.
- The component uses existing project tools and styling conventions; it adds no dependencies.
- Queens College channel pages use the membership-scoped discussion flow; it does not replace the author-scoped My posts API.

## Out of scope
- Expanding beyond seeded Queens College channels, student-created channels, and enrollment verification are not implemented by this feature.
- Sign-in and CUNY email verification are described in [auth/email-sign-in.md](../auth/email-sign-in.md). Enrollment verification is not specified yet.
- Complete CUNY directory coverage, live course catalogs, saved college preferences, student-created channels, and study-session scheduling are deferred.
- Post APIs and the My posts section are described in [community/posts.md](../community/posts.md); this selector does not change that feature.

## Presentation
The shared shell, typography, purple tokens, welcome illustration, channel cards, and community guidance are styled in `apps/web/app/globals.css` and `apps/web/app/components/community-shell.tsx`. The shell includes a skip-to-content link. Homepage anchor links scroll to channel discovery and My posts. Channel pages reuse the header, account controls and footer. Body text uses at least 16px; supporting labels use 14px, with smaller secondary metadata. Desktop uses a community-guidance sidebar that stacks on smaller screens. No counts, membership badges, activity statistics or availability claims are fabricated. The catalog is still limited to the same three samples.
