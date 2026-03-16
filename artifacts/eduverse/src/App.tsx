import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./lib/fetch-override"; // Must be imported before API hooks
import { AuthProvider, useAuth } from "./context/AuthContext";
import NotFound from "@/pages/not-found";

import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Subjects } from "./pages/Subjects";
import { SubjectDetail } from "./pages/SubjectDetail";
import { LessonDetail } from "./pages/LessonDetail";
import { TestView } from "./pages/TestView";
import { Notes } from "./pages/Notes";
import { Leaderboard } from "./pages/Leaderboard";
import { Friends } from "./pages/Friends";
import { Challenges } from "./pages/Challenges";
import { Quests } from "./pages/Quests";
import { Profile } from "./pages/Profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-pulse font-display font-black text-2xl text-primary">Loading EduVerse...</div></div>;
  
  if (!user) {
    return <Login />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/subjects">
        <ProtectedRoute component={Subjects} />
      </Route>
      <Route path="/subjects/:id">
        <ProtectedRoute component={SubjectDetail} />
      </Route>
      <Route path="/lessons/:id">
        <ProtectedRoute component={LessonDetail} />
      </Route>
      <Route path="/tests/:id">
        <ProtectedRoute component={TestView} />
      </Route>
      <Route path="/notes">
        <ProtectedRoute component={Notes} />
      </Route>
      <Route path="/leaderboard">
        <ProtectedRoute component={Leaderboard} />
      </Route>
      <Route path="/friends">
        <ProtectedRoute component={Friends} />
      </Route>
      <Route path="/challenges">
        <ProtectedRoute component={Challenges} />
      </Route>
      <Route path="/quests">
        <ProtectedRoute component={Quests} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
