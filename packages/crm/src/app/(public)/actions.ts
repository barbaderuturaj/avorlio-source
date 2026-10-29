"use server";

export type InboundLeadInput = {
  name: string;
  company: string;
  website: string;
  email: string;
  interest: "See the HVAC experience" | "Get Avorlio for my company" | "Ask a question" | string;
};

export type InboundLeadResult = {
  success: boolean;
  message?: string;
  error?: string;
};

export async function submitInboundLeadAction(
  data: InboundLeadInput
): Promise<InboundLeadResult> {
  const name = String(data.name || "").trim();
  const company = String(data.company || "").trim();
  const website = String(data.website || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const interest = String(data.interest || "Get Avorlio for my company").trim();

  if (!name) {
    return { success: false, error: "Please enter your name." };
  }
  if (!company) {
    return { success: false, error: "Please enter your HVAC company name." };
  }
  if (!website) {
    return { success: false, error: "Please enter your company website URL." };
  }
  if (!email || !email.includes("@") || !email.includes(".")) {
    return { success: false, error: "Please enter a valid business email address." };
  }

  // Safe logging for operators
  console.log("[Avorlio Inbound Lead Received]", {
    timestamp: new Date().toISOString(),
    name,
    company,
    website,
    email,
    interest,
  });

  // Best-effort notification via Resend if RESEND_API_KEY is configured in production
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Avorlio Inbound <notifications@avorlio.com>",
          to: ["hello@avorlio.com"],
          reply_to: email,
          subject: `[New Avorlio Lead] ${company} — ${name}`,
          text: `New Avorlio HVAC Website Lead Submission:\n\nName: ${name}\nCompany: ${company}\nWebsite: ${website}\nEmail: ${email}\nInterest: ${interest}\nSubmitted At: ${new Date().toISOString()}\n`,
        }),
      });
    } catch (err) {
      console.warn("[Avorlio Inbound] Notification delivery skipped:", err);
    }
  }

  return {
    success: true,
    message: "Thanks — we've got it. We'll review the details and follow up personally.",
  };
}
