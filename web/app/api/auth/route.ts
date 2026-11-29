import { NextResponse } from "next/server";
import { syncAuthProfile } from "@/lib/auth-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const profile = await syncAuthProfile(
    data.user.id,
    data.user.email,
    data.user.user_metadata.name ?? data.user.email.split("@")[0],
  );
  return NextResponse.json({ user: profile });
}

export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return NextResponse.json({ error: "Odhlášení se nepodařilo." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Neplatná data formuláře." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Neplatná data formuláře." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const action = input.action;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!isValidEmail(email) || email.length > 255 || !password || password.length > 128) {
    return NextResponse.json({ error: "Zkontrolujte e-mail a heslo." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();

  if (action === "register") {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 100) {
      return NextResponse.json({ error: "Zadejte jméno do 100 znaků." }, { status: 400 });
    }
    if (password.length < 8 || !/[A-ZÀ-Ž]/.test(password) || !/\d/.test(password)) {
      return NextResponse.json(
        { error: "Heslo musí mít alespoň 8 znaků, jedno velké písmeno a jedno číslo." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: new URL("/auth/callback?next=/prihlaseni", request.url).toString(),
      },
    });
    if (error) {
      const detail = error.message.toLowerCase();
      const message = detail.includes("email address not authorized")
        ? "Výchozí e-mail Supabase posílá potvrzení jen členům týmu projektu. Pro jiné adresy je potřeba nastavit vlastní SMTP v Supabase."
        : detail.includes("email rate limit exceeded")
          ? "Supabase zatím omezilo počet potvrzovacích e-mailů. Zkuste to později nebo nastavte vlastní SMTP."
          : error.message;
      return NextResponse.json({ error: message }, { status: 400 });
    }
    if (data.user?.email) {
      await syncAuthProfile(data.user.id, data.user.email, name);
    }
    return NextResponse.json(
      { user: data.user ? { name, email: data.user.email } : null, needsEmailConfirmation: !data.session },
      { status: 201 },
    );
  }

  if (action === "login") {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user?.email) {
      return NextResponse.json({ error: "E-mail nebo heslo není správné." }, { status: 401 });
    }
    const name = data.user.user_metadata.name ?? data.user.email.split("@")[0];
    const user = await syncAuthProfile(data.user.id, data.user.email, name);
    return NextResponse.json({ user, needsEmailConfirmation: false });
  }

  return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
}
