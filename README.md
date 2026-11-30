# OliVagai (ஒலிவகை)
### Your Business. Your Voice. Your Intelligence.

**A Voice-First AI Business Co-Pilot for India's Small Shop Owners**

OliVagai is a voice-first business management platform designed to simplify everyday operations for small neighbourhood retailers. It aims to make digital business management more accessible through natural language interactions in English and Tamil.

Instead of navigating complicated interfaces or manually entering every detail, shop owners can interact with their business through simple voice and text commands.

---

## Overview

Small shop owners manage multiple responsibilities every day — tracking inventory, recording sales, monitoring customer credit, and keeping their businesses running smoothly.

Traditional digital tools often require repetitive typing and navigating multiple screens.

**OliVagai brings these everyday operations into a conversational experience.**

The platform combines a familiar retail management interface with a voice-first assistant to make store operations simpler and more accessible.

## Key Features

### 🎙️ Voice Assistant
- Voice and text-based command interaction.
- English and Tamil language support.
- Browser-based speech recognition.
- Spoken responses using browser text-to-speech.
- Conversation history.
- Clarification flow for incomplete commands.

### 📦 Inventory Management
- View available products and stock quantities.
- Add or reduce inventory.
- Monitor low-stock products.
- Access product information and stock status.

### 🧾 Sales Management
- Record product sales.
- Track transactions.
- View sales summaries.
- Update inventory following recorded sales.

### 👥 Customer Management
- Maintain customer information.
- View outstanding customer credit.
- Support customer credit tracking and payment records.

### 📊 Business Dashboard
- Access an overview of store operations.
- View important business information.
- Monitor inventory and sales activity.

### 🌐 Multilingual Interaction
Designed around the language preferences of local retailers, with English and Tamil interaction and support for common Tamil transliterations as an ongoing improvement area.

---

## Product Experience

OliVagai is designed around a simple principle:

**A shopkeeper should be able to manage their business without interrupting the flow of their work.**

The Voice Assistant is the central interaction experience, allowing users to issue commands such as:

| Example command | Intended operation |
|---|---|
| "Add 5 packets of rice to stock." | Inventory addition |
| "What were today's sales?" | Sales summary |
| "Show customers with pending credit." | Customer credit lookup |
| "I sold five packets of rice." | Sales recording |
| "இன்று எவ்வளவு விற்பனை ஆனது?" | Tamil sales query |
| "அரிசி ஸ்டாக்கில் 5 பாக்கெட் சேர்க்கவும்." | Tamil inventory addition |

Incomplete or ambiguous requests should be clarified before an operation is executed.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | Component-based user interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive layouts |
| Firebase | Project configuration and planned backend integration |
| Web Speech API | Browser-based speech recognition |
| Speech Synthesis API | Spoken assistant responses |

The current voice assistant demonstration uses local frontend state and demo store data. Firebase configuration and integration work should not be interpreted as proof that all store operations currently persist to Firestore.

---

## Architecture Overview

```text
       SHOP OWNER / STAFF
                |
                v
       Voice / Text Input
                |
                v
       Speech Recognition
                |
                v
       Command Processing
                |
                v
       Intent & Product Matching
                |
                v
       Store Operations
          /    |     \
         /     |      \
    Inventory Sales  Customers
         \     |      /
          \    |     /
                |
                v
       Dashboard & History
                |
                v
       Spoken / Text Response
```

---

## Demo Information

The project currently includes a frontend demonstration using sample store information.

**Demo Store:** Kaveri Provision Store  
**Location:** Mylapore, Chennai

> **Note:** Displayed sales, inventory, customer information, and transactions are sample demo data. They do not represent live records from an actual retail business. Voice command processing currently operates through frontend demo logic rather than a production AI backend.

---

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/olivagai.git
```

### 2. Navigate to the project

```bash
cd olivagai
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

If the project requires Firebase environment variables, create a `.env.local` file using the variable names expected by the project configuration.

Never commit private credentials, service account keys, or secret API keys.

### 5. Run the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

```text
http://localhost:3000
```

---

## Project Structure

The project follows a component-based Next.js architecture.

```text
olivagai/
├── app/
├── components/
├── data/
│   ├── mock/
│   └── services/
├── lib/
│   └── voice/
├── public/
├── package.json
└── README.md
```

*Note: This is a high-level representation. Refer to the repository for the actual directory structure.*

---

## Current Development Status

| Component | Status |
|---|---|
| Dashboard interface | Demo implementation |
| Inventory management interface | Demo implementation |
| Sales and billing interface | Demo implementation |
| Customer management interface | Demo implementation |
| Voice assistant interface | Implemented demo |
| Browser speech recognition | Browser-dependent |
| English and Tamil command processing | Demo implementation |
| Spoken assistant responses | Browser-dependent |
| Production AI-based language understanding | Future enhancement |
| Complete Firebase data persistence | Future integration / verification |
| Production deployment | Future scope |

---

## Future Scope

- More robust multilingual natural language understanding.
- Improved Romanised Tamil recognition.
- AI-powered inventory forecasting.
- Festival and seasonal demand insights.
- Intelligent business recommendations.
- Reliable cloud-based data synchronisation.
- Multi-user store management.
- Advanced sales and customer analytics.
- Integration with digital payment and billing services.

---

## Vision

OliVagai aims to bridge the gap between traditional neighbourhood retail and accessible digital business management.

By making technology conversational, multilingual, and easier to use, we envision a future where every small shop owner can access useful business intelligence through their own voice.

**Because managing a business should feel like having a conversation — not operating complicated software.**

---

### OliVagai (ஒலிவகை)
**Your Business. Your Voice. Your Intelligence.**