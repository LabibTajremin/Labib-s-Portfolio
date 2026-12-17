import { HeaderBar } from "@/components/site/header-bar";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { profile } from "@/lib/content";

export function Header() {
  return (
    <>
      <ScrollProgress />
      <HeaderBar name={profile.name} />
    </>
  );
}
