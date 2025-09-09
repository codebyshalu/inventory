import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

platformBrowserDynamic().bootstrapModule(AppModule, {
  ngZone: 'zone.js'
})
.then(() => {
  console.log('Angular application started successfully');
})
.catch(err => {
  console.error('Error starting Angular application:', err);
  // Display error on page for debugging
  document.body.innerHTML = `
    <div style="padding: 20px; background: #ffebee; border: 2px solid #f44336; margin: 20px; border-radius: 8px;">
      <h2 style="color: #d32f2f; margin: 0 0 10px 0;">❌ Angular Application Failed to Start</h2>
      <p style="margin: 5px 0; color: #424242;"><strong>Error:</strong> ${err.message}</p>
      <p style="margin: 5px 0; color: #424242;">Please check the browser console for more details.</p>
    </div>
  `;
});
