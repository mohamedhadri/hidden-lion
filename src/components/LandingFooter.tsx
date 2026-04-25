import Link from "next/link";

const linkStyle: React.CSSProperties = {
  color: "var(--text-dim)",
  textDecoration: "none",
  fontFamily: "var(--font-body)",
  fontSize: 13,
  letterSpacing: "0.05em",
  transition: "color 0.2s",
};

export default function LandingFooter() {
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
        aria-label="روابط الصفحة"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "6px 10px",
        }}>
        <Link
          href="/privacy"
          className="footer-link"
          style={linkStyle}>
          الخصوصية
        </Link>
        <span
          style={{ color: "var(--text-faint)" }}
          aria-hidden>
          ·
        </span>
        <Link
          href="/terms"
          className="footer-link"
          style={linkStyle}>
          شروط الاستخدام
        </Link>
        <span
          style={{ color: "var(--text-faint)" }}
          aria-hidden>
          ·
        </span>
        <Link
          href="/contact"
          className="footer-link"
          style={linkStyle}>
          تواصل للمساعدة
        </Link>
      </nav>

      <div
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 12,
          color: "var(--text-muted)",
          letterSpacing: "0.08em",
          textAlign: "center",
        }}>
        تطوير{" "}
        <a
          href="https://www.linkedin.com/in/eng-mohamed-hadri/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
          style={{ color: "var(--gold-bright)", fontWeight: 700, textDecoration: "none" }}>
          محمد حاضري
        </a>{" "}
        و{" "}
        <a
          href="https://academy.syrian-youth.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="credit-link"
          style={{ color: "var(--gold-bright)", fontWeight: 700, textDecoration: "none" }}>
          تجمّع الشباب السوري
        </a>
      </div>

      <div
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 11,
          color: "var(--text-faint)",
          letterSpacing: "0.15em",
        }}>
        مبنيّة على Secret Hitler · CC BY-NC-SA ٤٫٠
      </div>

      <style>{`
        .footer-link:hover { color: var(--gold-bright) !important; }
        .credit-link { border-bottom: 1px solid transparent; transition: border-color 0.2s; }
        .credit-link:hover { border-bottom-color: var(--gold-bright); }
      `}</style>
    </footer>
  );
}
