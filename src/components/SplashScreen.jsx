import { useEffect, useState } from "react";
import logo from "../assets/GenMart-logo.png";

export default function SplashScreen() {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = logo;
    img.onload = () => setLogoLoaded(true);
    img.onerror = () => setLogoError(true);

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, []);

  return (
    <div className="splash-screen">
      <div className="splash-content">
        {!logoError && (
          <div className="splash-logo-wrap">
            <img
              src={logo}
              alt="GenMart logo"
              className="splash-logo"
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoError(true)}
            />
          </div>
        )}

        <h1 className="splash-title">Welcome to GenMart</h1>

        <div className="splash-loader" aria-label="Loading">
          <span className="splash-dot" />
          <span className="splash-dot splash-dot-delay" />
          <span className="splash-dot splash-dot-delay-2" />
        </div>
      </div>
    </div>
  );
}
