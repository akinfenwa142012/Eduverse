import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetProgress, useGetStreak } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { User, Mail, Phone, Calendar, Star, Flame, BookOpen, Trophy, LogOut, Edit2, Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Profile() {
  const { user, logout } = useAuth();
  const { data: progress } = useGetProgress();
  const { data: streak } = useGetStreak();
  const [editing, setEditing] = useState(false);

  if (!user) return <AppLayout><LoadingSpinner /></AppLayout>;

  const totalCompleted = progress?.reduce((sum, s) => sum + s.completedLessons, 0) || 0;
  const totalXp = user.xp;
  const nextLevelXp = Math.pow(user.level, 2) * 100;
  const currentLevelXp = Math.pow(user.level - 1, 2) * 100;
  const levelProgress = nextLevelXp > currentLevelXp
    ? ((totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
    : 100;

  const AVATAR_COLORS = [
    "from-violet-500 to-purple-600",
    "from-blue-500 to-cyan-600",
    "from-green-500 to-emerald-600",
    "from-orange-500 to-red-600",
    "from-pink-500 to-rose-600",
    "from-yellow-500 to-orange-600",
  ];

  const avatarIndex = user.id % AVATAR_COLORS.length;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gamified-card p-8 bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20"
        >
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar */}
            <div className={cn(
              "w-24 h-24 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-xl text-white text-4xl font-black flex-shrink-0",
              AVATAR_COLORS[avatarIndex]
            )}>
              {user.displayName[0]?.toUpperCase() || "?"}
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-3xl font-black text-foreground">{user.displayName}</h1>
              <p className="text-muted-foreground font-semibold">@{user.username}</p>
              {user.gradeYear && (
                <span className="inline-block mt-2 bg-primary/10 text-primary text-xs font-black px-3 py-1 rounded-full border border-primary/20">
                  📚 {user.gradeYear}
                </span>
              )}
            </div>

            {/* Sign Out */}
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-destructive/30 text-destructive font-bold hover:bg-destructive/10 transition-all text-sm"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Star, label: "Level", value: user.level, color: "text-yellow-500", bg: "bg-yellow-500/10" },
            { icon: Trophy, label: "XP", value: user.xp.toLocaleString(), color: "text-purple-500", bg: "bg-purple-500/10" },
            { icon: Flame, label: "Day Streak", value: streak?.currentStreak ?? user.streakDays, color: "text-orange-500", bg: "bg-orange-500/10" },
            { icon: BookOpen, label: "Completed", value: totalCompleted, color: "text-blue-500", bg: "bg-blue-500/10" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="gamified-card p-4 text-center"
            >
              <div className={cn("w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center", bg)}>
                <Icon className={cn("w-5 h-5", color)} />
              </div>
              <div className="text-2xl font-black text-foreground">{value}</div>
              <div className="text-xs text-muted-foreground font-semibold">{label}</div>
            </motion.div>
          ))}
        </div>

        {/* Level Progress */}
        <div className="gamified-card p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-black text-lg flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              Level {user.level}
            </h3>
            <span className="text-sm font-bold text-muted-foreground">{user.xp} / {nextLevelXp} XP</span>
          </div>
          <div className="h-4 bg-muted rounded-full overflow-hidden border border-border">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(levelProgress, 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-semibold">
            {Math.max(0, nextLevelXp - user.xp)} XP to Level {user.level + 1}
          </p>
        </div>

        {/* Account Details */}
        <div className="gamified-card p-6 space-y-4">
          <h3 className="font-black text-lg">Account Details</h3>
          <div className="space-y-3">
            {[
              { icon: User, label: "Nickname", value: user.displayName },
              { icon: Calendar, label: "Age", value: user.age ? `${user.age} years old` : "Not set" },
              { icon: Mail, label: "Email", value: user.email || "Not linked" },
              { icon: Phone, label: "Phone", value: user.phone || "Not linked" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-xs font-bold text-muted-foreground">{label}</div>
                  <div className="font-bold text-foreground">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Progress */}
        {progress && progress.some(s => s.totalLessons > 0) && (
          <div className="gamified-card p-6">
            <h3 className="font-black text-lg mb-4">Subject Progress</h3>
            <div className="space-y-3">
              {progress.filter(s => s.totalLessons > 0).map(s => (
                <div key={s.subjectId}>
                  <div className="flex justify-between text-sm font-bold mb-1">
                    <span>{s.subjectName}</span>
                    <span className="text-muted-foreground">{s.completedLessons}/{s.totalLessons}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all"
                      style={{ width: `${s.percentComplete}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
