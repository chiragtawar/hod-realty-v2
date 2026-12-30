import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { ThemeProvider } from './shared/theme/ThemeProvider';
import { OfflineSyncProvider } from './shared/offline/OfflineSyncProvider';
import { PwaUpdateProvider } from './shared/pwa/PwaUpdateProvider';
import { applyThemeToDocument, loadCachedTheme } from './shared/theme/themes';
import './index.css';

// Apply cached theme synchronously before first render to prevent flicker
const cached = loadCachedTheme();
applyThemeToDocument(cached.themeKey, cached.appearanceMode);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <PwaUpdateProvider>
          <OfflineSyncProvider>
            <App />
          </OfflineSyncProvider>
        </PwaUpdateProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
