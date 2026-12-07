import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { RoomIntro } from "./components/RoomIntro";
import { IntroScreen } from "./pages/IntroScreen";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProfessionalPortfolio } from "./pages/ProfessionalPortfolio";
import { trackEvent } from "./services/analytics";
import { loadRoomPage, scheduleIdleRoomPrefetch } from "./services/roomLoader";

const RoomPage = lazy(() => loadRoomPage().then((module) => ({ default: module.RoomPage })));

type PortfolioRoute = "/" | "/professional" | "/projects" | "/room";
type PortfolioMode = "professional" | "room";

function normalizeRoute(pathname: string): PortfolioRoute {
  if (pathname === "/professional" || pathname === "/projects" || pathname === "/room") return pathname;
  return "/";
}

function routeToMode(path: PortfolioRoute): PortfolioMode | null {
  if (path === "/professional" || path === "/projects") return "professional";
  if (path === "/room") return "room";
  return null;
}

export function App() {
  const [route, setRoute] = useState<PortfolioRoute>(() => normalizeRoute(window.location.pathname));
  const [lastMode, setLastMode] = useState<PortfolioMode | null>(() => {
    const stored = localStorage.getItem("ayaan-portfolio-mode");
    return stored === "professional" || stored === "room" ? stored : null;
  });
  // The opening screen shows on every entry into the room. Tracking the previous route in
  // state (rather than an effect) raises it in the same render, so the room never flashes first.
  const [previousRoute, setPreviousRoute] = useState(route);
  const [roomIntroOpen, setRoomIntroOpen] = useState(route === "/room");
  if (route !== previousRoute) {
    setPreviousRoute(route);
    if (route === "/room") setRoomIntroOpen(true);
  }

  useEffect(() => {
    if (route === "/room") return undefined;
    return scheduleIdleRoomPrefetch();
  }, [route]);

  const closeRoomIntro = useCallback(() => setRoomIntroOpen(false), []);

  useEffect(() => {
    void trackEvent({ eventType: "site_visit", metadata: { surface: route } });
  }, [route]);

  useEffect(() => {
    const handlePopState = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((path: PortfolioRoute) => {
    const nextMode = routeToMode(path);
    if (nextMode) {
      localStorage.setItem("ayaan-portfolio-mode", nextMode);
      setLastMode(nextMode);
    }

    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (route === "/professional") {
    return <ProfessionalPortfolio onNavigate={navigate} />;
  }

  if (route === "/projects") {
    return <ProjectsPage onNavigate={navigate} />;
  }

  if (route === "/room") {
    return (
      <>
        <Suspense fallback={<main aria-hidden="true" className="route-loading" />}>
          <RoomPage onNavigate={navigate} />
        </Suspense>
        {roomIntroOpen ? <RoomIntro onDone={closeRoomIntro} /> : null}
      </>
    );
  }

  return <IntroScreen lastMode={lastMode} onNavigate={navigate} />;
}
