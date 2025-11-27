// Script to help identify PostgreSQL syntax that needs MySQL conversion
// Run: node scripts/update-mysql-syntax.js

const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, '../app/api');

function findPostgresSyntax(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  const issues = [];
  
  for (const file of files) {
    const filePath = path.join(dir, file.name);
    
    if (file.isDirectory()) {
      issues.push(...findPostgresSyntax(filePath));
    } else if (file.name.endsWith('.ts')) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Check for PostgreSQL syntax
      if (content.includes('$1') || content.includes('$2') || content.includes('RETURNING')) {
        issues.push({
          file: filePath,
          hasDollarParams: /\$[0-9]+/.test(content),
          hasReturning: content.includes('RETURNING'),
        });
      }
    }
  }
  
  return issues;
}

const issues = findPostgresSyntax(apiDir);
console.log('Files with PostgreSQL syntax:');
issues.forEach(issue => {
  console.log(`\n${issue.file}`);
  if (issue.hasDollarParams) console.log('  - Has $1, $2, etc. parameters');
  if (issue.hasReturning) console.log('  - Has RETURNING clause');
});

