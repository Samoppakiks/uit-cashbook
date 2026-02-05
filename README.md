# UIT Cash Book

A simple web application for managing U.I.T. Form No. 3 (Cash Book) as per Rule 42.

## Features

- ✅ **Receipt Entry** - Record incoming funds with challan/cheque numbers
- ✅ **Payment Entry** - Record outgoing payments with voucher numbers
- ✅ **Offline Support** - Works without internet, data syncs when online
- ✅ **Local Storage** - All data stored in browser (no server needed)
- ✅ **Reports**
  - Daily closing balance
  - Monthly summary
  - Head-wise breakdown
- ✅ **Export** - Download data as CSV or print to PDF

## Form Fields

### Receipt Side (Columns 1-6)
1. Date
2. Receipt/Challan/Cheque No.
3. Particulars
4. Cash (Rs. P.)
5. Treasury (P.D. Account)
6. Classification Head of Account

### Payment Side (Columns 7-13)
7. Date
8. Cheque/Challan No.
9. Particulars
10. Voucher Number
11. Cash
12. Treasury (C.P.D. Account)
13. Classification Head of Account

## Usage

1. Open `index.html` in a browser
2. Select Receipt or Payment
3. Fill in the details
4. Click Save
5. View entries in Receipts/Payments tabs
6. Check Reports for summaries

## Deployment

### GitHub Pages (Free)
1. Push to GitHub
2. Go to Settings > Pages
3. Select "main" branch
4. Your app is live at `https://username.github.io/uit-cashbook`

### Local
Just open `index.html` in any modern browser.

## Tech Stack

- Pure HTML/CSS/JavaScript
- No frameworks, no dependencies
- LocalStorage for data persistence
- Service Worker for offline support (PWA)

## License

MIT - Free to use and modify.

---

Built for Dausa UIT by Clawd 🤖
