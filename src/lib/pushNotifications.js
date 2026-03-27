import axios from "./axios.js";

/**
 * Convert the VAPID base64 public key to a Uint8Array
 * required by PushManager.subscribe()
 */
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return new Uint8Array([...rawData].map((char) => char.charCodeAt(0)));
}

/** Register the service worker (call once on app load) */
export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    console.warn("Push notifications not supported in this browser.");
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    console.log("✅ Service Worker registered:", reg.scope);
    return reg;
  } catch (err) {
    console.error("❌ Service Worker registration failed:", err);
    return null;
  }
}

/** Request permission and subscribe to push, then save subscription on server */
export async function subscribeToPush() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;

  // Ask for notification permission
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return false;

  try {
    // Fetch VAPID public key from server
    const { data } = await axios.get("/push/vapid-public-key");
    const applicationServerKey = urlBase64ToUint8Array(data.key);

    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });

    // Save subscription on the server
    await axios.post("/push/subscribe", { subscription });
    return true;
  } catch (err) {
    console.error("Push subscription failed:", err);
    return false;
  }
}

/** Unsubscribe from push and remove from server */
export async function unsubscribeFromPush() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.getSubscription();
    if (subscription) {
      await subscription.unsubscribe();
      await axios.delete("/push/unsubscribe");
    }
  } catch (err) {
    console.error("Unsubscribe failed:", err);
  }
}

/** Check if the user is currently subscribed */
export async function isPushSubscribed() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    return !!sub;
  } catch {
    return false;
  }
}
