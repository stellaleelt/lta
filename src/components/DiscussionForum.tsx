import React, { useEffect, useState } from 'react';
import { MessageSquare, Users, Sparkles, RefreshCw, ExternalLink, AlertCircle } from 'lucide-react';

export const DiscussionForum: React.FC = () => {
  const [loadState, setLoadState] = useState<'loading' | 'loaded' | 'blocked'>('loading');

  const initDisqus = () => {
    const canonicalUrl = window.location.origin + window.location.pathname;
    const identifier = 'sg-carpark-live-main';

    // Set global disqus_config as required by Disqus Universal Code
    (window as any).disqus_config = function (this: any) {
      this.page.url = canonicalUrl;
      this.page.identifier = identifier;
      this.page.title = 'SG Parking Live - Discussion';
    };

    const threadContainer = document.getElementById('disqus_thread');
    if (!threadContainer) return;

    // If DISQUS global is already loaded, reset and re-bind to the current DOM node
    if ((window as any).DISQUS) {
      try {
        (window as any).DISQUS.reset({
          reload: true,
          config: function (this: any) {
            this.page.url = canonicalUrl;
            this.page.identifier = identifier;
            this.page.title = 'SG Parking Live - Discussion';
          },
        });
        setLoadState('loaded');
      } catch (err) {
        console.warn('Disqus reset error:', err);
      }
      return;
    }

    // Check if embed script is already in DOM
    const embedScriptId = 'disqus-embed-script';
    let scriptTag = document.getElementById(embedScriptId) as HTMLScriptElement | null;

    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = embedScriptId;
      scriptTag.src = 'https://carpark-demo-app-s.disqus.com/embed.js';
      scriptTag.setAttribute('data-timestamp', String(+new Date()));
      scriptTag.async = true;

      scriptTag.onload = () => {
        setLoadState('loaded');
      };

      scriptTag.onerror = () => {
        setLoadState('blocked');
      };

      (document.head || document.body).appendChild(scriptTag);
    } else {
      // Script exists but DISQUS might still be initializing
      scriptTag.addEventListener('load', () => {
        if ((window as any).DISQUS) {
          try {
            (window as any).DISQUS.reset({
              reload: true,
              config: function (this: any) {
                this.page.url = canonicalUrl;
                this.page.identifier = identifier;
                this.page.title = 'SG Parking Live - Discussion';
              },
            });
            setLoadState('loaded');
          } catch (e) {
            console.warn(e);
          }
        }
      });
    }

    // Ensure count.js script is loaded
    const countScriptId = 'dsq-count-scr';
    if (!document.getElementById(countScriptId)) {
      const countScript = document.createElement('script');
      countScript.id = countScriptId;
      countScript.src = 'https://carpark-demo-app-s.disqus.com/count.js';
      countScript.async = true;
      (document.head || document.body).appendChild(countScript);
    }
  };

  useEffect(() => {
    initDisqus();

    // Check if Disqus successfully rendered after timeout
    const checkTimer = setTimeout(() => {
      const threadEl = document.getElementById('disqus_thread');
      const hasIframe = threadEl && threadEl.querySelector('iframe');
      if (!hasIframe && !(window as any).DISQUS) {
        setLoadState((current) => (current === 'loading' ? 'blocked' : current));
      } else {
        setLoadState('loaded');
      }
    }, 4000);

    return () => {
      clearTimeout(checkTimer);
    };
  }, []);

  return (
    <section id="talk-to-us" className="w-full bg-white rounded-xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 flex-shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Talk to Us</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                Community Forum
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Have questions, feedback, or real-time parking tips? Join the conversation below.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit">
          <Users className="w-4 h-4 text-blue-600" />
          <span>Drivers & Commuters Discussion</span>
        </div>
      </div>

      {/* Disqus Embed Container */}
      <div className="min-h-[220px] relative">
        <div id="disqus_thread" className="w-full min-h-[160px]"></div>

        {/* Fallback banner if blocked by adblockers or privacy extensions */}
        {loadState === 'blocked' && (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-center my-4">
            <div className="flex items-center justify-center gap-2 text-slate-700 font-bold text-sm">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>Discussion widget loading is restricted by browser content blockers</span>
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              If you have an ad-blocker or strict tracking protection enabled, you can open the discussion directly or click retry below.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setLoadState('loading');
                  initDisqus();
                }}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Loading</span>
              </button>
              <a
                href="https://carpark-demo-app-s.disqus.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <span>Open Forum on Disqus</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        <noscript>
          Please enable JavaScript to view the{' '}
          <a href="https://disqus.com/?ref_noscript" className="text-blue-600 underline">
            comments powered by Disqus.
          </a>
        </noscript>
      </div>

      {/* Footer Info Note */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          Powered by Disqus universal comments engine
        </span>
        <span className="text-[11px] font-mono text-slate-400">carpark-demo-app-s.disqus.com</span>
      </div>
    </section>
  );
};
