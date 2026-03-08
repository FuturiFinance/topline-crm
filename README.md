# TopLine CRM

A lightweight CRM web application designed for broadcast radio sales teams who are transitioning from spreadsheets. Built with React + Vite and uses localStorage for persistence.

## Features

- **Contacts Management** - Track contacts with name, title, company, email, phone, and notes
- **Company Tracking** - Manage companies with market/city, industry, website, and associated contacts
- **Deals Pipeline** - Track opportunities through stages (Prospect → Qualified → Proposal → Negotiation → Closed Won/Lost)
- **Activity Log** - Log calls, emails, meetings, and notes tied to contacts or deals
- **Dashboard** - View open pipeline value, deals by stage (Kanban view), and recent activity
- **CSV Import/Export** - Import and export contacts and deals via CSV files
- **Responsive Design** - Works on desktop and mobile devices

## Products Supported

- TopLine
- SpotOn
- POST
- Futuri Streaming
- Custom Package

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/topline-crm.git
cd topline-crm

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173/topline-crm/`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Deploying to GitHub Pages

1. Push to the `main` branch
2. GitHub Actions will automatically build and deploy

Or manually deploy:

```bash
npm run deploy
```

## Data Storage

All data is stored in the browser's localStorage. Data persists across sessions but is specific to each browser/device.

### Data Structure

- **Contacts**: name, title, companyId, email, phone, notes
- **Companies**: name, market, industry, website, notes
- **Deals**: companyId, value, stage, closeDate, product, owner, notes
- **Activities**: type, notes, contactId/dealId, createdAt

## CSV Import Format

### Contacts CSV
```csv
name,title,email,phone,notes
John Smith,Sales Manager,john@example.com,555-1234,Key decision maker
```

### Deals CSV
```csv
company,value,stage,product,close_date,owner
Acme Corp,50000,Proposal,TopLine,2024-06-30,Jane Doe
```

## Tech Stack

- React 19
- React Router 7
- Vite 7
- Lucide React (icons)
- localStorage (persistence)

## License

MIT

---

Powered by **Futuri**
