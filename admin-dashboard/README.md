# AniCare - Standalone Administrator Control Center

An independent, dedicated administrative application for managing emergency animal rescue operations, live Firestore incident telemetry, rescuer verifications, and real-time spatial analytics.

## Features

- 🔐 **Firebase Role-Based Authentication**: Secure administrator login with Firestore role verification.
- 📊 **Executive Overview**: Real-time stats on live reports, active dispatches, resolution metrics, and registered rescuers.
- 🚨 **Emergency Incident Monitor**: Inspect real citizen reports with photo evidence, AI vision assessment, exact GPS coordinates, accuracy meters, and status timelines. Respects citizen privacy consent preferences.
- 🗺️ **Live Incident Map**: Interactive Leaflet map displaying real emergency report locations from Firestore (no fake markers).
- 🧑‍🚒 **Rescuer & NGO Management**: Review, approve, or reject rescuer applications and partner veterinary hospitals.
- 📋 **Case Management**: Full case dispatch override, responder assignment, and administrative status workflow progression.
- 📈 **Real Analytics & Trends**: Analytics report generator and distribution stats computed exclusively from real database records.

## Setup & Running Independently

1. Copy `.env.example` to `.env` and configure your Firebase credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch development server on port 5174:
   ```bash
   npm run dev -- --port 5174
   ```
4. Access the dashboard in your browser at: `http://localhost:5174`
