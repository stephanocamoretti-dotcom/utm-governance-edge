<p align="right">
  <a href="./README.md">🇺🇸 Read in English</a>
</p>

<p align="center">
  <img src="./assets/banner.svg" alt="Banner de UTM Governance Edge" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Hono-Edge_Redirect-38BDF8?style=for-the-badge&logo=hono&logoColor=white" alt="Hono" />
  <img src="https://img.shields.io/badge/GA4-Taxonomía_Canales-34D399?style=for-the-badge&logo=googleanalytics&logoColor=white" alt="Taxonomía GA4" />
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="Licencia MIT" />
</p>

# utm-governance-edge

**Constructor de Gobernanza UTM y Router Edge de Enlaces Cortos** en **TypeScript + Hono**. Elimina el tráfico fragmentado o `Unassigned` en GA4 causado por UTMs manuales inconsistentes: normaliza alias de fuente (`fb` / `ig` / `meta`), exige los `utm_medium` canónicos del **Default Channel Group de GA4**, respeta macros dinámicas (`{{ad.id}}`, `{campaignid}`) y conserva `fbclid`/`gclid` en redirecciones `302`.

---

## Por qué importa la gobernanza UTM en Edge

<p align="center">
  <img src="./assets/utm-governance-flow.svg" alt="Hojas de cálculo vs Gobernanza UTM en Edge" width="100%" />
</p>

---

## Flujo de Gobernanza y Redirección

```mermaid
flowchart LR
    Marketer["Solicitud Media Buyer"] -->|"POST /v1/links"| Tax["Motor Taxonomía GA4"]
    Tax -->|"Alias + snake_case + macros"| Store["Almacén de Enlaces"]
    Click["Clic en Anuncio /r/slug?fbclid=..."] --> Redirect["Redirección Edge 302 Hono"]
    Store --> Redirect
    Redirect -->|"UTMs Canónicos + Click IDs"| Landing["Landing de Destino"]
```

---

## Inicio rápido

```bash
git clone https://github.com/stephanocamoretti-dotcom/utm-governance-edge.git
cd utm-governance-edge
npm install
cp .env.example .env
npm run dev
```

---

## Ideas de escalado para producción

1. **Cloudflare Workers + KV**: Reemplaza el `Map` en memoria por Cloudflare KV o Upstash Redis para que las redirecciones `/r/:slug` respondan en `< 10ms` a nivel global.
2. **Comando `/utm` en Slack**: Permite que el equipo de media buying genere enlaces gobernados directo desde Slack sin tocar hojas de cálculo.
3. **Analítica en ClickHouse / BigQuery**: Registra cada clic de redirección de forma asíncrona para cruzar clics reales contra sesiones en la landing.

---

## Referencias

- [Ayuda de Google Analytics — Grupos de canales predeterminados (GA4)](https://support.google.com/analytics/answer/9756891?hl=en)
- [Ayuda de Google Analytics — Creadores de URL y parámetros UTM](https://support.google.com/analytics/answer/10917952?hl=en)
- [Hono — Framework Web Ultraligero para Edge](https://hono.dev/)
