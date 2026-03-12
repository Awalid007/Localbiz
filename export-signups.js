import Database from 'better-sqlite3';
import fs from 'fs';

const db = new Database('localbiz.db');

console.log('Exporting sign-up data...');

// 1. Export Access Requests (People who filled out the form on the landing page)
const requests = db.prepare('SELECT * FROM access_requests ORDER BY created_at DESC').all();

let csvContent = 'Type,Name,Email,Business Name,Message,Status,Date\n';

requests.forEach((req) => {
  const date = new Date(req.created_at * 1000).toLocaleString();
  // Escape quotes and wrap in quotes to handle commas in text
  const name = `"${(req.name || '').replace(/"/g, '""')}"`;
  const email = `"${(req.email || '').replace(/"/g, '""')}"`;
  const business = `"${(req.business_name || '').replace(/"/g, '""')}"`;
  const message = `"${(req.message || '').replace(/"/g, '""')}"`;
  const status = `"${(req.status || '').replace(/"/g, '""')}"`;
  const dateStr = `"${date}"`;
  
  csvContent += `Landing Page Form,${name},${email},${business},${message},${status},${dateStr}\n`;
});

// 2. Export Registered Users (People who actually created an account)
const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();

users.forEach((user) => {
  const date = new Date(user.created_at * 1000).toLocaleString();
  const email = `"${(user.email || '').replace(/"/g, '""')}"`;
  const role = `"${(user.role || '').replace(/"/g, '""')}"`;
  const dateStr = `"${date}"`;
  
  csvContent += `Registered Account,N/A,${email},N/A,N/A,${role},${dateStr}\n`;
});

fs.writeFileSync('signups_export.csv', csvContent);
console.log('Successfully exported to signups_export.csv!');
