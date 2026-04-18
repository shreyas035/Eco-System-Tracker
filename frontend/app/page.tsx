import DataGlobe from "@/components/DataGlobe";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-8 md:px-10 lg:px-14">
      
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_18%,rgba(82,183,136,0.18),transparent_20%),radial-gradient(circle_at_85%_12%,rgba(98,214,255,0.16),transparent_18%),linear-gradient(180deg,rgba(4,12,7,0.9),rgba(5,15,9,1))]" />
      <div className="pointer-events-none absolute left-[-8%] top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-[-6%] top-32 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="grid-3d absolute inset-x-0 bottom-[-10%] h-[24rem] opacity-35" />

      <section className="relative mx-auto grid min-h-[92vh] max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        
        {/* LEFT CONTENT */}
        <div className="space-y-8">
          
          <div className="inline-flex rounded-full border border-emerald-300/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-emerald-200/85 backdrop-blur-xl">
            Carbon Emission Reduction Intelligence
          </div>

          <div className="space-y-4">
            
            {/* 🔥 HERO LINE WITH GLOBE (FIXED POSITION) */}
            <div className="hero-wordmark flex flex-wrap items-center gap-4 text-[2.8rem] font-semibold leading-none text-white sm:text-[4rem] md:text-[5.5rem] lg:text-[7rem]">
              
              <span className="hero-word drop-shadow-[0_0_30px_rgba(82,183,136,0.18)]">
                ECO
              </span>

              {/* 🌍 DATA GLOBE HERE */}
              <div className="hidden sm:flex items-center justify-center">
                <div className="w-[120px] h-[120px] md:w-[150px] md:h-[150px]">
                  <DataGlobe />
                </div>
              </div>

              <span className="hero-word drop-shadow-[0_0_30px_rgba(98,214,255,0.12)]">
                TRACK
              </span>
            </div>

            <p className="max-w-3xl text-lg text-emerald-50/78 md:text-xl">
              A cinematic carbon dashboard that turns daily habits into real reduction plans, AI-powered coaching, and climate-positive momentum.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
            <div className="glass-panel card-tilt rounded-[30px] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/75">Live transition</p>
              <p className="mt-3 text-2xl font-semibold text-white">Clean → polluted → restored</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Watch your choices move the planet between stress and recovery, then get a concrete plan to keep it in the green zone.
              </p>
            </div>

            <div className="glass-panel card-tilt-reverse rounded-[30px] p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/75">Coach mode</p>
              <p className="mt-3 text-2xl font-semibold text-white">Serious savings, not generic advice</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Each recommendation shows current emissions, better alternatives, monthly impact, and a practical weekly action plan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <a className="glass-button inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold text-white" href="/signup">
              Launch EcoTrack
            </a>
            <a className="inline-flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 text-sm font-semibold text-emerald-50 backdrop-blur-xl transition hover:bg-white/10" href="/login">
              Open Workspace
            </a>
          </div>
        </div>

        {/* RIGHT CARD */}
        <div className="relative">
          <div className="glass-panel card-tilt relative overflow-hidden rounded-[36px] p-6 md:p-8">
            
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(82,183,136,0.22),transparent_45%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]" />

            <div className="relative space-y-5">
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">Planet health</p>
                  <p className="mt-2 text-3xl font-semibold text-white">82 Carbon Score</p>
                </div>
                <div className="rounded-full border border-emerald-300/15 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-200">
                  Eco Hero
                </div>
              </div>

              <div className="hero-pollution-track rounded-[30px] border border-white/10 p-5">
                <div className="hero-smog hero-smog-1" />
                <div className="hero-smog hero-smog-2" />
                <div className="hero-smog hero-smog-3" />
                <div className="hero-land hero-land-clean" />
                <div className="hero-land hero-land-polluted" />
                <div className="hero-sun" />
                <div className="hero-wind-turbine hero-wind-turbine-1" />
                <div className="hero-wind-turbine hero-wind-turbine-2" />
                <div className="hero-factory" />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-xs text-muted-foreground">Travel</p>
                  <p className="mt-2 text-2xl text-emerald-100">1.8</p>
                  <p className="mt-1 text-xs text-emerald-200/70">Switch 2 commutes</p>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-xs text-muted-foreground">Energy</p>
                  <p className="mt-2 text-2xl text-cyan-100">2.2</p>
                  <p className="mt-1 text-xs text-cyan-200/70">AC optimization</p>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-xs text-muted-foreground">Food</p>
                  <p className="mt-2 text-2xl text-amber-100">0.9</p>
                  <p className="mt-1 text-xs text-amber-200/70">Plant-forward meal</p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </section>
    </main>
  );
}