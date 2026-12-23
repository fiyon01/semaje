import "./globals.css";
import "./pings.css";

export const metadata = {
  title: "SEMAJE — Make life more connected",
  description:
    "Connect with people, discover ideas, learn new skills, build something meaningful and bring your world together on SEMAJE.",
  applicationName: "SEMAJE",
  keywords: ["SEMAJE", "community", "learning", "creators", "live classes", "marketplace"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
