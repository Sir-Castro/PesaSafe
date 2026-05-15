# 🛡️ PesaSafe

**PesaSafe** is an advanced, AI-powered security suite designed to protect users from the growing wave of mobile money fraud and social engineering scams. By leveraging state-of-the-art Large Language Models (LLMs) and Computer Vision, PesaSafe provides a "second pair of eyes" to verify transactions and detect fraud in real-time.

---

## 🚀 Key Features

### 📩 AI Message Scanner
Don't get tricked by sophisticated phishing SMS. PesaSafe analyzes mobile money transaction messages (like M-PESA) using AI to detect spoofing, social engineering tactics, and common scam patterns.

### 🖼️ Fake Screenshot Detector
One of the most common scams involves "doctored" payment confirmations. PesaSafe uses **AI Vision** to analyze uploaded screenshots, checking for:
- Photoshop artifacts and pixel inconsistencies.
- Font mismatches and edited amounts.
- Incorrect branding or UI elements.

### 📞 Call Risk Assessment
Suspicious caller? Describe the nature of the call or report the number. Our AI analyzes the conversational patterns and checks against known scam scripts to provide an instant risk score.

### 🔍 Transaction Verifier
Manually enter transaction codes and amounts to cross-reference them with legitimate patterns and verify their authenticity before proceeding with any P2P exchange.

### 📜 History & Risk Reporting
Every scan is stored locally on your device with a comprehensive risk assessment (Low, Medium, High) and a detailed explanation of why a particular item was flagged.

---

## 🏗️ Technical Architecture

PesaSafe is built as a robust, scalable monorepo using **pnpm workspaces**.

### Backend (`artifacts/api-server`)
- **Runtime**: Node.js 24+
- **Framework**: Express 5 (TypeScript)
- **Database**: PostgreSQL with **Drizzle ORM**
- **AI Engine**: OpenAI GPT-4o (Vision + Text)
- **Validation**: Zod for end-to-end type safety.

### Frontend (`artifacts/mobile`)
- **Framework**: Expo (React Native)
- **Navigation**: Expo Router (File-based routing)
- **Styling**: Modern, responsive UI with customized color palettes and glassmorphism effects.
- **State Management**: React Query (TanStack) for efficient server state.

### Shared Libraries (`lib/`)
- Shared API specifications, Zod schemas, and auto-generated API clients to ensure consistency between front and back ends.

---

## 🛠️ Development Setup

### Prerequisites
- [Node.js 24+](https://nodejs.org/)
- [pnpm 9+](https://pnpm.io/)
- A PostgreSQL instance
- OpenAI API Key

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Sir-Castro/PesaSafe.git
   cd PesaSafe
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the root or relevant package directories:
   ```env
   DATABASE_URL=your_postgresql_url
   AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_key
   ```

4. **Start Development Servers**:
   - **API Server**: `pnpm --filter @workspace/api-server run dev`
   - **Mobile App**: `pnpm --filter @workspace/mobile run dev`

---

## 📝 License

Copyright © 2026 **PesaSafe**. All Rights Reserved.
This project is proprietary. Unauthorized copying or distribution is strictly prohibited.
