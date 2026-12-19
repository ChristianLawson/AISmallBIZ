import { ErrorBoundary, RouteErrorFallback } from "@/components/ErrorBoundary";
import { Layout } from "@/components/Layout";
import SeoMeta from "@/components/SeoMeta";
import { Toaster } from "@/components/ui/sonner";
import { lazyWithIdentity } from "@/hooks/useAuth";
import Home from "@/pages/Home";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";

// Route-level code splitting: every non-home page is loaded on demand so the
// homepage never downloads code for unrelated routes. Home stays eager so the
// first paint is not gated on a dynamic import.
const AIJobGuidesHub = lazy(() => import("@/pages/AIJobGuidesHub"));
const AISearchPrepPage = lazy(() => import("@/pages/AISearchPrepPage"));
const AITrainingPage = lazy(() => import("@/pages/AITrainingPage"));
const About = lazy(() => import("@/pages/About"));
// Pages that (transitively) call `useActor` use lazyWithIdentity so their chunk
// only loads once the deferred InternetIdentityProvider subtree is mounted.
const Admin = lazyWithIdentity(() => import("@/pages/Admin"));
const AskAQuestion = lazy(() => import("@/pages/AskAQuestion"));
const BakeryGuide = lazyWithIdentity(() => import("@/pages/BakeryGuide"));
const BoutiqueGuide = lazyWithIdentity(() => import("@/pages/BoutiqueGuide"));
const BrandingBestPractices = lazy(
  () => import("@/pages/BrandingBestPractices"),
);
const CleaningServiceGuide = lazyWithIdentity(
  () => import("@/pages/CleaningServiceGuide"),
);
const Contribute = lazyWithIdentity(() => import("@/pages/Contribute"));
const Dashboard = lazyWithIdentity(() => import("@/pages/Dashboard"));
const FAQ = lazy(() => import("@/pages/FAQ"));
const FitnessStudioGuide = lazyWithIdentity(
  () => import("@/pages/FitnessStudioGuide"),
);
const GuideDetail = lazyWithIdentity(() => import("@/pages/GuideDetail"));
const Guides = lazyWithIdentity(() => import("@/pages/Guides"));
const HiringPage = lazy(() => import("@/pages/HiringPage"));
const HomeServicesPage = lazy(() => import("@/pages/HomeServicesPage"));
const LearnPage = lazy(() => import("@/pages/LearnPage"));
const NYCCloudOutageTracker = lazyWithIdentity(
  () => import("@/pages/NYCCloudOutageTracker"),
);
const NYCDeliGuide = lazyWithIdentity(() => import("@/pages/NYCDeliGuide"));
const NYCRestaurantGuide = lazyWithIdentity(
  () => import("@/pages/NYCRestaurantGuide"),
);
const NYCRetailGuide = lazyWithIdentity(() => import("@/pages/NYCRetailGuide"));
const NYCSalonGuide = lazyWithIdentity(() => import("@/pages/NYCSalonGuide"));
const NycResourcesPage = lazyWithIdentity(
  () => import("@/pages/NycResourcesPage"),
);
const Onboarding = lazyWithIdentity(() => import("@/pages/Onboarding"));
const OnlineSchoolingPage = lazy(() => import("@/pages/OnlineSchoolingPage"));
const OnlineServicesGuide = lazyWithIdentity(
  () => import("@/pages/OnlineServicesGuide"),
);
const PersonasPage = lazy(() => import("@/pages/PersonasPage"));
const PizzaShopGuide = lazyWithIdentity(() => import("@/pages/PizzaShopGuide"));
const PoolHallGuide = lazyWithIdentity(() => import("@/pages/PoolHallGuide"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const SecurityGuide = lazy(() => import("@/pages/SecurityGuide"));
const SocialMediaGuide = lazy(() => import("@/pages/SocialMediaGuide"));
const StartHerePage = lazy(() => import("@/pages/StartHerePage"));
const StartYourBusinessGuide = lazy(
  () => import("@/pages/StartYourBusinessGuide"),
);
const TafferAdvice = lazy(() => import("@/pages/TafferAdvice"));
const TermsOfUse = lazy(() => import("@/pages/TermsOfUse"));
const UXScenarios = lazy(() => import("@/pages/UXScenarios"));
const AccountantsGuide = lazy(
  () => import("@/pages/ai-job-guides/AccountantsGuide"),
);
const ContractorsGuide = lazy(
  () => import("@/pages/ai-job-guides/ContractorsGuide"),
);
const DentistsGuide = lazy(() => import("@/pages/ai-job-guides/DentistsGuide"));
const InsuranceAgentsGuide = lazy(
  () => import("@/pages/ai-job-guides/InsuranceAgentsGuide"),
);
const LawFirmsGuide = lazy(() => import("@/pages/ai-job-guides/LawFirmsGuide"));
const PlumbersGuide = lazy(() => import("@/pages/ai-job-guides/PlumbersGuide"));
const RealEstateGuide = lazy(
  () => import("@/pages/ai-job-guides/RealEstateGuide"),
);
const RestaurantsGuide = lazy(
  () => import("@/pages/ai-job-guides/RestaurantsGuide"),
);
const CanvaGuide = lazy(() => import("@/pages/tool-guides/CanvaGuide"));
const DocuSignGuide = lazy(() => import("@/pages/tool-guides/DocuSignGuide"));
const GoogleWorkspaceGuide = lazy(
  () => import("@/pages/tool-guides/GoogleWorkspaceGuide"),
);
const HubSpotGuide = lazy(() => import("@/pages/tool-guides/HubSpotGuide"));
const Microsoft365Guide = lazy(
  () => import("@/pages/tool-guides/Microsoft365Guide"),
);
const PayPalGuide = lazy(() => import("@/pages/tool-guides/PayPalGuide"));
const QuickBooksGuide = lazy(
  () => import("@/pages/tool-guides/QuickBooksGuide"),
);
const SlackGuide = lazy(() => import("@/pages/tool-guides/SlackGuide"));
const SquareGuide = lazy(() => import("@/pages/tool-guides/SquareGuide"));
const StripeGuide = lazy(() => import("@/pages/tool-guides/StripeGuide"));
const WorkflowDetailPage = lazy(
  () => import("@/pages/workflows/WorkflowDetailPage"),
);

/**
 * Lightweight route-loading placeholder shown while a lazy route chunk is
 * fetched. It mirrors the branded splash (amber mark on the app background) so
 * the transition reads as a continuation of the first paint rather than a blank
 * flash, and it reserves the full viewport so there is no layout shift.
 */
function RouteFallback() {
  return (
    <div
      data-ocid="loading_state"
      className="flex min-h-screen w-full flex-col items-center justify-center gap-5 bg-background px-6 text-center"
    >
      <div className="flex items-center gap-3">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M12 2C7.86 2 4.5 5.36 4.5 9.5C4.5 14.5 12 22 12 22C12 22 19.5 14.5 19.5 9.5C19.5 5.36 16.14 2 12 2Z"
            fill="currentColor"
            className="text-primary"
          />
          <circle cx="12" cy="9.5" r="3.2" className="fill-background" />
        </svg>
        <span className="font-display text-2xl font-bold tracking-tight text-foreground">
          AISmallBiz
        </span>
      </div>
      <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
        Loading free AI help for small businesses
      </p>
      <div
        className="h-1 w-[120px] overflow-hidden rounded-full bg-muted"
        aria-hidden="true"
      >
        <div className="h-full w-2/5 animate-pulse rounded-full bg-primary" />
      </div>
      <output className="sr-only">Loading page</output>
    </div>
  );
}

const rootRoute = createRootRoute({
  component: () => (
    <>
      <SeoMeta />
      <Outlet />
      <Toaster richColors position="bottom-right" />
    </>
  ),
});

const aiJobGuidesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides",
  component: AIJobGuidesHub,
});

const lawFirmsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/law-firms",
  component: LawFirmsGuide,
});

const realEstateGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/real-estate",
  component: RealEstateGuide,
});

const plumbersGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/plumbers",
  component: PlumbersGuide,
});

const restaurantsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/restaurants",
  component: RestaurantsGuide,
});

const accountantsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/accountants",
  component: AccountantsGuide,
});

const dentistsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/dentists",
  component: DentistsGuide,
});

const contractorsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/contractors",
  component: ContractorsGuide,
});

const insuranceAgentsGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-job-guides/insurance-agents",
  component: InsuranceAgentsGuide,
});

const aiTrainingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-training",
  component: AITrainingPage,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn",
  component: LearnPage,
});

const aiSearchPrepRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ai-search-prep",
  component: AISearchPrepPage,
});

const onlineSchoolingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/online-schooling",
  component: OnlineSchoolingPage,
});

const homeServicesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/home-services",
  component: HomeServicesPage,
});

const hiringRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/hiring",
  component: HiringPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <Layout>
      <Home />
    </Layout>
  ),
});

const guidesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/guides",
  component: Guides,
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    topic: string | undefined;
    businessType: string | undefined;
    keyword: string | undefined;
  } => ({
    topic: (search.topic as string | undefined) ?? undefined,
    businessType: (search.businessType as string | undefined) ?? undefined,
    keyword: (search.keyword as string | undefined) ?? undefined,
  }),
});

const guideDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/guides/$id",
  component: GuideDetail,
});

const workflowDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/workflows/$slug",
  component: WorkflowDetailPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: Dashboard,
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/onboarding",
  component: Onboarding,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: Admin,
});

const contributeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contribute",
  component: Contribute,
});

const faqRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/faq",
  component: FAQ,
});

const tafferAdviceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/taffer-advice",
  component: TafferAdvice,
});

const brandingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/branding",
  component: BrandingBestPractices,
});

const askAQuestionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ask-a-question",
  component: AskAQuestion,
});

const deliGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/deli-guide",
  component: NYCDeliGuide,
});

const retailGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/retail-guide",
  component: NYCRetailGuide,
});

const restaurantGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/restaurant-guide",
  component: NYCRestaurantGuide,
});

const onlineServicesGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/online-services-guide",
  component: OnlineServicesGuide,
});

const salonGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/salon-guide",
  component: NYCSalonGuide,
});

const poolHallGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pool-hall-guide",
  component: PoolHallGuide,
});

const pizzaShopGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pizza-shop-guide",
  component: PizzaShopGuide,
});
const fitnessStudioGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/fitness-studio-guide",
  component: FitnessStudioGuide,
});
const bakeryGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/bakery-guide",
  component: BakeryGuide,
});

const cleaningServiceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cleaning-service",
  component: CleaningServiceGuide,
});

const boutiqueGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/boutique-guide",
  component: BoutiqueGuide,
});

const startYourBusinessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/start-your-business",
  component: StartYourBusinessGuide,
});

const startHereRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/start-here",
  component: StartHerePage,
});

const uxScenariosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ux-scenarios",
  component: UXScenarios,
});

const personasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/personas",
  component: () => (
    <Layout>
      <PersonasPage />
    </Layout>
  ),
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: About,
});

const privacyPolicyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/privacy-policy",
  component: PrivacyPolicy,
});

const termsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/terms",
  component: TermsOfUse,
});

const socialMediaGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/social-media-guide",
  component: SocialMediaGuide,
});

const securityGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/security-guide",
  component: SecurityGuide,
});

const cloudOutageTrackerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cloud-outage-tracker",
  component: () => (
    <Layout>
      <NYCCloudOutageTracker />
    </Layout>
  ),
});

const cloudMonitoringRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cloud-monitoring",
  component: () => (
    <Layout>
      <NYCCloudOutageTracker />
    </Layout>
  ),
});

const nycResourcesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/nyc-resources",
  component: NycResourcesPage,
});

const quickBooksGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/quickbooks",
  component: QuickBooksGuide,
});

const payPalGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/paypal",
  component: PayPalGuide,
});

const hubSpotGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/hubspot",
  component: HubSpotGuide,
});

const canvaGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/canva",
  component: CanvaGuide,
});

const docuSignGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/docusign",
  component: DocuSignGuide,
});

const googleWorkspaceGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/google-workspace",
  component: GoogleWorkspaceGuide,
});

const microsoft365GuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/microsoft-365",
  component: Microsoft365Guide,
});

const slackGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/slack",
  component: SlackGuide,
});

const squareGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/square",
  component: SquareGuide,
});

const stripeGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tool-guides/stripe",
  component: StripeGuide,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  guidesRoute,
  guideDetailRoute,
  workflowDetailRoute,
  dashboardRoute,
  onboardingRoute,
  adminRoute,
  contributeRoute,
  faqRoute,
  tafferAdviceRoute,
  brandingRoute,
  askAQuestionRoute,
  deliGuideRoute,
  onlineServicesGuideRoute,
  salonGuideRoute,
  restaurantGuideRoute,
  retailGuideRoute,
  poolHallGuideRoute,
  pizzaShopGuideRoute,
  fitnessStudioGuideRoute,
  bakeryGuideRoute,
  cleaningServiceRoute,
  boutiqueGuideRoute,
  startYourBusinessRoute,
  startHereRoute,
  uxScenariosRoute,
  personasRoute,
  aboutRoute,
  privacyPolicyRoute,
  termsRoute,
  socialMediaGuideRoute,
  securityGuideRoute,
  aiJobGuidesRoute,
  plumbersGuideRoute,
  restaurantsGuideRoute,
  accountantsGuideRoute,
  dentistsGuideRoute,
  realEstateGuideRoute,
  contractorsGuideRoute,
  lawFirmsGuideRoute,
  insuranceAgentsGuideRoute,
  aiTrainingRoute,
  learnRoute,
  aiSearchPrepRoute,
  onlineSchoolingRoute,
  homeServicesRoute,
  hiringRoute,
  nycResourcesRoute,
  cloudOutageTrackerRoute,
  cloudMonitoringRoute,
  quickBooksGuideRoute,
  payPalGuideRoute,
  hubSpotGuideRoute,
  canvaGuideRoute,
  docuSignGuideRoute,
  googleWorkspaceGuideRoute,
  microsoft365GuideRoute,
  slackGuideRoute,
  squareGuideRoute,
  stripeGuideRoute,
]);

const router = createRouter({
  routeTree,
  defaultErrorComponent: RouteErrorFallback,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ErrorBoundary variant="page">
      <Suspense fallback={<RouteFallback />}>
        <RouterProvider router={router} />
      </Suspense>
    </ErrorBoundary>
  );
}
