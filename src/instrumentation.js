export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureServerBootstrapped } = await import("./server/bootstrap.js");
    ensureServerBootstrapped().catch((err) => {
      console.error("[Instrumentation Bootstrap Error]:", err.message);
    });
  }
}
