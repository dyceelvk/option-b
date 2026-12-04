import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./store/app-store";
import { BottomNav, Sidebar, Toasts, TopBar } from "./components/layout/shell";
import { CommandPalette } from "./components/layout/command-palette";
import { HelpBot } from "./components/help-bot";
import { AiPicksScreen } from "./components/screens/picks-screen";
import { ExploreScreen } from "./components/screens/explore-screen";
import { FixturesScreen } from "./components/screens/fixtures-screen";
import { MatchScreen } from "./components/screens/match-screen";
import { SlipScreen } from "./components/screens/slip-screen";
import { ChatScreen } from "./components/screens/chat-screen";
import { RewardsScreen } from "./components/screens/rewards-screen";
import { PremiumScreen } from "./components/screens/premium-screen";
import { AccountScreen } from "./components/screens/account-screen";
import { WelcomeScreen } from "./components/screens/welcome-screen";
import { UiKitScreen } from "./components/screens/uikit-screen";

function Shell() {
  const { state } = useApp();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (state.screen === "welcome") {
    return (
      <>
        <WelcomeScreen />
        <Toasts />
        <HelpBot />
      </>
    );
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-ink-950 text-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenPalette={openPalette} />
        <main data-scroll-root className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={state.screen}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {state.screen === "picks" && <AiPicksScreen />}
                {state.screen === "explore" && <ExploreScreen />}
                {state.screen === "fixtures" && <FixturesScreen />}
                {state.screen === "match" && <MatchScreen />}
                {state.screen === "slip" && <SlipScreen />}
                {state.screen === "chat" && <ChatScreen />}
                {state.screen === "rewards" && <RewardsScreen />}
                {state.screen === "premium" && <PremiumScreen />}
                {state.screen === "account" && <AccountScreen />}
                {state.screen === "uikit" && <UiKitScreen />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <BottomNav />
      <Toasts />
      <HelpBot />
      <CommandPalette open={paletteOpen} onClose={closePalette} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
