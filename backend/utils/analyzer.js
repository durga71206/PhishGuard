const suspiciousWords = [
  "urgent", "verify your account", "password", "otp", "click here",
  "account suspended", "limited time", "confirm your identity",
  "bank details", "won a prize", "claim now"
];

function analyzeUrl(input) {
  const findings = [];
  let parsed;
  try {
    parsed = new URL(input.trim());
  } catch {
    return {
      verdict: "High Risk",
      score: 90,
      findings: ["The input is not a valid URL."],
      advice: "Do not open unknown or malformed links."
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (parsed.protocol !== "https:") findings.push("The link does not use HTTPS.");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) findings.push("The address uses an IP address instead of a normal domain.");
  if (host.includes("xn--")) findings.push("The domain contains encoded characters that may imitate another domain.");
  if (host.split(".").length > 3) findings.push("The link has several subdomain levels; check the actual registered domain.");
  if (input.length > 100) findings.push("The URL is unusually long.");
  if (/@/.test(parsed.href)) findings.push("The URL contains an @ symbol, which can obscure the destination.");
  if (/(bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly)/i.test(host)) findings.push("The link uses a URL-shortening service.");
  if (/(login|verify|secure|update|account|wallet|payment)/i.test(host)) findings.push("The domain contains words often used in imitation login or payment pages.");

  const score = Math.min(100, findings.length * 20);
  const verdict = score >= 60 ? "High Risk" : score >= 20 ? "Suspicious" : "No obvious warning signs";
  return {
    verdict,
    score,
    findings: findings.length ? findings : ["No obvious warning signs were found by these basic checks."],
    advice: score >= 20
      ? "Do not enter passwords, OTPs, or payment details. Verify the website through its official app or a known address."
      : "Still verify the sender and domain. A low score does not prove that a link is safe."
  };
}

function analyzeEmail(input) {
  const text = String(input || "");
  const lower = text.toLowerCase();
  const findings = [];
  for (const phrase of suspiciousWords) {
    if (lower.includes(phrase)) findings.push(`Contains the pressure or credential-related phrase: "${phrase}".`);
  }
  if (/https?:\/\/\S+/i.test(text)) findings.push("The message contains a link. Check its real destination before opening.");
  if (/\b(password|otp|one.time.password|card number|cvv)\b/i.test(text)) findings.push("The message appears to request sensitive information.");
  const score = Math.min(100, findings.length * 18);
  const verdict = score >= 54 ? "High Risk" : score >= 18 ? "Suspicious" : "No obvious warning signs";
  return {
    verdict, score,
    findings: findings.length ? [...new Set(findings)] : ["No obvious warning phrases were detected."],
    advice: "Legitimate organizations should not ask you to share passwords or OTPs. Contact the organization using its official website or phone number."
  };
}

module.exports = { analyzeUrl, analyzeEmail };
