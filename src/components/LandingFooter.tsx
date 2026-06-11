'use client';

import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { LanguageToggle } from "@/components/LanguageToggle";

const linkStyle: React.CSSProperties = {
  color: "var(--text-dim)",
  textDecoration: "none",
  fontFamily: "var(--font-body)",
  fontSize: 13,
  letterSpacing: "0.05em",
  transition: "color 0.2s",
};

export default function LandingFooter() {
  const { t, href } = useI18n();

  return (
    <footer
      className="fade-up fade-up-4"
      style={{
        width: "100%",
        maxWidth: 520,
        marginTop: 32,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}>
      <div
        className="hairline"
        style={{ width: "100%", maxWidth: 260 }}
      />

      <nav
        aria-label={t.footer.navAria}
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "6px 10px",
        }}>
        <Link
          href={href("/privacy")}
          className="footer-link"
          style={linkStyle}>
          {t.footer.privacy}
        </Link>
        <span
          style={{ color: "var(--text-faint)" }}
          aria-hidden>
          ·
        </span>
        <Link
          href={href("/terms")}
          className="footer-link"
          style={linkStyle}>
          {t.footer.terms}
        </Link>
        <span
          style={{ color: "var(--text-faint)" }}
          aria-hidden>
          ·
        </span>
        <Link
          href={href("/contact")}
          className="footer-link"
          style={linkStyle}>
          {t.footer.contact}
        </Link>
        <span
          style={{ color: "var(--text-faint)" }}
          aria-hidden>
          ·
        </span>
        <LanguageToggle />
      </nav>

      <div
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 12,
          color: "var(--text-muted)",
          letterSpacing: "0.08em",
          textAlign: "center",
        }}>
        {t.footer.devBy}{" "}
        <a
          href="https://www.linkedin.com/in/eng-mohamed-hadri/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
          style={{ color: "var(--gold-bright)", fontWeight: 700, textDecoration: "none" }}>
          {t.footer.developerName}
        </a>{" "}
        {t.footer.creditSeparator}{" "}
        <a
          href="https://academy.syrian-youth.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
          style={{ color: "var(--gold-bright)", fontWeight: 700, textDecoration: "none" }}>
          {t.footer.organizationName}
        </a>
      </div>

      <div
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 11,
          color: "var(--text-faint)",
          letterSpacing: "0.15em",
        }}>
        {t.footer.basedOn}
      </div>

      <style>{`
        .footer-link:hover { color: var(--gold-bright) !important; }
        .credit-link { border-bottom: 1px solid transparent; transition: border-color 0.2s; }
        .credit-link:hover { border-bottom-color: var(--gold-bright); }
      `}</style>
    </footer>
  );
}
