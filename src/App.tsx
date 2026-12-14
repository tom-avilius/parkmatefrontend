import { useState } from "react";
import "./App.css";
import Navbar from "./components/navbar/navbar";
import Hero, { type HeroSearchValues } from "./components/hero/hero";
import FeaturedSpaces from "./components/featured/featured";
import HowItWorks from "./components/works/works";
import ForPartners from "./components/partners/partners";
import LoginPage, { type LoggedInUser } from "./components/login/loginView.tsx";
import CustomerDashboardPage from "./pages/customerDash/customerDash.tsx";
import OwnerDashboardPage from "./pages/ownerDash/ownerDash.tsx";
import OwnerEarningsPage from "./pages/ownerEarnings/ownerEarnings.tsx";
import FindParkingPage, {
  type ParkingFacility,
} from "./pages/findParking/findParking.tsx";
import TermsPage from "./pages/terms/terms.tsx";
import Footer from "./components/footer/footer.tsx";

export type AppPage =
  | "home"
  | "login"
  | "customer-dashboard"
  | "owner-dashboard"
  | "owner-earnings"
  | "find-parking"
  | "terms";

function scrollToHash(hash: string): void {
  const id = hash.replace(/^#/, "");
  if (!id) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function App() {
  const [page, setPage] = useState<AppPage>("home");
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [previousPage, setPreviousPage] = useState<AppPage>("home");
  const [reservedFacility, setReservedFacility] =
    useState<ParkingFacility | null>(null);
  const [heroSearch, setHeroSearch] = useState<HeroSearchValues | null>(null);

  const isDashboard =
    page === "customer-dashboard" ||
    page === "owner-dashboard" ||
    page === "owner-earnings";

  const goToPage = (nextPage: AppPage): void => {
    setPreviousPage(page);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogin = (nextUser: LoggedInUser): void => {
    setUser(nextUser);
    if (nextUser.role === "Parking Owner") {
      goToPage("owner-dashboard");
    } else {
      goToPage("customer-dashboard");
    }
  };

  const handleLogout = (): void => {
    setUser(null);
    goToPage("login");
  };

  const handleOpenFindParking = (search?: HeroSearchValues): void => {
    if (search) {
      setHeroSearch(search);
    }
    goToPage("find-parking");
  };

  const handleReserveFacility = (facility: ParkingFacility): void => {
    setReservedFacility(facility);
    goToPage(
      user?.role === "Parking Owner" ? "owner-dashboard" : "customer-dashboard",
    );
  };

  const handleNavigate = (href: string): void => {
    if (href === "#login") {
      goToPage("login");
      return;
    }

    if (href === "#find-parking") {
      handleOpenFindParking();
      return;
    }

    if (href === "/") {
      goToPage("home");
      return;
    }

    const targetHash =
      href === "#list-my-space" || href === "#list-space"
        ? "#for-partners"
        : href;

    if (targetHash.startsWith("#")) {
      const wasOffHome = page !== "home";
      setPreviousPage(page);
      setPage("home");
      if (wasOffHome) {
        setTimeout(() => scrollToHash(targetHash), 0);
      } else {
        scrollToHash(targetHash);
      }
    }
  };

  return (
    <div>
      <Navbar
        onNavigate={handleNavigate}
        showLogin={!isDashboard && page !== "find-parking" && page !== "terms"}
        showListSpace={!isDashboard}
      />

      {page === "login" && (
        <LoginPage onLogin={handleLogin} onBackHome={() => goToPage("home")} />
      )}

      {page === "customer-dashboard" && (
        <CustomerDashboardPage
          user={user}
          onLogout={handleLogout}
          onFindParking={() => handleOpenFindParking()}
          newlyReservedFacility={reservedFacility}
          onConsumeReservedFacility={() => setReservedFacility(null)}
        />
      )}

      {page === "owner-dashboard" && (
        <OwnerDashboardPage
          user={user}
          onLogout={handleLogout}
          onBackHome={() => goToPage("home")}
          onOpenEarnings={() => goToPage("owner-earnings")}
        />
      )}

      {page === "owner-earnings" && (
        <OwnerEarningsPage
          user={user}
          onBackDashboard={() => goToPage("owner-dashboard")}
          onBackHome={() => goToPage("home")}
        />
      )}

      {page === "find-parking" && (
        <FindParkingPage
          initialSearch={heroSearch}
          onBackDashboard={() =>
            goToPage(
              previousPage === "owner-dashboard" ||
                previousPage === "owner-earnings"
                ? "owner-dashboard"
                : previousPage === "home" && !user
                  ? "home"
                  : "customer-dashboard",
            )
          }
          onReserveFacility={handleReserveFacility}
        />
      )}

      {page === "terms" && <TermsPage onBack={() => goToPage(previousPage)} />}

      {page === "home" && (
        <main>
          <Hero
            onFindParking={(values) => handleOpenFindParking(values)}
            onNavigate={handleNavigate}
          />
          <FeaturedSpaces
            onViewAllLocations={() => handleOpenFindParking()}
            onSelectSpace={() => handleOpenFindParking()}
          />
          <HowItWorks />
          <ForPartners onGetStarted={() => goToPage("login")} />
        </main>
      )}

      <Footer onOpenTerms={() => goToPage("terms")} />
    </div>
  );
}
