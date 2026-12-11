import type { FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { GithubIcon, GoogleIcon } from "@/components/icons";
import type { OAuthProvider } from "../types";

interface EmailFormProps {
  email: string;
  busy: boolean;
  onEmailChange: (value: string) => void;
  onSubmit: () => void;
  onOAuthStart?: (provider: OAuthProvider) => void;
  admin?: boolean;
  mode?: "login" | "register";
}

export function EmailForm({
  email,
  busy,
  onEmailChange,
  onSubmit,
  onOAuthStart,
  admin = false,
  mode = "login",
}: EmailFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  const isRegister = mode === "register";

  return (
    <div className="space-y-5">
      {onOAuthStart ? (
        <div className="space-y-2.5">
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={busy}
            onClick={() => onOAuthStart("google")}
            className="flex items-center justify-center gap-2.5 font-medium shadow-xs"
          >
            <GoogleIcon className="size-4" />
            <span>{isRegister ? "Sign up with Google" : "Continue with Google"}</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={busy}
            onClick={() => onOAuthStart("github")}
            className="flex items-center justify-center gap-2.5 font-medium shadow-xs"
          >
            <GithubIcon className="size-4" />
            <span>{isRegister ? "Sign up with GitHub" : "Continue with GitHub"}</span>
          </Button>

          <div className="relative my-4 flex items-center justify-center">
            <div className="flex-1 border-t border-border" />
            <span className="shrink-0 whitespace-nowrap bg-surface px-3 text-xs uppercase tracking-wider text-muted-foreground">
              or continue with email
            </span>
            <div className="flex-1 border-t border-border" />
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
          value={email}
          disabled={busy}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder={admin ? "admin@example.com" : "you@example.com"}
        />

        <Button type="submit" fullWidth disabled={busy}>
          {busy
            ? "Please wait…"
            : isRegister
            ? "Create account with verification code"
            : "Send verification code"}
        </Button>

        {isRegister ? (
          <p className="text-center text-xs text-muted-foreground leading-relaxed">
            By signing up, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-foreground">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        ) : null}

        {!admin ? (
          <div className="pt-2 text-center text-sm text-muted-foreground border-t border-border">
            {isRegister ? (
              <p>
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-foreground hover:underline">
                  Sign in
                </Link>
              </p>
            ) : (
              <p>
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-medium text-foreground hover:underline">
                  Create an account
                </Link>
              </p>
            )}
          </div>
        ) : null}
      </form>
    </div>
  );
}
