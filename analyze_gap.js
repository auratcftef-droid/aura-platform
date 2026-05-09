const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BACKEND_ROUTES_DIR = './backend/src/interfaces/http/routes';
const FRONTEND_DIRS = ['./admin-app/src', './student-app/src'];
const APP_TS = './backend/src/server.ts';

// Extract base paths from server.ts
const serverContent = fs.readFileSync(APP_TS, 'utf-8');
const appUseRegex = /app\.use\(['"`](.*?)['"`],\s*(\w+)/g;
let match;
const basePaths = {}; // routerName -> basePath
while ((match = appUseRegex.exec(serverContent)) !== null) {
    basePaths[match[2]] = match[1];
}

// Map files to router exports
const fileToRouterNameRegex = /export \{ [^}]* as (\w+) \}/;

const results = [];

fs.readdirSync(BACKEND_ROUTES_DIR).forEach(file => {
    if (!file.endsWith('.ts')) return;
    const filePath = path.join(BACKEND_ROUTES_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');

    // get router export name
    const exportMatch = fileToRouterNameRegex.exec(content);
    let routerName = null;
    if (exportMatch) routerName = exportMatch[1];

    // if no explicit named export, try to guess or use empty string (sometimes it's 'router')

    const basePath = basePaths[routerName] || '';

    // Find endpoints
    const routeRegex = /router\.(get|post|put|delete|patch)\(['"`](.*?)['"`]/g;
    let routeMatch;
    while ((routeMatch = routeRegex.exec(content)) !== null) {
        const method = routeMatch[1].toUpperCase();
        const subPath = routeMatch[2];

        // Construct full path
        let fullPath = `${basePath}${subPath}`.replace(/\/+/g, '/').replace(/\/$/, '') || '/';

        // Check if path is used in frontend
        // We will look for substrings. To handle paths with params like /api/users/:id, we can search for the base part
        const searchPart = fullPath.split('/:')[0];

        let isUsed = false;
        let usedIn = [];

        for (const feDir of FRONTEND_DIRS) {
            try {
                // use grep to search
                const cmd = `grep -F "${searchPart}" -r ${feDir} --include="*.ts" --include="*.tsx"`;
                execSync(cmd, { stdio: 'pipe' });
                usedIn.push(feDir.includes('admin') ? 'Admin' : 'Student');
                isUsed = true;
            } catch (e) {
                // grep returns non-zero if not found
            }
        }

        results.push({
            file,
            method,
            path: fullPath,
            searchPart,
            isUsed,
            usedIn: usedIn.join(', ')
        });
    }
});

let missing = results.filter(r => !r.isUsed);
console.log(`Total Endpoints: ${results.length}`);
console.log(`Unmatched Endpoints: ${missing.length}\n`);

// Group missing by file
const grouped = {};
missing.forEach(m => {
    if (!grouped[m.file]) grouped[m.file] = [];
    grouped[m.file].push(`  ${m.method.padEnd(6)} ${m.path}`);
});

for (const [file, endpoints] of Object.entries(grouped)) {
    console.log(`\n📄 ${file}`);
    endpoints.forEach(e => console.log(e));
}
