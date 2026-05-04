"use client";

import Nav from "@/components/shared/Nav";
import BriefForm from "@/components/shared/BriefForm";
import Footer from "@/components/Footer";

/**
 * /contacto · universal brief form · routes via n8n to HubSpot pipeline "Universal Inbound"
 *
 * UX: pure void · centered single column · the calmest of all pages
 */
export default function ContactoPage() {
  return (
    <>
      <Nav />
      <main className="relative bg-void min-h-screen flex flex-col">
        <section
          className="relative w-full flex-1 flex items-center justify-center"
          style={{
            paddingTop: "calc(env(safe-area-inset-top, 0px) + 6rem)",
            paddingBottom: "clamp(4rem, 10vh, 8rem)",
            paddingLeft: "clamp(1.5rem, 5vw, 5rem)",
            paddingRight: "clamp(1.5rem, 5vw, 5rem)",
          }}
        >
          <div
            aria-hidden
            className="absolute top-0 inset-x-0"
            style={{
              height: "1px",
              background:
                "linear-gradient(90deg, transparent, rgba(0,240,255,0.55) 50%, transparent)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,240,255,0.06) 0%, transparent 55%)",
            }}
          />
          <div className="relative w-full max-w-[640px] mx-auto flex flex-col gap-10">
            <header className="text-center flex flex-col gap-3 items-center">
              <p
                className="font-mono uppercase text-cyan font-medium tabular-nums"
                style={{
                  fontSize: "0.55rem",
                  letterSpacing: "0.42em",
                }}
              >
                · Contacto ·
              </p>
              <h1
                className="font-serif italic font-normal"
                style={{
                  fontSize: "clamp(34px, 6.5vw, 58px)",
                  lineHeight: "1.02",
                  letterSpacing: "-0.025em",
                  color: "#E8F2F0",
                  textShadow:
                    "0 1px 0 rgba(0,0,0,0.5), 0 0 36px rgba(0,240,255,0.12)",
                }}
              >
                Hablemos.
              </h1>
              <p
                className="font-sans font-light text-bone-dim max-w-[42ch] mx-auto"
                style={{
                  fontSize: "clamp(14px, 1.5vw, 16px)",
                  lineHeight: "1.55",
                }}
              >
                Si todavía no sabes qué vertical te toca · este es el form
                universal · te enrutamos a la persona correcta.
              </p>
            </header>
            <BriefForm vertical="contacto" title="" description="" />
          </div>
        </section>
        <Footer />
      </main>
    </>
  );
}
