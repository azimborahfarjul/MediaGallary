import { SignIn } from "@clerk/nextjs";
import ThemeToggle from "@/component/ThemeToggle";

export default function Page() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-canvas px-4 py-12">
      <ThemeToggle className="fixed right-5 top-5" />
      <SignIn />
    </main>
  );
}
