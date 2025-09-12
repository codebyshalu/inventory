const express = require('express');
const path = require('path');
const app = express();
const port = 4200;

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist/inventory-frontend')));

// Handle Angular routing - serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/inventory-frontend/index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Frontend server running on http://localhost:${port}`);
  console.log('Serving Angular application with SPA routing support');
});
