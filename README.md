SpendWise – Personal Finance Tracker

SpendWise is a responsive personal finance tracking web application built using HTML, CSS and vanilla JavaScript.

It helps users record their income and expenses, manage monthly budgets and understand their spending habits through visual analytics.

🌐 Live Demo: https://spendwise-a40w.netlify.app

Features

- Financial Overview: View monthly income, expenses and remaining balance.
- Transaction Management: Add, edit, delete and manage income and expenses.
- Budget Management: Set monthly spending limits for different categories.
- Analytics: Understand spending patterns through charts and summaries.
- Transaction History: Search, filter and sort financial records.
- CSV Export: Export filtered transaction history.
- Responsive Design: Use the application on different screen sizes.
- Light and Dark Themes: Switch between display themes.
- Sample Data: Explore the application using sample transactions.

Technologies Used

- HTML5 – Application structure.
- CSS3 – Styling and responsive design.
- JavaScript – Application logic and functionality.
- Chart.js – Data visualization.
- Browser Local Storage – Saving financial data locally.

Screenshots

Add screenshots of your application here.

Suggested screenshots:

- Dashboard / Overview
- Transaction History
- Budget Management
- Analytics

Getting Started

Run Locally

1. Clone or download this repository.
2. Keep the original folder structure intact.
3. Open the project folder in VS Code.
4. Open "index.html" in a modern browser.

You can also use a local static web server for consistent browser storage behaviour.

No build step is required.

Project Structure

SpendWise/
│
├── index.html
├── assets/
│   └── favicon.svg
│
├── css/
│   └── style.css
│
├── js/
│   ├── storage.js
│   ├── transactions.js
│   ├── dashboard.js
│   ├── charts.js
│   └── app.js
│
└── tests/
    └── finance.test.cjs

Data Storage and Limitations

- Financial data is stored in the current browser using Local Storage.
- Data is not synchronized across different browsers or devices.
- Clearing browser storage or using the application's clear-data feature can remove saved financial records.
- Chart.js is loaded from jsDelivr when available. Without it, chart panels display a scrollable list of values.
- CSV import is not currently supported.

Testing

With Node.js installed, run the following command from the project folder:

node --test tests/finance.test.cjs

Future Improvements

- User registration and authentication.
- Cloud database integration.
- Data synchronization across devices.
- Advanced financial reports.
- Automated budget reminders.
- Mobile application support.

Deployment

The application is deployed using Netlify and its source code is maintained on GitHub.

Developer

Developed as a personal web development project to explore frontend development, JavaScript application logic, browser storage, testing and deployment.
