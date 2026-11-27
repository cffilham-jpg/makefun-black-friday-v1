# Sources — where every price was read

All pages below were fetched on **27 November 2026** (UTC times shown) while building this entry. A deal was taken from a page only when the page showed the product name, the store name, the sale price, the usual/list price, and an outbound link to the product at that store (the roundup's own affiliate/redirect link where that is what the page carried). The per-deal `checkedUtc` in `app/data.js` is the fetch time of the page the deal came from.

| Source | Page fetched | Fetched (UTC) | Deals taken |
| --- | --- | --- | --- |
| 9to5Mac | https://9to5mac.com/2026/11/20/black-friday-airpods-max-2-airpods-pro-3-macbook-air/ | 2026-11-27T06:37:00Z | 14 |
| 9to5Google | https://9to5google.com/2026/11/19/black-friday-week-pixel-11-watch-5-android-auto-1000x/ | 2026-11-27T06:37:00Z | 8 |
| 9to5Toys (Best Buy deals) | https://9to5toys.com/2026/11/19/best-buy-black-friday-deals-of-the-day-up-to-3400-off/ | 2026-11-27T06:37:23Z | 6 |
| 9to5Toys (Samsung Galaxy deals) | https://9to5toys.com/2026/11/19/official-black-friday-week-samsung-galaxy-deals-fold-8/ | 2026-11-27T06:37:23Z | 1 |
| 9to5Toys (Anker deals) | https://9to5toys.com/2026/11/19/anker-2026-black-friday-up-to-50-off/ | 2026-11-27T06:37:23Z | 1 |
| Popular Science (Walmart deals) | https://www.popsci.com/gear/gear-best-walmart-black-friday-deals/ | 2026-11-27T06:37:34Z | 13 |
| Benable (Target roundup) | https://benable.com/hollandlane/target-black-friday-2026-16-biggest-deals-live-now | 2026-11-27T06:37:43Z | 7 |
| Tom's Guide | https://www.tomsguide.com/black-friday-deals-and-sales | 2026-11-27T06:38:11Z | 1 |

Total: **51 deals** across Amazon, Best Buy, Walmart, Target and Newegg.

Pages also fetched but not used for deals (bot-walled, empty, or carrying no product links): Tom's Guide deals index, TechRadar deals index, The Verge deals (404), Engadget deals, CNET deals, IGN Black Friday deals (404), Wirecutter deals (403), CNN Underscored Black Friday deals (403), and Game Gavel's Black Friday guide (prices shown but no per-product store links, so no deals were taken from it).

Signal evidence: where a source's text near a deal said "all-time low(s)", "best price ever", "lowest prices we have tracked" or similar, that exact phrase is recorded as the deal's `signalEvidence` in `app/data.js` and the card shows "Record low". All other signals are computed from the sale and usual prices.
