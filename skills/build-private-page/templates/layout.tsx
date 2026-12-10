/**
 * Optional: if the site runs session-recording or analytics tools, mask or exclude everything
 * under /dashboard. Adjust the attribute to your tool (this one is Microsoft Clarity's).
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-clarity-mask="true" className="contents">
      {children}
    </div>
  );
}
