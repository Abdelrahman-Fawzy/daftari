import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Old links look like "#prayer"; the router uses "#/prayer".
if (/^#[a-z]/.test(location.hash)) history.replaceState(null, '', '#/' + location.hash.slice(1));

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
