
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AccountProvider } from "./contexts/AccountContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import DashboardLayout from "./components/DashboardLayout";
import MobileBottomNav from "./components/MobileBottomNav";
import FloatingAISupportButton from "./components/FloatingAISupportButton";
import React, { Suspense } from "react";

// Lazy-loaded pages
const Index = React.lazy(() => import("./pages/Index"));
const Auth = React.lazy(() => import("./pages/Auth"));
const Pricing = React.lazy(() => import("./pages/Pricing"));
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
const Releases = React.lazy(() => import("./pages/Releases"));
const ReleaseMetadataCompletion = React.lazy(() => import("./pages/ReleaseMetadataCompletion"));
const Analytics = React.lazy(() => import("./pages/Analytics"));
const HelpCenter = React.lazy(() => import("./pages/HelpCenter"));
const Team = React.lazy(() => import("./pages/Team"));
const TeamGuide = React.lazy(() => import("./pages/TeamGuide"));
const AcceptInvitation = React.lazy(() => import("./pages/AcceptInvitation"));
const ReleaseDetails = React.lazy(() => import("./pages/ReleaseDetails"));
const ReleaseForm = React.lazy(() => import("./pages/ReleaseForm"));
const Earnings = React.lazy(() => import("./pages/Earnings"));
const Settings = React.lazy(() => import("./pages/Settings"));
const AdminDashboard = React.lazy(() => import("./pages/AdminDashboard"));
const AdminDistribution = React.lazy(() => import("./pages/AdminDistribution"));
const AdminReleaseMetadataQueue = React.lazy(() => import("./pages/AdminReleaseMetadataQueue"));
const AdminFinance = React.lazy(() => import("./pages/AdminFinance"));
const DownloadApp = React.lazy(() => import("./pages/DownloadApp"));
const AdminAppReleases = React.lazy(() => import("./pages/AdminAppReleases"));

const About = React.lazy(() => import("./pages/About"));
const Services = React.lazy(() => import("./pages/Services"));
const Artists = React.lazy(() => import("./pages/Artists"));
const Labels = React.lazy(() => import("./pages/Labels"));
const Distribution = React.lazy(() => import("./pages/Distribution"));
const BlogPost = React.lazy(() => import("./pages/BlogPost"));
const Resources = React.lazy(() => import("./pages/Resources"));
const Blog = React.lazy(() => import("./pages/Blog"));
const Contact = React.lazy(() => import("./pages/Contact"));
const FAQ = React.lazy(() => import("./pages/FAQ"));
const Partners = React.lazy(() => import("./pages/Partners"));
const TermsOfService = React.lazy(() => import("./pages/TermsOfService"));
const PrivacyPolicy = React.lazy(() => import("./pages/PrivacyPolicy"));
const Cookies = React.lazy(() => import("./pages/Cookies"));
const Copyright = React.lazy(() => import("./pages/Copyright"));
const NotFound = React.lazy(() => import("./pages/NotFound"));
const ConfirmSubscription = React.lazy(() => import("./pages/ConfirmSubscription"));
const PasswordReset = React.lazy(() => import("./pages/PasswordReset"));
const LoginReported = React.lazy(() => import("./pages/LoginReported"));
const LoginSecurityIncidents = React.lazy(() => import("./pages/LoginSecurityIncidents"));
const ResetPassword = React.lazy(() => import("./pages/ResetPassword"));
const MarketingGuide = React.lazy(() => import("./pages/resources/MarketingGuide"));
const Support = React.lazy(() => import("./pages/Support"));
const AISupport = React.lazy(() => import("./pages/AISupport"));
const Transactions = React.lazy(() => import("./pages/Transactions"));
const ArtistRoyaltySplits = React.lazy(() => import("./pages/ArtistRoyaltySplits"));
const ArtistHub = React.lazy(() => import("./pages/ArtistHub"));
const Achievements = React.lazy(() => import("./pages/Achievements"));
const Wrapped = React.lazy(() => import("./pages/Wrapped"));

const AcceptSplit = React.lazy(() => import("./pages/AcceptSplit"));
const PaymentCallback = React.lazy(() => import("./pages/PaymentCallback"));
const PaymentHistory = React.lazy(() => import("./pages/PaymentHistory"));
const Billing = React.lazy(() => import("./pages/Billing"));
const OAuthConsent = React.lazy(() => import("./pages/OAuthConsent"));
const CollectiveApply = React.lazy(() => import("./pages/CollectiveApply"));
const CollectiveCenter = React.lazy(() => import("./pages/CollectiveCenter"));
const CollectiveMemberProfile = React.lazy(() => import("./pages/CollectiveMemberProfile"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
  </div>
);

// Keep a floating-widget render failure from unmounting the dashboard.
type FloatingSupportBoundaryState = { hasError: boolean };
class FloatingSupportErrorBoundary extends React.Component<{ children: React.ReactNode }, FloatingSupportBoundaryState> {
  state: FloatingSupportBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FloatingSupportBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Floating AI Support failed to render:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <a
          href="/support"
          className="fixed bottom-6 right-6 z-[60] rounded-full border bg-background px-4 py-3 text-sm font-semibold shadow-xl"
          aria-label="Open Support because AI Support is unavailable"
        >
          AI Support unavailable · Open Support
        </a>
      );
    }

    return this.props.children;
  }
}

