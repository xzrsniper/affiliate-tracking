import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { SiteTextEditProvider } from './context/SiteTextEditContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import SiteTextEditOverlay from './components/SiteTextEditOverlay.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NoIndex from './components/NoIndex.jsx';
const Home = lazy(() => import('./pages/Home.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const Success = lazy(() => import('./pages/Success.jsx'));
const Setup = lazy(() => import('./pages/Setup.jsx'));
const UtmBuilder = lazy(() => import('./pages/UtmBuilder.jsx'));
const LinkShortener = lazy(() => import('./pages/LinkShortener.jsx'));
const Chats = lazy(() => import('./pages/Chats.jsx'));
const PublicReport = lazy(() => import('./pages/PublicReport.jsx'));
const Guide = lazy(() => import('./pages/Guide.jsx'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail.jsx'));
const ConfirmPasswordChange = lazy(() => import('./pages/ConfirmPasswordChange.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const HomeNew = lazy(() => import('./pages/HomeNew.jsx'));
const HomePreview = lazy(() => import('./pages/HomePreview.jsx'));
const HomePreview4 = lazy(() => import('./pages/HomePreview4.jsx'));
const HomePreview5 = lazy(() => import('./pages/HomePreview5.jsx'));
const HomePreview5A = lazy(() => import('./pages/HomePreview5A.jsx'));
const HomePreview5B = lazy(() => import('./pages/HomePreview5B.jsx'));
const HomePreview5C = lazy(() => import('./pages/HomePreview5C.jsx'));
const HomePreview6 = lazy(() => import('./pages/HomePreview6.jsx'));
const ArtDirection = lazy(() => import('./pages/ArtDirection.jsx'));
const ConsoleCode = lazy(() => import('./pages/ConsoleCode.jsx'));
const Blog = lazy(() => import('./pages/Blog.jsx'));
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const Refund = lazy(() => import('./pages/Refund.jsx'));
const DataDeletion = lazy(() => import('./pages/DataDeletion.jsx'));
const TrackingOutboundRedirect = lazy(() => import('./pages/TrackingOutboundRedirect.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const DashboardPreview = lazy(() => import('./pages/DashboardPreview.jsx'));
const AdminPreview = lazy(() => import('./pages/AdminPreview.jsx'));

// Component to redirect pixel.js to API endpoint
function PixelJsRedirect() {
  const location = useLocation();
  const queryString = location.search || '';
  
  useEffect(() => {
    window.location.replace(`/api/track/pixel.js${queryString}`);
  }, [queryString]);
  
  return null;
}

function AppRoutes() {
  const { t } = useTranslation();
  let user = null;
  let loading = true;
  let authenticated = false;

  try {
    const auth = useAuth();
    user = auth?.user || null;
    loading = auth?.loading !== undefined ? auth.loading : false;
    authenticated = !!user;
  } catch (error) {
    console.error('❌ Error in AppRoutes:', error);
    loading = false;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-500">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="text-slate-500">{t('common.loading')}</div>
        </div>
      }
    >
      <main id="main-content">
        <Routes>
          {/* Route for pixel.js - redirects to API endpoint */}
          <Route
            path="/pixel.js"
            element={<PixelJsRedirect />}
          />
          {/* Short tracking URLs: Nginx often serves SPA here; bounce to /api/links/go for real 302 */}
          <Route path="/r/:code" element={<TrackingOutboundRedirect />} />
          <Route path="/track/:code" element={<TrackingOutboundRedirect />} />
          <Route
            path="/"
            element={<Home />}
          />
          <Route
            path="/guide"
            element={<Guide />}
          />
          <Route
            path="/blog"
            element={<Blog />}
          />
          <Route
            path="/blog/:slug"
            element={<BlogPost />}
          />
          <Route
            path="/terms"
            element={<Terms />}
          />
          <Route
            path="/privacy"
            element={<Privacy />}
          />
          <Route
            path="/refund"
            element={<Refund />}
          />
          <Route
            path="/data-deletion"
            element={<DataDeletion />}
          />
          <Route
            path="/report/:token"
            element={<NoIndex><PublicReport /></NoIndex>}
          />
          <Route
            path="/home-new"
            element={<NoIndex><HomeNew /></NoIndex>}
          />
          <Route
            path="/home-preview/art-direction"
            element={<NoIndex><ArtDirection /></NoIndex>}
          />
          <Route
            path="/home-preview/4"
            element={<NoIndex><HomePreview4 /></NoIndex>}
          />
          <Route
            path="/home-preview/5/a"
            element={<NoIndex><HomePreview5A /></NoIndex>}
          />
          <Route
            path="/home-preview/5/b"
            element={<NoIndex><HomePreview5B /></NoIndex>}
          />
          <Route
            path="/home-preview/5/c"
            element={<NoIndex><HomePreview5C /></NoIndex>}
          />
          <Route
            path="/home-preview/6"
            element={<NoIndex><HomePreview6 /></NoIndex>}
          />
          <Route
            path="/home-preview/5"
            element={<NoIndex><HomePreview5 /></NoIndex>}
          />
          <Route
            path="/home-preview/:variant"
            element={<NoIndex><HomePreview /></NoIndex>}
          />
          {/* Phase 8.0 — internal app redesign previews (not applied) */}
          <Route
            path="/app-preview/dashboard"
            element={<NoIndex><DashboardPreview /></NoIndex>}
          />
          <Route
            path="/app-preview/admin"
            element={<NoIndex><AdminPreview /></NoIndex>}
          />
          <Route
            path="/login"
            element={authenticated ? <Navigate to="/dashboard" replace /> : <NoIndex><Login /></NoIndex>}
          />
          <Route
            path="/verify-email"
            element={authenticated ? <Navigate to="/dashboard" replace /> : <NoIndex><VerifyEmail /></NoIndex>}
          />
          <Route
            path="/confirm-password-change"
            element={<NoIndex><ConfirmPasswordChange /></NoIndex>}
          />
          <Route
            path="/reset-password"
            element={<NoIndex><ResetPassword /></NoIndex>}
          />
          <Route
            path="/dashboard"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/admin"
            element={
              <NoIndex>
                <ProtectedRoute requireAdmin={true}>
                  <Admin />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/settings"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/setup"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <Setup />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/utm-builder"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <UtmBuilder />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/link-shortener"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <LinkShortener />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/chats"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <Chats />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/console-code"
            element={
              <NoIndex>
                <ProtectedRoute>
                  <ConsoleCode />
                </ProtectedRoute>
              </NoIndex>
            }
          />
          <Route
            path="/success"
            element={<NoIndex><Success /></NoIndex>}
          />
          <Route path="*" element={<NoIndex><NotFound /></NoIndex>} />
        </Routes>
      </main>
    </Suspense>
  );
}

function App() {
  console.log('🔧 App component rendering...');
  
  try {
    return (
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <SiteTextEditProvider>
              <AppRoutes />
              <SiteTextEditOverlay />
            </SiteTextEditProvider>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    );
  } catch (error) {
    console.error('❌ Error in App component:', error);
    return (
      <div style={{ padding: '20px', background: '#fee', color: '#c00' }}>
        <h1>Error in App</h1>
        <p>{error.message}</p>
        <pre>{error.stack}</pre>
      </div>
    );
  }
}

export default App;