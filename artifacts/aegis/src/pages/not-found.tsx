import { Link } from "wouter";
import { AlertCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4">
      <div className="glass-strong w-full max-w-md rounded-3xl p-8 text-center">
        <Logo className="justify-center" />
        <div className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          That route doesn't exist on Aegis.
        </p>
        <Button
          asChild
          className="mt-6 gap-1.5 bg-gradient-to-r from-violet-500 to-sky-500 text-white"
        >
          <Link href="/">
            <Home className="h-4 w-4" /> Back home
          </Link>
        </Button>
      </div>
    </div>
  );
}
