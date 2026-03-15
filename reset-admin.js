import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const db = new Database('localbiz.db');

const users = db.prepare('SELECT * FROM users WHERE role = ?').all('admin');
console.log('Admin users:', users.map(u => u.email));

if (users.length > 0) {
  const newPassword = 'adminpassword123';
  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password = ? WHERE role = ?').run(hashedPassword, 'admin');
  console.log('Password reset to: adminpassword123');
} else {
  console.log('No admin users found.');
}
