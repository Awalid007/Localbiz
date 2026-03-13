import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

// Replace import
content = content.replace(
  "import db, { initDB } from './src/db/schema.js';",
  "import { db, initDB } from './src/db/index.js';"
);

// Replace db.prepare(sql).get(params) -> await db.get(sql, params)
content = content.replace(/db\.prepare\((.*?)\)\.get\((.*?)\)/g, 'await db.get($1, $2)');
// Replace db.prepare(sql).get() -> await db.get(sql)
content = content.replace(/db\.prepare\((.*?)\)\.get\(\)/g, 'await db.get($1)');

// Replace db.prepare(sql).all(params) -> await db.all(sql, params)
content = content.replace(/db\.prepare\((.*?)\)\.all\((.*?)\)/g, 'await db.all($1, $2)');
// Replace db.prepare(sql).all() -> await db.all(sql)
content = content.replace(/db\.prepare\((.*?)\)\.all\(\)/g, 'await db.all($1)');

// Replace db.prepare(sql).run(params) -> await db.run(sql, params)
content = content.replace(/db\.prepare\((.*?)\)\.run\((.*?)\)/g, 'await db.run($1, $2)');
// Replace db.prepare(sql).run() -> await db.run(sql)
content = content.replace(/db\.prepare\((.*?)\)\.run\(\)/g, 'await db.run($1)');

// Add async to route handlers
content = content.replace(/app\.post\("(.*?)", \(req, res\) => {/g, 'app.post("$1", async (req, res) => {');
content = content.replace(/app\.post\("(.*?)", authenticate, \(req: any, res\) => {/g, 'app.post("$1", authenticate, async (req: any, res) => {');
content = content.replace(/app\.post\("(.*?)", authenticate, isAdmin, \(req, res\) => {/g, 'app.post("$1", authenticate, isAdmin, async (req, res) => {');

content = content.replace(/app\.get\("(.*?)", \(req, res\) => {/g, 'app.get("$1", async (req, res) => {');
content = content.replace(/app\.get\("(.*?)", authenticate, \(req: any, res\) => {/g, 'app.get("$1", authenticate, async (req: any, res) => {');
content = content.replace(/app\.get\("(.*?)", authenticate, isAdmin, \(req, res\) => {/g, 'app.get("$1", authenticate, isAdmin, async (req, res) => {');

content = content.replace(/app\.delete\("(.*?)", authenticate, \(req: any, res\) => {/g, 'app.delete("$1", authenticate, async (req: any, res) => {');
content = content.replace(/app\.delete\("(.*?)", authenticate, isAdmin, \(req, res\) => {/g, 'app.delete("$1", authenticate, isAdmin, async (req, res) => {');

content = content.replace(/app\.patch\("(.*?)", authenticate, \(req: any, res\) => {/g, 'app.patch("$1", authenticate, async (req: any, res) => {');

// Fix initDB() call
content = content.replace(/initDB\(\);/g, 'await initDB();');

fs.writeFileSync('server.ts', content);
console.log('Done!');
