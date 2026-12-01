"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, Phone, MapPin, SendHorizonal, MessageSquareText, HelpCircle, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { useAppStore } from "@/lib/client/store";
import { SectionTitle } from "@/components/shared/Primitives";
import { Icon3D } from "@/components/shared/Icon3D";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FAQS = [
  {
    q: "How do I volunteer?",
    a: "Open the Join as a Volunteer page and complete the registration form — full name, email or mobile, and your district, tehsil and union council. Once an administrator approves your account, you can sign in and start recording activities in your area.",
  },
  {
    q: "How are activities verified?",
    a: "Every submission goes to the local coordinator assigned to your union council. They review the description, photographs, location and measurements. Only verified activities appear in public statistics, on the map and in the gallery.",
  },
  {
    q: "What photos should I attach?",
    a: "Attach clear BEFORE and AFTER photographs of the site, plus DURING photos of volunteers at work where possible. Good lighting and recognizable landmarks help coordinators verify quickly. At least one photo is recommended for every submission.",
  },
  {
    q: "Do I need GPS?",
    a: "GPS coordinates are optional but strongly recommended. Selecting your district, tehsil and union council is required; coordinates place your activity precisely on the public map. Most mobile phones report coordinates automatically when browser location access is allowed.",
  },
  {
    q: "How do badges work?",
    a: "Badges are awarded automatically from verified figures — for example, Plantation Ambassador requires 300+ trees across verified activities. Because only verified activities count, badges always reflect coordinator-reviewed work.",
  },
  {
    q: "Who can see my submissions?",
    a: "You and platform staff can always see your full submissions, including any review feedback. The public sees only verified activities, and public records show your volunteer identity without exposing your contact details.",
  },
];

export default function ContactView() {
  const { settings } = useAppStore();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const contactEmail = settings.contactEmail || "info@gcm.org.pk";

  function setField(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: "" } : e));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!form.email.trim() || !EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email address.";
    if (!form.subject.trim()) next.subject = "Please enter a subject.";
    if (!form.message.trim()) next.message = "Please write your message.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    const subject = encodeURIComponent(form.subject.trim());
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    toast.info("Opening your email client…");
  }

  const infoCards = [
    {
      icon: Mail,
      theme: "emerald" as const,
      label: "Email",
      value: settings.contactEmail,
      href: settings.contactEmail ? `mailto:${settings.contactEmail}` : undefined,
    },
    {
      icon: Phone,
      theme: "river" as const,
      label: "Phone",
      value: settings.contactPhone,
      href: settings.contactPhone ? `tel:${settings.contactPhone.replace(/\s+/g, "")}` : undefined,
    },
    {
      icon: MapPin,
      theme: "forest" as const,
      label: "Office",
      value: settings.contactAddress,
      href: undefined,
    },
  ];

  return (
    <div className="bg-background">
      {/* ============ HEADER ============ */}
      <section className="section-pad bg-secondary/40 pb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Contact
            </span>
            <h1 className="mt-3 t-h1 text-foreground">
              Get in touch with the initiative
            </h1>
            <p className="mt-3 text-muted-foreground">
              Questions about volunteering, verification, partnerships or institutional support — reach the
              platform administration through any channel below.
            </p>
          </div>
        </div>
      </section>

      {/* ============ INFO CARDS + FORM ============ */}
      <section className="section-pad bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Info cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {infoCards.map((c, i) => (
              <div key={i} className="card-hover rounded-2xl border bg-card p-6">
                <Icon3D icon={c.icon} theme={c.theme} size="md" />
                <h2 className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.label}</h2>
                {c.value ? (
                  c.href ? (
                    <a href={c.href} className="mt-1 block break-words font-semibold text-foreground hover:text-primary">
                      {c.value}
                    </a>
                  ) : (
                    <p className="mt-1 break-words font-semibold text-foreground">{c.value}</p>
                  )
                ) : (
                  <p className="mt-1 font-semibold text-muted-foreground">To be announced</p>
                )}
              </div>
            ))}
          </div>

          {/* Send a message */}
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border bg-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <MessageSquareText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="t-h3 text-foreground">Send a message</h2>
                  <p className="text-xs text-muted-foreground">Your email client will open with the message pre-filled.</p>
                </div>
              </div>
              <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-name">Your name *</Label>
                    <Input
                      id="contact-name"
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      aria-invalid={!!errors.name}
                      placeholder="Full name"
                    />
                    {errors.name && <p className="text-xs font-semibold text-red-700">{errors.name}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact-email">Your email *</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      aria-invalid={!!errors.email}
                      placeholder="you@example.com"
                    />
                    {errors.email && <p className="text-xs font-semibold text-red-700">{errors.email}</p>}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-subject">Subject *</Label>
                  <Input
                    id="contact-subject"
                    value={form.subject}
                    onChange={(e) => setField("subject", e.target.value)}
                    aria-invalid={!!errors.subject}
                    placeholder="What is this about?"
                  />
                  {errors.subject && <p className="text-xs font-semibold text-red-700">{errors.subject}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message">Message *</Label>
                  <Textarea
                    id="contact-message"
                    rows={6}
                    value={form.message}
                    onChange={(e) => setField("message", e.target.value)}
                    aria-invalid={!!errors.message}
                    placeholder="Write your question or proposal…"
                  />
                  {errors.message && <p className="text-xs font-semibold text-red-700">{errors.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" className="rounded-full bg-primary hover:bg-primary/90">
                    <SendHorizonal className="h-4 w-4" /> Open in my email client
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    This demo platform does not store contact messages.
                  </p>
                </div>
              </form>
            </div>

            {/* Atmosphere + response expectations */}
            <div className="flex flex-col gap-4">
              <div className="relative min-h-[160px] overflow-hidden rounded-2xl border">
                <Image
                  src="/images/nature/nature-sunlit-path.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width:1024px) 100vw, 33vw"
                  aria-hidden="true"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#063B2B]/85 via-[#063B2B]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <Leaf className="h-5 w-5 text-[#D8B34A]" />
                  <p className="mt-2 text-sm font-bold text-white">Clean &amp; Green Malakand</p>
                  <p className="mt-1 text-xs text-white/80">Partnerships, volunteering and institutional support.</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#D8B34A]/40 bg-[#D8B34A]/10 p-6">
                <h3 className="t-h3 text-foreground">Response times</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  Volunteer registration queries are typically processed within a few working days by the district
                  administration. Partnership and institutional proposals are reviewed by the platform
                  administration at the Commissioner&apos;s Office.
                </p>
              </div>
              <div className="rounded-2xl border bg-card p-6">
                <h3 className="t-h3 text-foreground">Local issues</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  For site-specific concerns — an illegal dump, a dying plantation, waste burning — the fastest
                  route is to register as a volunteer and record the issue as an activity so the local coordinator
                  sees it with photographs and location.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="section-pad bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Quick answers about volunteering, verification and how the platform handles your records."
          />
          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border bg-card p-4 sm:p-6">
            <Accordion type="single" collapsible className="w-full">
              {FAQS.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-bold sm:text-base">
                    <span className="flex items-center gap-2">
                      <HelpCircle className="h-4 w-4 shrink-0 text-primary" />
                      {f.q}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </div>
  );
}
