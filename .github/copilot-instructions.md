<!-- Copilot Customization Instructions -->

# 💎 Cash Flow Dashboard - Project Architecture & Customization Guide

## Project Context

This is a **Staff-level Frontend MVP** for a calendar-first personal finance application targeting users with zero financial background.

### Core Features Implemented
✅ **Interactive Smart Calendar** - Full month grid with daily cash flow indicators  
✅ **Balance Projection Panel** - Line chart, current/projected balance, AI insights  
✅ **Quick Action Modal** - Floating action button with transaction form  
✅ **Transaction Detail Drawer** - Click any day to view detailed transactions  
✅ **Responsive Layout** - Mobile-optimized with top navigation  
✅ **Mock Data System** - Realistic transactions and balance calculations  

## Tech Stack Used
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS (custom color palette for financial semantics)
- **Charts**: Recharts (lightweight, clean line charts)
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Dates**: date-fns
- **Form Handling**: Native React state

## Design System & Color Semantics

### Palette
- **Inflows**: Emerald-500 (#10B981) — calm, positive growth
- **Outflows**: Rose-500 (#F43F5E) — soft warning accent
- **Alerts**: Amber-500 (#F59E0B) — insights, reminders
- **Neutral**: Slate-50 to Slate-900 — backgrounds, typography
- **Interactive**: Slate-100 hover states, subtle ring focus states

### Typography
- **Font**: Inter system-ui sans-serif
- **Hierarchy**: Text-xs (labels) → text-lg (headers) → text-2xl (key metrics)
- **Weights**: 500 (medium labels), 600 (section headers), 700 (large metrics)

### Spacing System
- xs: 0.25rem | sm: 0.5rem | md: 1rem | lg: 1.5rem | xl: 2rem | 2xl: 2.5rem | 3xl: 3rem

### Shadows & Borders
- **Border**: 1px solid #e2e8f0 / 50 opacity (subtle definition)
- **Shadow**: 0 1px 2px rgba(0,0,0,0.05) (ultra-soft elevation)
- **Focus**: ring-2 ring-slate-400 ring-offset-1 (accessible, subtle)

## Project Structure Deep Dive

```
src/
├── app/
│   ├── layout.tsx          → Root layout, metadata, Google Fonts
│   ├── page.tsx            → Main dashboard (state management hub)
│   └── globals.css         → Tailwind directives + custom scrollbar
├── components/
│   ├── Layout.tsx          → Top nav with tab-based routing
│   ├── SmartCalendar.tsx   → Calendar grid (70% desktop width)
│   ├── ProjectionPanel.tsx → Balance cards + Recharts + insights (30% desktop)
│   ├── QuickActionButton.tsx → FAB + transaction form modal
│   ├── TransactionDrawer.tsx → Side drawer for day details
│   └── index.ts            → Barrel exports
├── lib/
│   └── mock-data.ts        → Transaction generators, daily balance calculator
├── types/
│   └── index.ts            → TypeScript interfaces (Transaction, DailyBalance, etc.)
└── next-env.d.ts           → Next.js global type definitions
```

## Key Component Behaviors

### SmartCalendar
- **Renders** a 7-column calendar grid starting with padding days
- **Data**: Displays net cash flow (+/-) per day with color-coded dots
- **Interactivity**: Click day → opens TransactionDrawer, prev/next buttons change month
- **Responsive**: Grid stays intact on mobile (consider swapping to weekly view for very small screens in v2)

### ProjectionPanel
- **Position**: Sticky side panel (desktop) or full-width below calendar (mobile via lg:col-span-1)
- **Chart**: Recharts LineChart with disabled gridlines for minimalism
- **Tooltip**: Custom styled with slate/white theme
- **Insights**: Static array from mock-data (can be replaced with algorithm in v2)

### QuickActionButton
- **FAB** (Floating Action Button): Fixed bottom-right, z-50, shows + icon
- **Modal**: Slides from bottom on mobile, centers on desktop
- **Form Fields**: Description, Amount ($), Type (toggle), Date, Category (dropdown), Recurring (checkbox)
- **Validation**: Required fields, positive amounts, valid dates
- **Submission**: Adds transaction to state, recalculates balances instantly

### TransactionDrawer
- **Trigger**: Clicking a calendar day
- **Layout**: Slides in from right on desktop, takes full width on mobile
- **Grouping**: Transactions grouped into "Inflows" and "Outflows" sections
- **Summary**: Cards showing total inflows/outflows for the day

## State Management Pattern

**App-level state** in `page.tsx`:
```typescript
const [currentMonth, setCurrentMonth] = useState(new Date())
const [transactions, setTransactions] = useState(mockTransactions)
const [selectedDate, setSelectedDate] = useState<Date | null>(null)
const [showDrawer, setShowDrawer] = useState(false)
```

**Computed state**:
```typescript
const dailyBalances = recalculateBalances(transactions)
const currentBalance = dailyBalances[length - 1].balance
const selectedDayTransactions = transactions.filter((t) => isSameDay(t.date, selectedDate))
```

This pattern scales well for adding Redux/Jotai in v2 when needed.

## Customization Guide for Future Developers

### Add a New Category
In `src/lib/mock-data.ts`:
```typescript
const CATEGORIES = [
  // ... existing
  { id: '11', name: 'Photography', icon: 'Camera', color: 'blue' }
]
```

### Change Color Scheme
1. Update **Tailwind palette** in `tailwind.config.ts`
2. Update **semantic usage** in component className strings
3. Update **chart colors** in `ProjectionPanel.tsx` (Recharts stroke property)

### Replace Mock Data with Real Backend
1. Create `src/lib/api.ts` with fetch calls
2. Replace imports of `mock-data.ts` with API calls in `page.tsx`
3. Add loading/error states for async data

### Extend Chart with More Metrics
- Modify `chartData` in `ProjectionPanel.tsx` to include categories or budget lines
- Add `<Line/>` elements to draw multiple overlays
- Update Tooltip formatter to show multiple series

### Add Dark Mode
1. Add Tailwind dark mode config in `tailwind.config.ts`
2. Wrap components with dynamic theme provider
3. Update class names to include `dark:` variants

## Performance Considerations

- **Calendar calculations**: O(n) per re-render where n = days in month (≈30). Acceptable.
- **Chart rendering**: Recharts memoizes by default. Monitor with React Profiler if adding >60 data points.
- **Bundle size**: Current stack ~180KB gzipped (acceptable for MVP)
- **Future optimizations**: Implement React.memo for Calendar cells, consider date-fns tree-shaking

## Testing & Debugging

### Run Development
```bash
npm run dev
```

### Build for Production
```bash
npm run build
npm start
```

### Debug Tips
- Open browser DevTools → React tab to inspect component hierarchy
- Use `console.log()` to trace state changes (remove before production)
- Check Tailwind classes aren't being pruned (ensure all paths included in tailwind.config.ts)

## Deployment Ready

The app is nearly production-ready:
- ✅ TypeScript strict mode enabled
- ✅ ESLint configured
- ✅ Responsive design verified
- ✅ Accessible component library (Radix UI)
- ⚠️ **Still needed**: Backend API, user authentication, persistent database

## Future Roadmap (Post-MVP)

1. **User Accounts**: Auth with NextAuth.js
2. **Database**: PostgreSQL + Prisma for persistent storage
3. **Budget Tracking**: Categories with spending limits
4. **Recurring Automation**: Rules engine for automated transactions
5. **Advanced Analytics**: Spending trends, custom reports
6. **Mobile App**: React Native version
7. **Notifications**: Threshold alerts, bill reminders
8. **Export**: PDF/CSV reports
9. **Multi-currency**: International support
10. **Collaborative Features**: Shared budgets, family accounts

## Questions or Issues?

Refer to:
- **Next.js Docs**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Recharts**: https://recharts.org
- **date-fns**: https://date-fns.org
