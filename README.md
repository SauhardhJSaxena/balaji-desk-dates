# Content Calendar Hub

Build Phase 1 of a client dashboard for my creative agency, Creative Desk. The first client is Balaji Ship Cargo.

The dashboard will help the client view their content schedule and track which static posts and reels have been published or missed. I will maintain the content data through Lovable.

PHASE 1 SCOPE

Create a polished, responsive dashboard centred around an interactive monthly content calendar. The UI design is not finalised, so propose a refined visual design based on the requirements below.

1. VISUAL DIRECTION

- Use a clean white or soft off-white background with dark navy accents.
- Keep the interface professional, aesthetic and spacious.
- Use subtle borders, restrained shadows, rounded corners and clear typography.
- Make the calendar the dominant element in the centre of the main page.
- Avoid clutter, excessive gradients, unnecessary charts or unrelated dashboard widgets.

2. TOP-CENTRE BRANDING

Display this arrangement at the top centre:

[Creative Desk logo] × [Balaji Ship Cargo logo]

Use the actual company logos as image assets, not typed company names replacing the logos.

Preserve each logo’s proportions and balance their visual sizes. If the assets are not supplied yet, create clearly labelled logo placeholders that can be replaced easily. Do not invent either logo.

3. CONTENT CALENDAR

- Support all 12 months of the year.
- Show only one month at a time.
- Open to the actual current month and year by default.
- Above the calendar, display the selected month and year with previous and next month arrows.
- Include a month/year selector and a “Today” button to return to the current month.
- Navigation must handle year boundaries correctly.
- Use a familiar seven-column calendar grid with weekday headings.
- Keep date numbers clearly visible and subtly highlight today without overriding publication status colours.

4. SCHEDULED CONTENT MARKERS

For every date with scheduled content, display a small Balaji Ship Cargo logo below the date number inside that date’s cell.

- Only show this logo on dates that have content entries.
- Include a small “Static” or “Reel” label so the content format is easy to identify.
- Support multiple content entries on the same date.
- For multiple entries, keep the cell compact with a count or neat stacked indicators.

5. HOVER DETAILS

Hovering over a scheduled content marker should open a small, well-designed popover beside the date.

Display the relevant available information:
- Content title or topic
- Format: Static Post or Reel
- Scheduled date and optional time
- Platform
- Status: Scheduled, Published or Missed
- Short content brief or notes
- Actual publication date, if published

If a date has multiple entries, show each entry and its individual status clearly.

The popover must stay within the screen boundaries. On mobile, tapping should open the same details. Also support keyboard focus.

6. PUBLISHED AND MISSED STATUS

Apply these rules to the date cell outline:

- GREEN: All content scheduled for that date has been marked Published.
- RED: At least one content entry for that date is overdue and remains unpublished.
- NEUTRAL: Content is scheduled but is not overdue.
- Dates with no content must never be marked as missed.

For dates with multiple entries, a missed entry takes priority over the green outline. Show individual entry statuses in the popover.

Do not mark content Published merely because its scheduled date has passed. Published status must come from the content data.

Use Asia/Kolkata timezone. When a scheduled time is provided, use that deadline to determine whether content is overdue. When only a date is provided, mark unpublished content as missed after that date has ended.

Include a compact legend:
Green = Published
Red = Missed
Neutral = Scheduled

Use text or icons alongside colour so statuses remain understandable.

7. EDITABLE DATA STRUCTURE

Keep content data separate from UI components in a clearly organised structure so I can update it through Lovable without redesigning the calendar.

Each content entry should support:
- Unique ID
- Client ID
- Title or topic
- Format: Static Post or Reel
- Scheduled date
- Optional scheduled time
- Platform
- Publication status
- Actual publication date
- Brief or notes
- Optional creative asset URL
- Optional published post URL

Keep client information in a separate configuration:
- Company name
- Company logo
- Contact email
- Phone number
- Reusable contact details and brand information used in creatives

Do not invent real contact details. Use clearly labelled placeholders for missing information.

For this phase, use clearly labelled sample content across previous, current and upcoming months to demonstrate published, missed and scheduled states. Ensure month navigation and hover/tap interactions work.

8. FUTURE PHASE CONTEXT

The dashboard will later include:
- An archive of past uploaded creatives
- Publication history for static posts and reels
- Client profile and brand information
- A way for clients to raise queries through email

Prepare the structure to accommodate these features, but do not build those additional screens or email workflows in Phase 1. An upload system, admin editor and full authentication flow are also outside this phase.

PHASE 1 DELIVERABLE

Deliver a working responsive dashboard with:
- Centred Creative Desk × Balaji Ship Cargo logo branding
- A prominent monthly content calendar
- Working month/year navigation
- Balaji logo markers on scheduled dates
- Hover, tap and keyboard-accessible content details
- Correct green and red date outlines based on content status
- Clearly structured, easily editable sample data

Prioritise a polished calendar experience and clear visual hierarchy.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://balaji-desk-dates.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d41d148e-3f87-45bc-9e7b-54be8caaf04a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
