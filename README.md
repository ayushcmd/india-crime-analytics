# India Crime Analytics

An experimental crime analytics dashboard for India. **Current dataset provenance is unverified; do not use these figures as official crime statistics.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel_(Frontend)%20%2B%20Render_(Backend)-000000?style=flat-square&logo=vercel&logoColor=white)](https://india-crime-analytics.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-ayushcmd-181717?style=flat-square&logo=github)](https://github.com/ayushcmd/india-crime-analytics)

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=black)

> Backend is currently deployed on **Render** (may cold-start on first request). Planned migration to **Railway/Fly.io** for always-on performance.

---

## Overview

A prototype for exploring crime analytics and visualizations. Current sample and API data are not yet independently reconciled with official source tables. Not suitable for research, reporting or policy decisions until that verification is complete.

---

## Features

### Interactive Home Map
An SVG map of India where every state is color-coded by crime risk level — green for safe, cyan for moderate, orange for concerning, red for high risk. Hover over any state to see its crime count and risk label. Uses the current unverified dataset and illustrative risk indicators; these are not validated safety measures.

### 11 Analytics Modules

| Module | What it does |
|--------|-------------|
| Home | India crime risk map with state-level color coding |
| States | State intensity rankings with severity labels |
| Trends | Year-over-year crime trends across categories |
| Report Card | Safety grades for every state |
| Compare | Side-by-side state comparison |
| Calendar | Prototype calendar; no verified monthly observations available |
| Literacy | Crime rate vs literacy rate correlation |
| Categories | Filter and explore by crime type |
| News | Curated crime news feed |
| Records | Searchable raw data table |

### AI Chatbot
Natural language Q&A powered by GROQ. Ask anything — *"Which state had the most kidnappings in 2023?"* — and get a response in under a second.

### Emergency Helplines
A persistent bottom-left popup with verified helpline numbers across 6 categories — Police, Women Safety, Child Safety, Cyber Crime, Anti-Corruption, and Drug Abuse. One-click copy for any number.

### Literacy Correlation *(Standout)*
Most crime dashboards stop at counts. This one overlays literacy rate data with crime rate data per state — surfacing whether education correlates with safety. You won't find this on any other Indian crime platform.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js |
| Charts | Recharts / Chart.js |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| AI | GROQ API |
| Data Pipeline | Python |
| Deploy | Vercel (frontend) + Render (backend, temporary) |

---

## Project Structure

```
india-crime-analytics/
├── frontend/
│   └── src/
│       └── components/     # All UI modules
├── backend/
│   ├── routes/             # API endpoints
│   └── models/             # MongoDB schemas
├── data-processing/        # Prototype Python data processing
└── README.md
```

---

## Data Source

The repository contains synthetic seed records, a sample Python scraper, and a dashboard snapshot captured from the public API. Capture from an API does not establish original provenance. Current production database contents have not been independently verified.

- The displayed 2018–2025 range is prototype coverage, not confirmed NCRB coverage.
- No unverified record should be presented as an official statistic.
- Intended official sources: [NCRB](https://www.ncrb.gov.in/) and [Government open data NCRB catalogue](https://data.gov.in/ministrydepartment/National%20Crime%20Records%20Bureau%20%28NCRB%29).
- See [data verification plan](data-processing/PROVENANCE.md). The actual data replacement is tracked in issue #4.

---

Built by [Ayush](https://github.com/ayushcmd)
