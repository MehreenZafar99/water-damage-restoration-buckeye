const PREVIEW_HOST = "water-damage-restoration-buckeye.pages.dev";
const CANONICAL_ORIGIN = "https://waterdamagerestorationbuckeyeaz.com";

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === PREVIEW_HOST) {
    return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301);
  }
  return context.next();
}