// Keep account, callback and authenticated application routes out of search results.
const SearchRobotsMeta = () => {
  const { pathname } = useLocation();
  const privateRoutePrefixes = [
    "/auth", "/password-reset", "/reset-password", "/confirm-subscription",
    "/login-reported", "/accept-split", "/team/accept-invitation",
    "/.lovable/oauth/consent", "/payment", "/dashboard", "/releases",
    "/release-metadata-completion", "/release-form", "/analytics", "/earnings",
    "/settings", "/help", "/team", "/support", "/ai-support", "/transactions",
    "/royalty-splits", "/artist-hub", "/achievements", "/wrapped",
    "/collective/center", "/billing", "/admin",
  ];
  const shouldNoindex = privateRoutePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  return shouldNoindex ? (
    <Helmet>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  ) : null;
};

// Wrapper for dashboard pages
const DashboardPage = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>
    <DashboardLayout>{children}</DashboardLayout>
  </ProtectedRoute>
);

const AdminPage = ({ children }: { children: React.ReactNode }) => (
  <AdminProtectedRoute>
    <DashboardLayout>{children}</DashboardLayout>
  </AdminProtectedRoute>
);

const AppContent = () => {
  const { user } = useAuth();

  return (
    <Suspense fallback={<PageLoader />}>
      <SearchRobotsMeta />
      <Routes>
        {/* Public routes — redirect to dashboard if logged in */}
        <Route path="/" element={<PublicRoute><Index /></PublicRoute>} />
        <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />

        {/* Public marketing pages — always accessible */}
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/download-app" element={<DownloadApp />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/resources/marketing-guide" element={<MarketingGuide />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/artists" element={<Artists />} />
        <Route path="/labels" element={<Labels />} />
        <Route path="/distribution" element={<Distribution />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/copyright" element={<Copyright />} />
        <Route path="/password-reset" element={<PasswordReset />} />
        <Route path="/login-reported" element={<LoginReported />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/confirm-subscription" element={<ConfirmSubscription />} />
        <Route path="/accept-split" element={<AcceptSplit />} />
        <Route path="/collective" element={<CollectiveApply />} />
        <Route path="/collective/member/:handle" element={<CollectiveMemberProfile />} />
        <Route path="/payment/callback" element={<PaymentCallback />} />
        <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

        {/* Protected dashboard routes — wrapped in DashboardLayout */}
        <Route path="/dashboard" element={<DashboardPage><Dashboard /></DashboardPage>} />
        <Route path="/releases" element={<DashboardPage><Releases /></DashboardPage>} />
        <Route path="/release-metadata-completion" element={<DashboardPage><ReleaseMetadataCompletion /></DashboardPage>} />
        <Route path="/releases/:id" element={<DashboardPage><ReleaseDetails /></DashboardPage>} />
        <Route path="/release-form" element={<DashboardPage><ReleaseForm /></DashboardPage>} />
        <Route path="/analytics" element={<DashboardPage><Analytics /></DashboardPage>} />
        <Route path="/earnings" element={<DashboardPage><Earnings /></DashboardPage>} />
        <Route path="/settings" element={<DashboardPage><Settings /></DashboardPage>} />
        <Route path="/help" element={<DashboardPage><HelpCenter /></DashboardPage>} />
        <Route path="/team" element={<DashboardPage><Team /></DashboardPage>} />
        <Route path="/team/guide" element={<DashboardPage><TeamGuide /></DashboardPage>} />
        <Route path="/team/accept-invitation" element={<AcceptInvitation />} />
        <Route path="/support" element={<DashboardPage><Support /></DashboardPage>} />
        <Route path="/ai-support" element={<DashboardPage><AISupport /></DashboardPage>} />
        <Route path="/transactions" element={<DashboardPage><Transactions /></DashboardPage>} />
        <Route path="/royalty-splits" element={<DashboardPage><ArtistRoyaltySplits /></DashboardPage>} />
        <Route path="/artist-hub" element={<DashboardPage><ArtistHub /></DashboardPage>} />
        <Route path="/achievements" element={<DashboardPage><Achievements /></DashboardPage>} />
        <Route path="/wrapped" element={<DashboardPage><Wrapped /></DashboardPage>} />
        <Route path="/collective/center" element={<DashboardPage><CollectiveCenter /></DashboardPage>} />

        <Route path="/settings/payments" element={<DashboardPage><PaymentHistory /></DashboardPage>} />
        <Route path="/billing" element={<DashboardPage><Billing /></DashboardPage>} />
        <Route path="/admin" element={<AdminPage><AdminDashboard /></AdminPage>} />
        <Route path="/admin/app-releases" element={<AdminPage><AdminAppReleases /></AdminPage>} />
        <Route path="/admin/security-incidents" element={<AdminPage><LoginSecurityIncidents /></AdminPage>} />
        <Route path="/admin/distribution" element={<AdminPage><AdminDistribution /></AdminPage>} />
        <Route path="/admin/release-metadata" element={<AdminPage><AdminReleaseMetadataQueue /></AdminPage>} />
        <Route path="/admin/distribution/*" element={<AdminPage><AdminDistribution /></AdminPage>} />
        <Route path="/admin/finance" element={<AdminPage><AdminFinance /></AdminPage>} />
        <Route path="/admin/finance/*" element={<AdminPage><AdminFinance /></AdminPage>} />


        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Bottom nav only for mobile dashboard */}
      <MobileBottomNav />
      <FloatingSupportErrorBoundary><FloatingAISupportButton /></FloatingSupportErrorBoundary>
    </Suspense>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <AccountProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppContent />
              </BrowserRouter>
              <VercelAnalytics />
              <SpeedInsights />
            </TooltipProvider>
          </AccountProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
