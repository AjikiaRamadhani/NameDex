"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

declare global {
  interface Window {
    SwaggerUIBundle?: (config: Record<string, unknown>) => void;
  }
}

export default function ApiDocsClient() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cssId = "swagger-ui-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css";
      document.head.appendChild(link);
    }

    const initSwagger = () => {
      if (window.SwaggerUIBundle && containerRef.current) {
        window.SwaggerUIBundle({
          url: "/api/openapi.json",
          domNode: containerRef.current,
          deepLinking: true,
          docExpansion: "list",
          defaultModelsExpandDepth: 1,
        });
      }
    };

    const scriptId = "swagger-ui-bundle-js";
    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existingScript) {
      if (window.SwaggerUIBundle) {
        initSwagger();
      } else {
        existingScript.addEventListener("load", initSwagger);
      }
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js";
    script.async = true;
    script.onload = initSwagger;
    document.body.appendChild(script);
  }, []);

  return (
    <div className="min-h-screen bg-[#1A1C2C] text-[#F4F4F4] flex flex-col">
      <header className="w-full border-b-4 border-[#F4F4F4] bg-[#222034] px-6 py-4">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-display text-sm text-[#FFCD75]">
              NAMEDEX // SWAGGER API DOCS
            </span>
            <span className="font-body text-xs bg-[#29366F] border-2 border-[#F4F4F4] px-2 py-1">
              OpenAPI 3.0.3
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/api/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="font-label text-[10px] bg-[#29366F] border-2 border-[#F4F4F4] px-3 py-2 hover:bg-[#3B5DC9]"
            >
              OPENAPI.JSON
            </a>
            <Link
              href="/"
              className="font-label text-[10px] bg-[#FFCD75] text-[#1A1C2C] border-2 border-[#F4F4F4] px-3 py-2"
            >
              BACK TO APP
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 bg-[#F4F4F4] text-[#1A1C2C] p-4">
        <div className="max-w-[1200px] mx-auto" ref={containerRef} />
      </main>
    </div>
  );
}
