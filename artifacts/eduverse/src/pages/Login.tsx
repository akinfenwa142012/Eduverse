import { useState } from "react";
import { useLocation } from "wouter";
import { useLoginUser, useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, Sparkles, Mail, Phone, User, Calendar, ArrowRight, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Mode = "choice" | "signin" | "signup";
type ContactType = "email" | "phone";
type Step = "contact" | "details";

const GRADE_LABELS: Record<number, string> = {
  11: "Year 7 · Ages 11–12",
  12: "Year 8 · Ages 12–13",
  13: "Year 9 · Ages 13–14",
  14: "Year 10 · Ages 14–15",
  15: "Year 11 · Ages 15–16",
  16: "Year 12 · Ages 16–17",
};

export function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();

  const [mode, setMode] = useState<Mode>("choice");
  const [step, setStep] = useState<Step>("contact");

  // Shared
  const [contactType, setContactType] = useState<ContactType>("email");
  const [contact, setContact] = useState("");

  // Sign-up only
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState<number>(12);

  // Error message
  const [error, setError] = useState("");

  const { mutate: doLogin, isPending: loginPending } = useLoginUser({
    mutation: {
      onSuccess: (data) => {
        if ("id" in data) {
          login(String(data.id));
          setLocation("/");
        }
      },
      onError: () => {
        setError("No account found with that " + contactType + ". Please sign up first.");
      },
    },
  });

  const { mutate: doRegister, isPending: registerPending } = useRegisterUser({
    mutation: {
      onSuccess: (data) => {
        if ("id" in data) {
          login(String(data.id));
          setLocation("/");
        }
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.message || "Something went wrong. Please try again.";
        setError(msg);
        if (msg.toLowerCase().includes("already exists")) {
          setStep("contact");
        }
      },
    },
  });

  const isPending = loginPending || registerPending;

  const contactPlaceholder = contactType === "email" ? "you@example.com" : "+1 555 000 0000";
  const contactLabel = contactType === "email" ? "Email address" : "Phone number";

  const validateContact = () => {
    if (!contact.trim()) { setError("Please enter your " + contactLabel.toLowerCase()); return false; }
    if (contactType === "email" && !contact.includes("@")) { setError("Please enter a valid email address"); return false; }
    if (contactType === "phone" && contact.trim().length < 7) { setError("Please enter a valid phone number"); return false; }
    return true;
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validateContact()) return;
    doLogin({ data: { contact: contact.trim() } });
  };

  const handleSignUpNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validateContact()) return;
    setStep("details");
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!nickname.trim()) { setError("Please enter a nickname"); return; }
    if (nickname.trim().length < 2) { setError("Nickname must be at least 2 characters"); return; }
    doRegister({ data: { nickname: nickname.trim(), contact: contact.trim(), contactType, age } });
  };

  const goBack = () => {
    setError("");
    if (mode === "choice") return;
    if (step === "details") { setStep("contact"); return; }
    setMode("choice");
    setStep("contact");
    setContact("");
    setNickname("");
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-background">
      {/* Background */}
      <div className="absolute inset-0 z-0 opacity-40">
        <img
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
          alt="background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-background/50 backdrop-blur-md z-0" />

      <div className="relative z-10 w-full max-w-md p-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="gamified-card p-8 bg-card relative overflow-hidden"
        >
          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/10 rounded-full blur-2xl pointer-events-none" />

          {/* Back button */}
          {mode !== "choice" && (
            <button
              onClick={goBack}
              className="absolute top-5 left-5 flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-xl shadow-primary/30 mb-4 rotate-3">
              <BookOpen className="w-8 h-8 text-white -rotate-3" />
            </div>
            <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
              {mode === "choice" ? (
                <>Welcome to <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">EduVerse</span></>
              ) : mode === "signin" ? (
                "Welcome back!"
              ) : step === "contact" ? (
                "Create account"
              ) : (
                "Almost there!"
              )}
            </h1>
            <p className="text-muted-foreground mt-2 font-semibold flex items-center justify-center gap-1 text-sm">
              {mode === "choice" ? (
                <><Sparkles className="w-4 h-4 text-secondary" /> Learn, Play, and Grow <Sparkles className="w-4 h-4 text-secondary" /></>
              ) : mode === "signin" ? (
                "Sign in to continue your learning journey"
              ) : step === "contact" ? (
                "How should we reach you?"
              ) : (
                "Tell us a bit about yourself"
              )}
            </p>
          </div>

          <AnimatePresence mode="wait">

            {/* ── CHOICE ── */}
            {mode === "choice" && (
              <motion.div key="choice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <button
                  onClick={() => { setMode("signup"); setError(""); }}
                  className="w-full py-4 bg-gradient-to-r from-primary to-accent text-white rounded-xl shadow-[0_4px_0_0_hsl(var(--primary)_/_0.5)] hover:shadow-[0_6px_0_0_hsl(var(--primary)_/_0.5)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all font-black text-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" /> Create Account
                </button>
                <button
                  onClick={() => { setMode("signin"); setError(""); }}
                  className="w-full py-4 bg-muted border-2 border-border text-foreground rounded-xl hover:border-primary hover:bg-primary/5 transition-all font-black text-lg flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-5 h-5" /> Sign In
                </button>
                <p className="text-center text-xs text-muted-foreground mt-2">
                  For students aged 11–16
                </p>
              </motion.div>
            )}

            {/* ── SIGN IN ── */}
            {mode === "signin" && (
              <motion.form key="signin" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleSignIn} className="space-y-5">
                <ContactToggle contactType={contactType} setContactType={(t) => { setContactType(t); setContact(""); setError(""); }} />
                <ContactField contactType={contactType} contact={contact} setContact={setContact} contactLabel={contactLabel} contactPlaceholder={contactPlaceholder} />
                {error && <ErrorBox message={error} />}
                <SubmitButton isPending={isPending} label="Sign In" pendingLabel="Signing in…" />
                <p className="text-center text-sm text-muted-foreground">
                  No account?{" "}
                  <button type="button" onClick={() => { setMode("signup"); setError(""); }} className="text-primary font-bold hover:underline">
                    Create one
                  </button>
                </p>
              </motion.form>
            )}

            {/* ── SIGN UP — Step 1: Contact ── */}
            {mode === "signup" && step === "contact" && (
              <motion.form key="signup-contact" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleSignUpNext} className="space-y-5">
                <ContactToggle contactType={contactType} setContactType={(t) => { setContactType(t); setContact(""); setError(""); }} />
                <ContactField contactType={contactType} contact={contact} setContact={setContact} contactLabel={contactLabel} contactPlaceholder={contactPlaceholder} />
                {error && <ErrorBox message={error} />}
                <SubmitButton isPending={false} label="Continue" pendingLabel="Continuing…" />
                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button type="button" onClick={() => { setMode("signin"); setStep("contact"); setError(""); }} className="text-primary font-bold hover:underline">
                    Sign in
                  </button>
                </p>
              </motion.form>
            )}

            {/* ── SIGN UP — Step 2: Details ── */}
            {mode === "signup" && step === "details" && (
              <motion.form key="signup-details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleSignUpSubmit} className="space-y-5">
                {/* Nickname */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2 ml-1 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-primary" /> Nickname
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. StarStudent99"
                    maxLength={30}
                    className="w-full px-4 py-3 bg-muted border-2 border-border rounded-xl font-bold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                    required
                    autoFocus
                  />
                  <p className="text-xs text-muted-foreground mt-1 ml-1">This is what other students will see</p>
                </div>

                {/* Age */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2 ml-1 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-primary" /> Your Age
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[11, 12, 13, 14, 15, 16].map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAge(a)}
                        className={`py-2.5 rounded-xl border-2 font-black text-sm transition-all ${
                          age === a
                            ? "border-primary bg-primary text-white shadow-[0_3px_0_0_hsl(var(--primary)_/_0.5)]"
                            : "border-border bg-muted text-foreground hover:border-primary/50"
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 ml-1 font-medium">
                    📚 {GRADE_LABELS[age]}
                  </p>
                </div>

                {error && <ErrorBox message={error} />}
                <SubmitButton isPending={isPending} label="Start Learning! 🚀" pendingLabel="Creating account…" />
              </motion.form>
            )}

          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

// ── Sub-components ──

function ContactToggle({ contactType, setContactType }: { contactType: ContactType; setContactType: (t: ContactType) => void }) {
  return (
    <div className="flex bg-muted rounded-xl p-1 gap-1">
      {(["email", "phone"] as ContactType[]).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => setContactType(t)}
          className={`flex-1 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-1.5 transition-all ${
            contactType === t
              ? "bg-card shadow text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {t === "email" ? <Mail className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
          {t === "email" ? "Email" : "Phone"}
        </button>
      ))}
    </div>
  );
}

function ContactField({ contactType, contact, setContact, contactLabel, contactPlaceholder }: {
  contactType: ContactType;
  contact: string;
  setContact: (v: string) => void;
  contactLabel: string;
  contactPlaceholder: string;
}) {
  return (
    <div>
      <label className="block text-sm font-bold text-foreground mb-2 ml-1 flex items-center gap-1.5">
        {contactType === "email" ? <Mail className="w-4 h-4 text-primary" /> : <Phone className="w-4 h-4 text-primary" />}
        {contactLabel}
      </label>
      <input
        type={contactType === "email" ? "email" : "tel"}
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        placeholder={contactPlaceholder}
        className="w-full px-4 py-3 bg-muted border-2 border-border rounded-xl font-bold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
        required
        autoFocus
      />
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-3 text-sm font-semibold text-destructive">
      {message}
    </div>
  );
}

function SubmitButton({ isPending, label, pendingLabel }: { isPending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="w-full py-4 mt-1 bg-gradient-to-r from-primary to-accent text-white rounded-xl shadow-[0_4px_0_0_hsl(var(--primary)_/_0.5)] hover:shadow-[0_6px_0_0_hsl(var(--primary)_/_0.5)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all font-black text-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
    >
      {isPending ? pendingLabel : label}
    </button>
  );
}
