import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Kicker } from "@/components/site/Party";
import { ErrorNote, Field, Panel, btn } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/cake-data";
import { errorPair } from "@/lib/errors";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "دخول الإدارة | بيتا بسكويتة" },
      { name: "description", content: "صفحة دخول صاحبة بيتا بسكويتة للوحة إدارة الطلبات." },
      { property: "og:title", content: "دخول الإدارة | بيتا بسكويتة" },
      { property: "og:description", content: "صفحة دخول لوحة إدارة طلبات بيتا بسكويتة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t, pick } = useLang();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Someone already signed in goes straight to the studio.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (failure) {
        setError(pick(errorPair(failure.status === 400 ? "bad_login" : "server")));
        return;
      }
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError(pick(errorPair("server")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-[min(1180px,calc(100%-2rem))] py-10 sm:py-14">
      <Kicker>{pick(BRAND)}</Kicker>
      <h1 className="font-display mt-4 text-[clamp(2.6rem,6.5vw,4.6rem)]">{t("إدارة التورت.", "Order studio")}</h1>
      <Panel className="mx-auto mt-10 max-w-md tint-sun">
        <h2 className="font-display text-3xl">{t("دخول الإدارة", "Owner sign in")}</h2>
        <form onSubmit={(e) => void login(e)} className="mt-4 space-y-4">
          <Field label={t("الإيميل", "Email")}>
            <input className="field" type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label={t("الباسورد", "Password")}>
            <input className="field" type="password" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" className={btn("ink")} disabled={loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("دخول", "Sign in")}
          </button>
        </form>
      </Panel>
    </div>
  );
}
