import { useState, useEffect } from "react";

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (outcome === "accepted") {
      setIsInstalled(true);
      setIsInstallable(false);
      return true;
    }
    return false;
  };

  return { isInstallable, isInstalled, install };
}

// iOS detection (Safari doesn't fire beforeinstallprompt)
export function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !window.matchMedia("(display-mode: standalone)").matches;
}

export function InstallBanner({ onDismiss }) {
  const { isInstallable, isInstalled, install } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem("helix_install_dismissed") === "1"
  );
  const [showIOS, setShowIOS] = useState(false);

  useEffect(() => {
    if (isIOS() && !dismissed && !isInstalled) {
      // Show iOS instructions after a short delay
      const t = setTimeout(() => setShowIOS(true), 3000);
      return () => clearTimeout(t);
    }
  }, [dismissed, isInstalled]);

  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem("helix_install_dismissed", "1");
    setShowIOS(false);
    onDismiss?.();
  };

  const handleInstall = async () => {
    const accepted = await install();
    if (!accepted) dismiss();
  };

  if (isInstalled || dismissed) return null;

  // Android / Chrome — native install prompt available
  if (isInstallable) {
    return (
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <img src="/icons/icon-96.png" alt="HELIX" style={styles.bannerIcon} />
          <div>
            <div style={styles.bannerTitle}>Install HELIX</div>
            <div style={styles.bannerSub}>Add to home screen for the full app experience</div>
          </div>
        </div>
        <div style={styles.bannerActions}>
          <button style={styles.bannerInstall} onClick={handleInstall}>Install</button>
          <button style={styles.bannerDismiss} onClick={dismiss}>✕</button>
        </div>
      </div>
    );
  }

  // iOS Safari — manual instructions
  if (showIOS) {
    return (
      <div style={styles.iosBanner}>
        <button style={styles.iosClose} onClick={dismiss}>✕</button>
        <div style={styles.iosTitle}>Install HELIX on your iPhone</div>
        <div style={styles.iosSteps}>
          <div style={styles.iosStep}><span style={styles.iosNum}>1</span> Tap the <strong style={{color:"#00FFD1"}}>Share</strong> button in Safari <span style={styles.iosEmoji}>⬆</span></div>
          <div style={styles.iosStep}><span style={styles.iosNum}>2</span> Tap <strong style={{color:"#00FFD1"}}>"Add to Home Screen"</strong></div>
          <div style={styles.iosStep}><span style={styles.iosNum}>3</span> Tap <strong style={{color:"#00FFD1"}}>"Add"</strong> — done! 🎉</div>
        </div>
        <div style={styles.iosArrow}>▼</div>
      </div>
    );
  }

  return null;
}

const styles = {
  banner: {
    position: "fixed", bottom: 86, left: "50%", transform: "translateX(-50%)",
    width: "calc(100% - 32px)", maxWidth: 398,
    background: "#111420", border: "1px solid #00FFD133",
    borderRadius: 16, padding: "12px 14px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    boxShadow: "0 8px 32px #00000066, 0 0 0 1px #00FFD118",
    zIndex: 200, animation: "slideUp .3s ease",
    gap: 12,
  },
  bannerLeft: { display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 },
  bannerIcon: { width: 40, height: 40, borderRadius: 10, flexShrink: 0 },
  bannerTitle: { fontFamily: "'Orbitron', sans-serif", fontSize: 13, fontWeight: 700, color: "#e8eaf6", letterSpacing: 1 },
  bannerSub: { fontSize: 11, color: "#7b82a8", marginTop: 2, lineHeight: 1.4 },
  bannerActions: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  bannerInstall: {
    background: "#00FFD1", color: "#000", border: "none", borderRadius: 20,
    padding: "8px 16px", fontFamily: "'Orbitron', sans-serif", fontSize: 11,
    fontWeight: 700, letterSpacing: 1, cursor: "pointer",
  },
  bannerDismiss: {
    background: "none", border: "1px solid #ffffff18", borderRadius: 8,
    color: "#7b82a8", padding: "6px 8px", cursor: "pointer", fontSize: 12,
  },
  iosBanner: {
    position: "fixed", bottom: 86, left: "50%", transform: "translateX(-50%)",
    width: "calc(100% - 32px)", maxWidth: 398,
    background: "#111420", border: "1px solid #00FFD133",
    borderRadius: 16, padding: "16px 18px 12px",
    boxShadow: "0 8px 32px #00000066, 0 0 0 1px #00FFD118",
    zIndex: 200, animation: "slideUp .3s ease",
  },
  iosClose: {
    position: "absolute", top: 12, right: 14,
    background: "none", border: "none", color: "#7b82a8", cursor: "pointer", fontSize: 14,
  },
  iosTitle: {
    fontFamily: "'Orbitron', sans-serif", fontSize: 13, fontWeight: 700,
    color: "#e8eaf6", marginBottom: 14, letterSpacing: 1,
  },
  iosSteps: { display: "flex", flexDirection: "column", gap: 10 },
  iosStep: { display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#7b82a8" },
  iosNum: {
    width: 22, height: 22, borderRadius: "50%", background: "#00FFD122",
    border: "1px solid #00FFD144", color: "#00FFD1", display: "flex",
    alignItems: "center", justifyContent: "center", fontSize: 11,
    fontWeight: 700, flexShrink: 0,
  },
  iosEmoji: { fontSize: 16 },
  iosArrow: {
    textAlign: "center", color: "#00FFD1", fontSize: 18, marginTop: 12,
    animation: "bounce .8s infinite",
  },
};
