export const metadata = { title: "Roast My Wallet" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#090909", color: "#fff", fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
