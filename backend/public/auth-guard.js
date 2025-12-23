(async function enforceAuth() {
  try {
    const res = await fetch("/api/v1/auth/me", {
      method: "GET",
      credentials: "include",
    });

    if (res.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    // If not ok but not 401, still show page (could be server error)
  } catch (err) {
    // On network error, stay on page so user can retry manually
    console.error("Auth check failed:", err);
  }
})();
