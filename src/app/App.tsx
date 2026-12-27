import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/AppProviders';
import { router } from '@/app/router';
import { PwaPrompt } from '@/app/PwaPrompt';

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <PwaPrompt />
    </AppProviders>
  );
}

export default App;
