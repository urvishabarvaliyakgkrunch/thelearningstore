// src/components/layout/Footer.tsx
import AboveFooter from "./AboveFooter";
import MainFooter from "./MainFooter";

export default function Footer() {
  return (
    <footer className="m-0 w-full max-w-full overflow-x-clip p-0">
      <AboveFooter />
      <MainFooter />
    </footer>
  );
}
