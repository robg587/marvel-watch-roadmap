# Mobile test report, beta 8.1.0-beta.1

**Date.** December 15, 2026.
**Build.** `index.html`, SHA-256 3ed4c208...90fd96.
**Method.** Automated Playwright runs in Chromium with phone emulation (screen size, pixel density, touch, mobile mode). The script is `mobile-test.js`, and raw numbers are in `results.json`. Screenshots are in this folder. One size was also run in dark mode.

This is emulation, not real phones. Safari on iPhone and real Android browsers were not tested. See "Needs a real device" below.

## Sizes tested

| Device | Viewport (CSS px) |
|---|---|
| iPhone SE (3rd gen) | 375 x 667 |
| iPhone 15 | 393 x 852 |
| iPhone 15 Pro Max | 430 x 932 |
| Pixel 7 | 412 x 915 |
| Galaxy S class | 360 x 800 |
| Small Android | 320 x 640 |

## Results (same at every size, after fixes)

| Check | Result |
|---|---|
| Sideways page scroll | None. The page never scrolls sideways. The popular-picks chips are a deliberate swipe strip, and they scroll inside it. |
| Touch targets under 44 x 44 px | 0 (after fixes below) |
| Search by touch | Typing "thor" gives 5 results inside the screen. Tapping one opens that roadmap. |
| Level buttons, order buttons, TV toggle | All respond to taps |
| Tick a card as seen | Works |
| Scroll to the end | Footer reached |
| Recommendation cards | 7 cards on the Doomsday list. None run past the screen edge. |
| Feedback form | Opens, fits the screen, rating buttons are tappable, saves |
| Owner feedback view | Shows, no sideways scroll |
| Page errors | 0 |
| Body text | 16 px |
| Smallest text | 12 to 13 px (see below) |

## Problems found and fixed (CSS only)

1. The "other options" links on each card had a 16 px tall tap area. They now have a 44 px tap area, with no layout shift.
2. The "Recent answers" toggle was 32 px tall. It is now 44 px.
3. At 320 wide, "Essentials" touched the edge of its button. Button padding is now a little smaller under 360 px.
4. At 375 wide, the 1 to 5 rating row wrapped "5" onto its own line. The end labels moved into the question, so the five buttons share one row.
5. At 320 wide, a long search result's details ran past the dropdown. They now wrap.
6. Tapping the feedback heading left a highlight on some phones. Removed.

The card markup did not change. Fixes 1 and 2 are CSS, and the beta tests confirm all 285 rendered roadmaps are identical to v8.

## Readability notes, not changed

About a third of the visible text pieces are 12 to 13 px. These are card tags (year, type, studio, basis), the "Watch:" line and option group labels. They are secondary details and are readable in the screenshots, but they are small for some readers. This is left for real feedback to decide.

## Needs a real device

- Safari on iPhone. It handles the sticky on-screen keyboard, date and number inputs, and downloads differently from Chromium.
- Chrome or Samsung Internet on a real Android phone.
- Inside the claude.ai mobile app and the mobile web viewer, which wrap the page in their own frame.
- Large system text settings (Dynamic Type or Android font scale).
- Screen readers (VoiceOver and TalkBack) on the feedback form.

## Screenshots

For each size, `<device>-top.png`, `-search.png`, `-cards.png`, `-feedback.png` and `-owner.png`. Plus `iphone-15-dark-top.png` and `iphone-15-dark-feedback.png`.
