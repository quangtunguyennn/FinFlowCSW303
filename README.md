# Cash Flow - Personal Finance Dashboard

A modern, minimalist **calendar-first** cash flow management web application built for users with zero financial background.

## 🎯 Core Vision

**Cash Flow = Timeline, Not Just Ledger**

We reject the cluttered "super-app" model. Instead, we treat money as a timeline—helping users visually project their current and future assets to make proactive financial decisions.

## 🎨 Design Philosophy

- **Versel-like Minimalism**: Ultra-clean, breathable interfaces
- **Zen & Calm Aesthetic**: Soft slate backgrounds, negative space, subtle colors (emerald for income, rose for expenses)
- **Zero Jargon**: No accounting terms. Just: "What is it?", "How much?", "When?"
- **Pixel-Perfect Tailwind CSS**: Modern spacing, subtle shadows, accessible components

## 🛠️ Tech Stack

- **React 19** with **Next.js 15** (App Router)
- **TypeScript** for type safety
- **Tailwind CSS** for responsive styling
- **Shadcn UI / Radix UI** for accessible components
- **Recharts** for lightweight financial visualizations
- **date-fns** for calendar logic
- **Lucide React** for consistent iconography

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with global styles
│   ├── page.tsx            # Main dashboard
│   └── globals.css         # Global Tailwind styles
├── components/
│   ├── Layout.tsx          # Top navigation layout
│   ├── SmartCalendar.tsx   # Interactive calendar with cash flow indicators
│   ├── ProjectionPanel.tsx # Balance chart & insights panel
│   ├── QuickActionButton.tsx # FAB + transaction modal
│   ├── TransactionDrawer.tsx # Day detail panel
│   └── index.ts            # Component exports
├── lib/
│   └── mock-data.ts        # Realistic mock transactions & balances
├── types/
│   └── index.ts            # TypeScript interfaces
└── next-env.d.ts           # Next.js type definitions
```

## 🚀 Key Features Implemented

### 1. **Smart Calendar Dashboard**
- Full-month calendar grid view (the centerpiece)
- Each day displays:
  - Date number
  - Color-coded cash flow indicator (dot: emerald for inflows, rose for outflows)
  - Net flow amount ("+$500" or "-$150")
- Hover reveals detailed transaction tooltips
- Click opens transaction detail drawer

### 2. **Asset Visualization & Projection Panel**
- **Current Balance Card**: Today's balance snapshot
- **Projected End-of-Month Card**: Where you'll be at month's end with color-coded change
- **Interactive Line Chart**: 30-day balance projection using Recharts (smooth curve, no grid clutter)
- **AI Insights**: Auto-generated tips based on mock data patterns

### 3. **Minimalist Quick Action Flow**
- **Floating Action Button (FAB)** in bottom-right corner
- Click opens elegant modal slide-in from bottom (mobile) / centered (desktop)
- Ultra-simple form:
  - **"What is it?"** (Description field)
  - **"How much?"** (Amount input with $ prefix)
  - **"When?"** (Date picker)
  - **Type Toggle**: Income / Expense (emerald / rose)
  - **Category Dropdown**: Predefined categories with semantic naming
  - **"This will happen again?"** (Recurring checkbox)
- Submit instantly updates calendar & projections

### 4. **Navigation Tabs**
- **Calendar**: Main dashboard (default view)
- **Insights**: Analytics placeholder (expandable feature)
- **Settings**: Preferences placeholder (expandable feature)
- Responsive: Icons on mobile, icons + labels on desktop

### 5. **Transaction Detail Drawer**
- Opens when clicking a calendar day
- Shows all transactions for that date (grouped by inflows/outflows)
- Displays summary cards (total inflows, total outflows)
- Individual transaction cards with category, amount, and trending icons

## 📊 Mock Data Structure

The app is **fully functional** with realistic mock data:
- **15 transactions** across the month featuring:
  - Monthly salary ($4,500 on 1st)
  - Recurring expenses (rent, utilities, insurance)
  - Variable expenses (groceries, transport)
  - Freelance income ($800, $600)
  - Entertainment (concert tickets)
- **Daily balance calculations** showing running cash flow
- **AI insights** suggesting financial patterns

## 🎮 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd projectCSW303
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 🔮 Future Enhancements (Not in MVP)

- **Backend API**: Replace mock data with real transaction persistence
- **Recurring Transaction Rules**: Auto-generate recurring flows
- **Budget Categories**: Set monthly budgets and track vs. actuals
- **Advanced Analytics Dashboard**: Spending patterns, trends, exports
- **Mobile App**: React Native companion
- **Export to CSV/PDF**: Financial reports
- **Multi-user Accounts**: Family or shared budgets
- **Real-time Notifications**: Bill reminders, threshold alerts

## 🎯 Design Highlights

- **Responsive**: Works seamlessly on mobile (list view) and desktop (calendar grid)
- **Accessible**: WCAG 2.1 AA compliance with Radix UI components
- **Smooth Micro-interactions**: Button hovers, modal slide-ins, chart animations
- **Color-Coded Finance**: Emerald (income), Rose (expense), Amber (alerts), Slate (neutral)
- **Zero Distraction**: No ads, no bloat, just your cash flow

## 📄 License

This project is part of CSW303 and is for educational purposes.

---

**Built with ❤️ by a Staff Frontend Engineer & Lead UX Designer**  
*For users who want to manage money as a timeline, not a spreadsheet.*
