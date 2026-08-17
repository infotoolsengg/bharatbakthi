function getOAuthUrl() {
  const kimiAuthUrl = import.meta.env.VITE_KIMI_AUTH_URL;
  const appID = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${kimiAuthUrl}/api/oauth/authorize`);
  url.searchParams.set("client_id", appID);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "profile");
  url.searchParams.set("state", state);

  return url.toString();
}

export default function Login() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[hsl(43,50%,82%)] bg-white shadow-xl">
        <div className="bg-temple px-6 py-8 text-center">
          <img src="/assets/logo.png" alt="BharatBakthi" className="mx-auto h-20 w-20 rounded-full object-cover" />
          <h1 className="mt-3 font-divine text-xl font-bold text-white">Admin Sign In</h1>
          <p className="mt-1 text-xs text-[hsl(44,70%,80%)]">Manage sacred posts on BharatBakthi</p>
        </div>
        <div className="p-6">
          <button
            className="w-full rounded-lg bg-[hsl(8,74%,25%)] py-3 font-semibold text-white transition hover:bg-[hsl(27,96%,45%)]"
            onClick={() => {
              window.location.href = getOAuthUrl();
            }}
          >
            Sign in with Kimi
          </button>
          <p className="mt-4 text-center text-[11px] text-[hsl(20,20%,55%)]">
            Only the site owner's account receives admin privileges.
          </p>
        </div>
      </div>
    </div>
  );
}
