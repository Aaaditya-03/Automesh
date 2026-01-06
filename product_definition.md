# Product Definition: Automesh

## 1. Target Users
**Primary Persona**: The "Technical Integrator" (Senior Devs, Solopreneurs, Technical PMs).
**Pain Points**:
- **The "Zapier Tax"**: Costs skyrocket unpredictably as automation volume scales. Simple polling consumes credits.
- **Infrastructure Fatigue**: Self-hosting tools like n8n or Airflow requires maintaining VPSs, Docker containers, and security updates, diverting focus from revenue-generating work.
- **Rewriting the Wheel**: Constantly re-implementing common authentication flows (OAuth) or data transformation logic for every new client/project.
- **Vendor Lock-in**: Logic trapped in "black box" SaaS tools cannot be version-controlled, exported easily, or sold to others.

## 2. Core Value Proposition
**"The Marketplace of Executable Logic"**

| Feature | Automesh | n8n / Make | Zapier |
| :--- | :--- | :--- | :--- |
| **Model** | **Marketplace-First**: Buy/Sell verified, complex workflows. | Tool-First: You build everything from scratch. | Integration-First: Connect apps, simple logic. |
| **Execution** | **Serverless/Credits**: Pay strictly for what runs. No idle server costs. | Self-hosted (fixed costs) or SaaS tiers. | SaaS Tiers (expensive at scale). |
| **Asset Type** | **Composable Units**: Workflows can call other workflows (nested logic). | Monolithic workflows. | Linear "Zaps". |
| **Why vs Others?** | Automesh commoditizes the *implementation* of automation, not just the *tooling*. You aren't just paying for the engine; you're paying for a pre-built, reusable backend. | | |

## 3. Explicit Non-Goals
To ensure focus and deliverability, we will **NOT** build:
- **A "No-Code" UI for Non-Technical Users**: No drag-and-drop for users who don't understand JSON or basic conditions. We target semi-technical users who value speed over hand-holding.
- **General Purpose App Hosting**: This is not a platform for long-running web servers (like Vercel/Heroku). It is strictly for event-driven automation jobs.
- **Real-Time Latency Guarantees**: Not suitable for sub-millisecond trading bots or real-time gaming backends. Focus is on reliable asynchronous execution.
- **Proprietary Language**: We will not invent a DSL. Logic should be defined in standard formats (JSON/YAML) or standard languages (JS/TS sandbox).

## 4. Core Positioning Statement
> **"A SaaS platform that lets users buy, compose, and run reusable automations using credits—without managing infrastructure."**

---
*This document serves as the immutable "North Star" for the Automesh engineering and product strategy.*
