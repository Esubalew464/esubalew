'use client';

import { useEffect, useRef } from 'react';

interface TawkToWindow extends Window {
  Tawk_API?: any;
  Tawk_LoadStart?: Date;
}

export default function LiveChat() {
  const tawkScriptLoaded = useRef(false);
  const lastUserEmail = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }

    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/dashboard')) {
      return;
    }

    const loadTawk = async () => {
      try {
        const res = await fetch('/api/user/profile', {
          credentials: 'include',
          cache: 'no-store',
        });

        if (!res.ok) return;

        const userProfile = await res.json();

        if (!userProfile || !userProfile.email) return;

        if (lastUserEmail.current === userProfile.email && tawkScriptLoaded.current) {
          return;
        }

        lastUserEmail.current = userProfile.email;

        const tawkWindow = window as TawkToWindow;
        if (tawkWindow.Tawk_API) {
          tawkWindow.Tawk_API.logout?.();
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        const existingScript = document.querySelector('script[src*="embed.tawk.to"]');
        if (existingScript) {
          existingScript.remove();
          tawkScriptLoaded.current = false;
          delete (window as any).Tawk_API;
        }

        const script = document.createElement('script');
        script.src = 'https://embed.tawk.to/69bab377392df81c34e5efb5/1jk0kq2rh';
        script.async = true;
        script.charset = 'UTF-8';
        script.setAttribute('crossorigin', '*');

        script.onload = () => {
          tawkScriptLoaded.current = true;

          const tawkWindow = window as TawkToWindow;

          let retries = 0;
          const maxRetries = 5;
          const retryDelay = 300;

          const setVisitorData = () => {
            if (tawkWindow.Tawk_API && userProfile.email) {
              try {
                tawkWindow.Tawk_API.setVisitorName(userProfile.full_name || userProfile.email);
                tawkWindow.Tawk_API.setVisitorEmail(userProfile.email);

                if (userProfile.phone) {
                  tawkWindow.Tawk_API.addAttribute('Phone', userProfile.phone, 'text');
                }
              } catch {
                // silently ignore visitor data errors
              }
            } else if (retries < maxRetries) {
              retries++;
              setTimeout(setVisitorData, retryDelay);
            }
          };

          setVisitorData();
        };

        script.onerror = () => {
          tawkScriptLoaded.current = false;
        };

        document.body.appendChild(script);
      } catch {
        // silently ignore chat loading errors
      }
    };

    loadTawk();

    return () => {
      // Tawk persists for the session
    };
  }, []);

  return null;
}
