# Doorbuster Desk

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/cffilham-jpg/makefun-black-friday-v1/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/cffilham-jpg/makefun-black-friday-v1/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Doorbuster Desk is a Black Friday and Cyber Monday deal finder with 51 price-checked deals across 5 stores (Amazon, Best Buy, Walmart, Target, Newegg) and 10 categories. Shoppers can search by product, store or category, filter by category, store and minimum discount, sort by biggest discount, price or most recently checked, and open a detail page for every deal. Each card shows the sale price, the usual price, the discount, an honest "is it really a deal" signal, and the exact moment the price was read.

Every deal was found and checked on 27 November 2026 by reading deals sources — 9to5Mac, 9to5Google, 9to5Toys, Popular Science, a Benable Target roundup and Tom's Guide (see SOURCES.md). A deal is listed only when its source showed the product, the store, the sale price, the usual price and a link to the product at that store; when a source called a price a record or all-time low, the card says "Record low" and quotes it, otherwise the signal is computed from the two prices. Prices change fast during the sales, so the store page is always final.

Run it locally with `node serve.ts` (serves `app/` at http://localhost:8080), and package the hand-in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies `app/` and `screenshots/` to the output and writes `dossier.json`.
