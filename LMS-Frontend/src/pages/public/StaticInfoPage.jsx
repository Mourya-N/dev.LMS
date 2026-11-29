import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import HomeNavbar from "../../components/Home-components/HomeNavbar";
import heroImage from "../../assets/homebg3.jpg";

function StaticInfoPage({
  badge,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  highlights = [],
  cards = [],
}) {
  const navigate = useNavigate();

  return (
    <div className="overflow-x-hidden bg-slate-100">
      <HomeNavbar />
      <main className="pt-[80px]">
        <section className="relative overflow-hidden bg-[linear-gradient(120deg,#f3e8ff_0%,#eef2ff_45%,#ffffff_100%)] px-4 pb-12 pt-10 sm:px-6 lg:px-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(147,51,234,0.18),transparent_34%),radial-gradient(circle_at_88%_5%,rgba(244,114,182,0.16),transparent_35%)]" />
          <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="inline-flex items-center rounded-full border border-primary/20 bg-white/70 px-3 py-1 text-xs font-semibold text-primary">
                {badge}
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                {subtitle}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => navigate(primaryCta.to)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                >
                  {primaryCta.label}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate(secondaryCta.to)}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:text-primary"
                >
                  {secondaryCta.label}
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-primary/10 bg-white p-3 shadow-2xl sm:p-5">
              <img
                src={heroImage}
                alt={title}
                className="h-[340px] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 sm:px-6 lg:px-12">
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {highlights.map((item) => (
                <article
                  key={item}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700"
                >
                  <p className="inline-flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    {item}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-12">
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <article
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <h3 className="text-lg font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{card.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-14 sm:px-6 lg:px-12">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-5 rounded-3xl bg-gradient-to-r from-violet-700 to-fuchsia-600 p-8 text-white shadow-2xl lg:flex-row lg:items-center">
            <div>
              <h3 className="text-3xl font-bold">Ready to get started with LMS?</h3>
              <p className="mt-2 text-sm text-violet-100">
                Developed and maintained by Skyllx for scalable modern learning.
              </p>
            </div>
            <button
              onClick={() => navigate("/signup")}
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5"
            >
              Create Account
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default StaticInfoPage;
