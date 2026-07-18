import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import App from './App';

const LearnLanding = lazy(() => import('./pages/LearnLanding'));
const GitStory = lazy(() => import('./pages/GitStory'));
const GitInternals = lazy(() => import('./pages/GitInternals'));
const CommandPage = lazy(() => import('./pages/CommandPage'));

function LoadingFallback() {
  return (
    <div className="learn-loading">
      <div className="learn-loading-spinner" />
      <p>Loading…</p>
    </div>
  );
}

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route
          path="/learn"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <LearnLanding />
            </Suspense>
          }
        />
        <Route
          path="/learn/gits-story"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <GitStory />
            </Suspense>
          }
        />
        <Route
          path="/learn/internals"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <GitInternals />
            </Suspense>
          }
        />
        <Route
          path="/learn/:slug"
          element={
            <Suspense fallback={<LoadingFallback />}>
              <CommandPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
