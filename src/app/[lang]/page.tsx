import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { localeAlternates } from "@/i18n/seo";
import LandingFooter from "@/components/LandingFooter";
import { LanguageToggle } from "@/components/LanguageToggle";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: localeAlternates(lang, "/"),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <main
      className="flex-1 flex flex-col items-center justify-between text-center relative"
      style={{
        padding: "var(--pad-screen)",
        paddingBottom: "max(var(--pad-screen), env(safe-area-inset-bottom))",
        minHeight: "100dvh",
      }}>
      {/* Cinematic key-art backdrop — dimmed + center vignette so the hero stays legible */}
      <div aria-hidden style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
        <Image
          src="/assets/hero-key-art.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center 42%", opacity: 0.85 }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 44%, rgba(10,14,31,0.82) 0%, rgba(10,14,31,0.5) 40%, rgba(10,14,31,0.28) 100%)",
          }}
        />
      </div>

      <div className="w-full flex justify-end fade-up" style={{ position: "relative", zIndex: 1 }}>
        <LanguageToggle />
      </div>

      <div
        className="flex flex-col items-center w-full"
        style={{ flex: 1, justifyContent: "center", maxWidth: 520, paddingBlock: "var(--space-6)", position: "relative", zIndex: 1 }}>
        <div
          className="eyebrow fade-up"
          style={{ marginBottom: "var(--space-5)" }}>
          {t.landing.tagline}
        </div>

        {/* Hero portrait */}
        <div
          className="fade-up fade-up-1 breathe"
          style={{
            width: "var(--hero-size)",
            height: "var(--hero-size)",
            borderRadius: 28,
            overflow: "hidden",
            position: "relative",
            marginBottom: "var(--space-6)",
            border: "2px solid rgba(192,57,43,0.5)",
            boxShadow: "0 0 48px rgba(192,57,43,0.3), 0 20px 48px rgba(0,0,0,0.6)",
          }}>
          <Image
            src="/assets/hidden-lion.webp"
            alt={t.landing.heroAlt}
            fill
            sizes="180px"
            preload
            style={{ objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle at center, transparent 50%, rgba(10,14,31,0.7) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>

        <h1
          className="h-display fade-up fade-up-2"
          style={{
            fontSize: "clamp(40px, 8.5vw, 68px)",
            fontWeight: 700,
            margin: "0 0 var(--space-2)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0 0.3em",
          }}>
          <span className="shimmer-text">{t.landing.titlePt1}</span>
          <span style={{ color: "var(--text)" }}>{t.landing.titlePt2}</span>
        </h1>

        <div
          className="hairline-thick fade-up fade-up-2"
          style={{ width: 96, margin: "var(--space-4) auto" }}
        />

        <div
          className="fade-up fade-up-3"
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "var(--fs-md)",
            color: "var(--text-dim)",
            letterSpacing: "var(--ls-wide)",
            marginBottom: "var(--space-2)",
          }}>
          {t.landing.subtitle}
        </div>

        <p
          className="fade-up fade-up-3"
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "var(--fs-base)",
            color: "var(--text-muted)",
            maxWidth: 380,
            lineHeight: 1.75,
            margin: "var(--space-2) 0 var(--space-8)",
          }}>
          {t.landing.question1}
          <br />
          {t.landing.question2}
        </p>

        {/* Actions */}
        <div
          className="fade-up fade-up-4"
          style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: "min(420px, 100%)" }}>
          <Link
            href={`/${lang}/local`}
            className="btn btn-primary btn-lg btn-stacked"
            style={{ width: "100%" }}>
            {t.landing.btnLocal}
            <span className="btn-hint">{t.landing.btnLocalHint}</span>
          </Link>
          <Link
            href={`/${lang}/lobby`}
            className="btn btn-outline-gold btn-lg btn-stacked"
            style={{ width: "100%" }}>
            {t.landing.btnOnline}
            <span className="btn-hint">{t.landing.btnOnlineHint}</span>
          </Link>
          <div style={{ display: "flex", gap: 12 }}>
            <Link
              href={`/${lang}/rules`}
              className="btn btn-ghost"
              style={{ flex: 1 }}>
              {t.landing.btnRules}
            </Link>
            <Link
              href={`/${lang}/glossary`}
              className="btn btn-ghost"
              style={{ flex: 1 }}>
              {t.landing.btnGlossary}
            </Link>
          </div>
        </div>

        <div
          className="fade-up fade-up-4 chip chip-gold"
          style={{ marginTop: "var(--space-8)" }}>
          {t.landing.chipPlayers}
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1, width: "100%", display: "flex", justifyContent: "center" }}>
        <LandingFooter />
      </div>
    </main>
  );
}
