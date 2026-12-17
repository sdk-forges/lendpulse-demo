# LendPulse — Modern Loan Management Demo

A vibrant, mobile-friendly, frontend-only loan management, origination, and payoff simulation web application built with React, Vite, and custom Vanilla CSS.

## Live Demo
Hosted free on GitHub Pages: **https://sdk-forges.github.io/lendpulse-demo/**

## Features
- **Instant Fake Login Screen**: Pick from 3 one-click demo personas (*Senior Loan Officer*, *Collections & Risk Lead*, *Client Success Advisor*) or enter any demo email.
- **Portfolio Overview**: Live KPI cards with SVG sparklines, interactive 6M/12M Principal vs. Interest cashflow bar chart, hoverable Portfolio Allocation donut chart, 1-click payment collection, and underwriting approvals.
- **Loan Portfolio & Slide-Over Inspector**: Filterable loan table (and mobile card stack), full month-by-month amortization schedule, CSV schedule export, payment receipts, Auto-Pay toggle, and a 2-step **New Loan Origination** wizard.
- **Borrower Directory & Collections Hub**: Credit score ratings, DTI ratios, on-time streaks, add-borrower flow, friendly payment reminders, partial/extra/full payoff collection, and CSV ledger export.
- **Smart Loan & Payoff Simulator**: Real-time EMI & extra-monthly-payment sliders, standard vs. accelerated payoff curves, interest/months saved callouts, and 1-click loan creation from any simulation.
- **Zero-Backend Persistence**: All state saves locally in `localStorage` with a 1-click **Reset Demo Data** button.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm start
```
