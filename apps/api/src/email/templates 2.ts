/**
 * Transactional email templates (E7-S1). Branded HTML — dependency-free
 * string templates (react-email would add a build chain; these render the
 * same output with zero risk). Every template is a pure function.
 */

const BRAND_COLOR = '#ff6a2b';

function layout(title: string, body: string): string {
  return `<!doctype html>
<html><body style="margin:0;background:#07080a;font-family:Inter,system-ui,sans-serif;color:#eef1f3">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="margin-bottom:24px">
      <span style="color:${BRAND_COLOR};font-family:monospace;font-size:12px;letter-spacing:2px;text-transform:uppercase">JInterview Lab</span>
    </div>
    <div style="background:#0c0f13;border:1px solid #242b34;border-radius:12px;padding:28px">
      <h1 style="margin:0 0 16px;font-size:20px">${title}</h1>
      ${body}
    </div>
    <p style="margin-top:24px;font-size:12px;color:#9aa4ae">
      You received this email because you have a JInterview Lab account.
    </p>
  </div>
</body></html>`;
}

function cta(url: string, label: string): string {
  return `<a href="${url}" style="display:inline-block;margin-top:16px;background:${BRAND_COLOR};color:#000;padding:10px 20px;border-radius:8px;font-weight:bold;text-decoration:none">${label}</a>`;
}

export function verificationEmail(verifyUrl: string) {
  return {
    subject: 'Verify your JInterview Lab account',
    html: layout('Confirm your email', `
      <p style="color:#9aa4ae;line-height:1.6">One click and your account is active.</p>
      ${cta(verifyUrl, 'Verify email')}`)
  };
}

export function passwordResetEmail(resetUrl: string) {
  return {
    subject: 'Reset your JInterview Lab password',
    html: layout('Password reset', `
      <p style="color:#9aa4ae;line-height:1.6">This link is valid for 1 hour and works exactly once. If you did not request it, ignore this email — your password stays unchanged.</p>
      ${cta(resetUrl, 'Reset password')}`)
  };
}

export function welcomeEmail(name: string, startUrl: string) {
  return {
    subject: 'Welcome to JInterview Lab',
    html: layout(`Welcome${name ? `, ${name}` : ''}`, `
      <p style="color:#9aa4ae;line-height:1.6">Your rehearsal system is ready: 281 curated questions, 17 system-design scenarios, guided visual lessons — plus your own private library.</p>
      <p style="color:#9aa4ae;line-height:1.6">First win in 5 minutes: pick one topic and answer one question out loud.</p>
      ${cta(startUrl, 'Start practicing')}`)
  };
}

export function paymentReceiptEmail(planName: string, amountFormatted: string, billingUrl: string) {
  return {
    subject: `Receipt — JInterview Lab ${planName}`,
    html: layout('Payment received', `
      <p style="color:#9aa4ae;line-height:1.6">Your <strong style="color:#eef1f3">${planName}</strong> subscription is active — ${amountFormatted}.</p>
      ${cta(billingUrl, 'Manage billing')}`)
  };
}

export function paymentFailedEmail(billingUrl: string) {
  return {
    subject: 'Payment failed — action needed',
    html: layout('Payment failed', `
      <p style="color:#9aa4ae;line-height:1.6">We could not collect your subscription payment. Your access continues during the grace period — update your payment method to keep it.</p>
      ${cta(billingUrl, 'Update payment method')}`)
  };
}

export function cancellationEmail(periodEnd: string, billingUrl: string) {
  return {
    subject: 'Subscription canceled',
    html: layout('Subscription canceled', `
      <p style="color:#9aa4ae;line-height:1.6">Your subscription ends on <strong style="color:#eef1f3">${periodEnd}</strong> — full access until then. Your private content stays yours.</p>
      ${cta(billingUrl, 'Reactivate anytime')}`)
  };
}

export function firstWinNudgeEmail(practiceUrl: string) {
  return {
    subject: 'Your first rehearsal is waiting',
    html: layout('One question. Out loud. Now.', `
      <p style="color:#9aa4ae;line-height:1.6">Interview recall is a muscle — the first rep is the hardest. One question, two minutes, out loud.</p>
      ${cta(practiceUrl, 'Answer one question')}`)
  };
}
