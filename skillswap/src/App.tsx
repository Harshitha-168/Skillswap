import React from "react";
import { Toast } from "./components/Toast";
import { SkillSwapProvider, useSkillSwap } from "./hooks/useSkillSwap";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { DashboardPage } from "./pages/DashboardPage";
import { ExplorePage } from "./pages/ExplorePage";
import { LandingPage } from "./pages/LandingPage";
import { MatchesPage } from "./pages/MatchesPage";
import { MySkillsPage, ProfilePage } from "./pages/MySkillsAndProfilePages";
import { MessagesPage, RequestsPage } from "./pages/RequestsAndMessagesPages";
import {
  AchievementsPage,
  HelpSafetyPage,
  SessionsPage,
  SettingsPage
} from "./pages/SessionsAchievementsSettingsSafetyPages";

const PageRouter: React.FC = () => {
  const { currentPage } = useSkillSwap();

  switch (currentPage) {
    case "landing":
      return <LandingPage />;
    case "login":
      return <LoginPage />;
    case "register":
      return <RegisterPage />;
    case "dashboard":
      return <DashboardPage />;
    case "explore":
      return <ExplorePage />;
    case "matches":
      return <MatchesPage />;
    case "profile":
      return <ProfilePage />;
    case "my-skills":
      return <MySkillsPage />;
    case "requests":
      return <RequestsPage />;
    case "messages":
      return <MessagesPage />;
    case "sessions":
      return <SessionsPage />;
    case "achievements":
      return <AchievementsPage />;
    case "settings":
      return <SettingsPage />;
    case "help-safety":
      return <HelpSafetyPage />;
    default:
      return <LandingPage />;
  }
};

export const App: React.FC = () => (
  <SkillSwapProvider>
    <PageRouter />
    <Toast />
  </SkillSwapProvider>
);

export default App;
