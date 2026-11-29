/** Re-mounts on every navigation, so each page eases in (CSS only; skipped for reduced motion). */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
