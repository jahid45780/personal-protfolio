import { useState } from "react";
import { Send, MapPin, Mail, Linkedin, Github, Facebook, Globe, CheckCircle2, AlertCircle } from "lucide-react";
import emailjs from "@emailjs/browser";
import { api } from "@/lib/api";
import { usePortfolio } from "@/context/PortfolioContext";
import { trackContactSubmission } from "@/lib/tracking";

function resolveSocialIcon(iconName) {
  switch (iconName) {
    case "Github":
      return Github;
    case "Linkedin":
      return Linkedin;
    case "Facebook":
      return Facebook;
    case "Mail":
      return Mail;
    default:
      return Globe;
  }
}

export default function Contact() {
  const { settings, socialLinks } = usePortfolio();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    let emailJsDelivered = false;
    try {
      await emailjs.send(
        "service_aaep8h3",
        "template_w4pugwb",
        formData,
        "2I057XQUNhM3O-RJp"
      );
      emailJsDelivered = true;
    } catch {
      // If EmailJS fails (e.g. offline/sandbox), backend still records the inquiry cleanly
      emailJsDelivered = false;
    }

    try {
      await api.post("/messages", {
        ...formData,
        subject: formData.subject || "Portfolio Inquiry",
        emailJsDelivered,
      });

      setStatus({
        type: "success",
        text: "Message sent successfully! Thank you for reaching out.",
      });
      trackContactSubmission();
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      if (emailJsDelivered) {
        setStatus({
          type: "success",
          text: "Email sent successfully!",
        });
        trackContactSubmission();
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({
          type: "error",
          text: err instanceof Error ? err.message : "Failed to send message. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const contactCfg = settings?.contact;
  const contactEmail = settings?.contactEmail || "mdjahidhossain22233@gmail.com";
  const contactLocation = settings?.contactLocation || "Dhaka, Bangladesh";

  return (
    <main className="cms-page-main text-slate-900 dark:text-white">
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* LEFT SIDE */}
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-indigo-600 dark:text-sky-400">
                {contactCfg?.kicker || "Start a Conversation"}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-balance">
                {contactCfg?.heading || "Have a Business Idea or a Project in Mind?"}
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-lg leading-relaxed">
                {contactCfg?.description ||
                  "Whether you need a scalable full-stack web application, technical leadership, or strategic business development support, I'd love to hear your goals and explore how we can work together."}
              </p>
              <p className="text-sm sm:text-base font-semibold text-indigo-600 dark:text-sky-400 pt-1">
                {contactCfg?.ctaText || "Let's Build Something Valuable Together."}
              </p>
            </div>

            <div className="space-y-4">
              {/* Email */}
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold">Email</h2>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition break-all sm:break-normal"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">Location</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {contactLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((item) => {
                const Icon = resolveSocialIcon(item.icon);
                return (
                  <a
                    key={item._id}
                    href={item.url}
                    target={item.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 hover:border-indigo-500 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* RIGHT SIDE FORM */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-5 sm:p-8 shadow-lg">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Your Name"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-base sm:text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-base sm:text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Subject
                </label>
                <input
                  type="text"
                  placeholder="Project inquiry, consultation, or partnership"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-base sm:text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                  Your Message
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tell me about your project or business goals..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-base sm:text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-60"
              >
                <span>
                  {loading
                    ? "Sending..."
                    : contactCfg?.submitLabel || "Send Message"}
                </span>
                <Send className="w-4 h-4" />
              </button>
            </form>

            {status && (
              <div
                className={`mt-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
                  status.type === "success"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{status.text}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}