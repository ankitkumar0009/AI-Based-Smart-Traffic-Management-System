const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'frontend', 'src');

function walkDir(d) {
    fs.readdirSync(d).forEach(file => {
        const fullPath = path.join(d, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.jsx')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            // Replace 'http://localhost:5000/api...' with `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api...`
            content = content.replace(/'http:\/\/localhost:5000/g, "`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`");
            // Also handle backticks
            content = content.replace(/`http:\/\/localhost:5000/g, "`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}`");
            if (content !== original) {
                fs.writeFileSync(fullPath, content);
                console.log('Updated:', fullPath);
            }
        }
    });
}

walkDir(dir);
console.log('Done.');
