
# Corporate Banking Risk Dashboard
 
Interactive portfolio monitoring dashboard built with React and synthetic banking data. Demonstrates rules-based risk detection, compliance tracking, and interactive data visualization for corporate lending portfolios. The embedded sample shows 49 synthetic corporate facilities.

**[Live Demo](https://arwa-sgit.github.io/01_Banking_Risk_Dashboard/)** • **[View Source](https://github.com/Arwa-sGIT/01_Banking_Risk_Dashboard)**

---

## Problem

Corporate portfolio managers manually review hundreds of loans daily to identify:
- Payment delays before they escalate
- Expired KYC documentation (regulatory requirement)
- High-risk credit profiles requiring intervention

Manual review = 2 hours/day. Automated exception detection = 15 minutes.

## Solution

Built an interactive dashboard that automatically flags exceptions using deterministic business rules:

```javascript
// Watchlist Logic (Management by Exception) - shouldFlag in src/riskLogic.js
const shouldFlag = (loan) => {
  return loan.Days_Past_Due > 0 ||           // Rule A: Late payments
         loan.KYC_Status !== 'Valid' ||     // Rule B: Compliance gaps
         loan.Credit_Rating.startsWith('C') // Rule C: High risk
}
```

**Illustrative estimate**: manual review of 2 hours/day vs ~15 minutes with exception filtering (87.5% in that scenario; not a measured result). The watchlist rules flag 19 of the 49 embedded facilities (38.8%).

---

## Stack

**Frontend**
- React 18 (hooks: `useState`, `useMemo`, `useEffect`)
- Tailwind CSS (utility-first, no build step)
- CDN-based deployment (GitHub Pages)

**Data Engineering**
- Python data generation (`pandas`, `numpy`)
- 750 synthetic corporate loans across 8 sectors
- Realistic credit ratings, payment delays, KYC statuses

**Business Logic**
- Simplified, Basel-inspired risk weights (illustrative, not regulatory capital)
- Sector concentration risk analysis

---

## Architecture

### Data Flow
```
Notebook generator → CSV (750 loans, 8 sectors, in data/)
49-row sample hard-coded in the component → React state → useMemo filters → UI (the dashboard does not load the CSV)
```

### Component Structure
```
BankingControlTower
  ├─ KPI Cards (Total Exposure, RWA, Active Alerts)
  ├─ Search Bar (autocomplete, keyboard shortcuts)
  ├─ View Toggle (Watchlist / Stress Test)
  ├─ Sector Filter (stress testing)
  └─ Data Table (expandable rows, instant client-side filtering)
```

### Performance
- `useMemo` for filtered datasets (prevents unnecessary re-renders)
- Lazy expansion of table rows

---

## Key Features

**1. Intelligent Search**
- Autocomplete with top 5 matches
- Keyboard shortcut: `⌘K` / `Ctrl+K`
- Instant highlighting with `<mark>` tags
- Filters across client name, loan ID, sector

**2. Morning Watchlist**
- Deterministic filtering (no ML/AI)
- Flags 19 of 49 embedded facilities (38.8%) requiring action
- Three-rule exception logic (late payment, KYC, rating)

**3. Stress Test Simulator**
- Interactive sector filtering
- Instant KPI recalculation
- Concentration risk visualization
- Example: "Energy" sector → €150M exposure across 7 clients

**4. Simplified Risk Weights (Basel-inspired)**
Illustrative rating-band weights only — not a regulatory capital/RWA calculation. Implemented in src/riskLogic.js and covered by tests.
```javascript
// Risk weight mapping
const riskWeights = {
  'AAA/AA': 0.20,
  'A':      0.50,
  'BBB':    0.75,
  'BB/B':   1.00,
  'C/D':    1.50
}

// RWA = Sum of (Outstanding Balance × Risk Weight)
const rwa = portfolio.reduce((sum, loan) => 
  sum + (loan.balance * getRiskWeight(loan.rating)), 0
)
```

---

## Data Schema

| Field | Type | Business Purpose |
|-------| `Loan_ID` | String | Unique facility identifier |
| `Outstanding_Balance_EUR` | Number | Current exposure (€651,600-€52,187,000 in the embedded 49-row sample (€422,000-€47,739,400 in the full CSV)) |
| `Credit_Rating` | Enum | AAA → CCC (simplified risk-weight bands) |
| `Days_Past_Due` | Number | 0-86 days in the full dataset (max 26 in the embedded sample) (watchlist trigger) |
| `KYC_Status` | Enum | Valid / Expiring Soon / Expired |
| `Risk_Flag` | Enum | Performing / Grace Period / Watch List |
| `Interest_Rate_Pct` | Number | 2.5% - 8.5% (full CSV) range |
| `Utilization_Rate_Pct` | Number | For revolving credit facilities |

The full CSV has 750 loans × 20 fields; `data/data_dictionary.md` documents 7 key columns.

---

## Implementation Details

### Search with Autocomplete
```javascript
const suggestions = useMemo(() => {
  if (!searchQuery || searchQuery.length < 2) return [];
  return portfolioData
    .filter(c => c.Client_Name.toLowerCase().includes(query))
    .slice(0, 5);
}, [searchQuery]);
```

### Keyboard Shortcuts
```javascript
useEffect(() => {
  const handleKeyPress = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      document.querySelector('input[type="text"]')?.focus();
    }
  };
  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, []);
```

### Risk Weights (simplified, Basel-inspired)
```javascript
const getRiskWeight = (rating) => {
  if (rating.startsWith('AAA') || rating.startsWith('AA')) return 0.20;
  if (rating.startsWith('A')) return 0.50;
  if (rating.startsWith('BBB')) return 0.75;
  if (rating.startsWith('BB') || rating.startsWith('B')) return 1.00;
  return 1.50; // C/D ratings
};
```

---

## Running Locally

```bash
# Clone
git clone https://github.com/Arwa-sGIT/01_Banking_Risk_Dashboard.git
cd 01_Banking_Risk_Dashboard


# Serve locally (the JSX is fetched, so file:// can block it)
npm start
# or:
python -m http.server 8000
# Navigate to localhost:8000
```

**Test the dashboard:**
1. Press `⌘K` to focus search
2. Type "TotalEnergies" (should highlight match)
3. Click "Morning Watchlist" (flags 19 of 49 facilities)
4. Select "Energy" in Stress Test (shows sector exposure)
5. Click any table row (expands details)

---

## Tests

`npm test` — Node built-in test runner, 3 tests covering risk weights, watchlist rules, and KPI/RWA maths in src/riskLogic.js.

## Project Structure

```
01_Banking_Risk_Dashboard/
├── index.html                         # Entry point (CDN-based React)
├── src/
│   └── BankingControlTower.jsx        # Main component (49 embedded facilities)
│   └── riskLogic.js          # Shared risk logic
├── tests/
│   └── riskLogic.test.js     # Node test suite
├── data/
│   ├── banking_portfolio_data.csv     # 750 synthetic loans
│   └── data_dictionary.md             # Schema documentation
├── notebooks/
│   └── 01_Data_Generation.ipynb       # Python data generator
├── package.json                        # Start/test scripts
├── .gitignore                         # Git configuration
├── DATA_INTEGRATION_GUIDE.md          # Full dataset integration
└── README.md                           # This file
├── LICENSE                   # MIT
└── STATUS.md                 # Project status
```

---

## Technical Decisions

**Why React without build tools?**
- Fast iteration during development
- Zero-config deployment to GitHub Pages
- Appropriate for portfolio/demo projects
- Trade-off: Larger initial bundle vs. deployment simplicity

**Why synthetic data?**
- Demonstrates data engineering skills (Python generation)
- Avoids confidentiality issues with real banking data
- Fully reproducible dataset
- In the full CSV, 87.2% of loans are flagged Performing; the watchlist rules flag 54.9% of the full CSV, driven mainly by KYC status (266 Expired + 67 Expiring Soon)

**Why deterministic rules vs. ML?**
- Regulatory compliance requirements (explainability)
- Real-world banking uses rules-based systems for watchlists
- Demonstrates understanding of domain constraints
- ML would be overkill for exception detection

**Why CDN-based Tailwind?**
- No build step = faster deployment
- Standard approach for GitHub Pages projects
- Appropriate for portfolio use case
- Production apps would use PostCSS build process

---



---

## Known Limitations

- **Dataset size**: 49 facilities hard-coded in the component (750 available in CSV)
  - Reason: Performance optimization for demo
  - Solution: Pagination or virtualization for full dataset
  
- **No persistence**: State resets on refresh
  - Reason: Demo application without backend
  - Solution: Add localStorage or backend API
  
- **Tailwind CDN**: Console warning about production use
  - Reason: CDN-based setup for simplicity
  - Impact: None (warning is informational only)

---

- **Simplified risk weights**: Basel-inspired rating-band weights are illustrative, not regulatory capital
- **Company names**: real French firms attached to synthetic figures — adverse states (late payment, expired KYC, low rating) are fictional and say nothing about the real companies
- **CDN demo setup**: React/Tailwind/Babel via CDN is a demo setup, not a production build

## Future Improvements

- [ ] Virtualized table (react-window) for 750+ rows
- [ ] CSV upload feature for custom datasets
- [ ] Historical trend charts (payment performance over time)
- [ ] PDF export with executive summary
- [ ] Dark mode toggle
- [ ] API integration for a live data feed

---





---

## Data Attribution

Synthetic corporate banking data generated using Python for educational purposes. Company names are real CAC 40 / French companies, but all figures and adverse states (late payment, expired KYC, low rating) are synthetic/fictional and say nothing about the real companies.

---

## License

MIT — see [LICENSE](LICENSE).

---

## References

- Basel Framework (BIS) — inspiration for the simplified risk-weight bands
- [React Hooks Documentation](https://react.dev/reference/react) - State management patterns
- [Tailwind CSS Utility Classes](https://tailwindcss.com/docs) - Styling approach

---

**Built with React, Python, and domain knowledge of corporate banking operations.**
