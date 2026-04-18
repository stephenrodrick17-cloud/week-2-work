import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import styles from './PricingPage.module.css';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: { monthly: 0, yearly: 0 },
    badge: null,
    features: [
      '1 resume',
      '3 AI rewrites per day',
      '1 template (Classic)',
      'PDF export',
      'ATS score checker',
      'JD keyword analyzer',
    ],
    missing: ['Unlimited resumes', 'Cover letter generator', 'Premium templates', 'Priority AI'],
    cta: 'Get Started',
    ctaStyle: 'secondary',
  },
  {
    id: 'pro_monthly',
    name: 'Pro',
    price: { monthly: 499, yearly: 4499 },
    badge: 'Most Popular',
    features: [
      'Unlimited resumes',
      'Unlimited AI rewrites',
      '12 premium templates',
      'Cover letter generator',
      'Resume version history',
      'Dashboard & analytics',
      'Priority AI processing',
      'Priority support',
    ],
    missing: [],
    cta: 'Start Pro',
    ctaStyle: 'primary',
  },
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { user, token } = useSelector(s => s.auth);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loading, setLoading] = useState(false);

  const isPro = user?.subscription?.plan === 'pro';

  const handleUpgrade = async (planId) => {
    if (!token) { navigate('/login'); return; }
    if (planId === 'free') { navigate('/dashboard'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/stripe/create-checkout', {
        plan: billingCycle === 'yearly' ? 'pro_yearly' : 'pro_monthly',
      });
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Payment setup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleManageBilling = async () => {
    try {
      const { data } = await api.post('/stripe/portal');
      window.location.href = data.url;
    } catch {
      toast.error('Could not open billing portal');
    }
  };

  const yearlySaving = Math.round(((499 * 12 - 4499) / (499 * 12)) * 100);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.back} onClick={() => navigate('/dashboard')}>← Dashboard</button>
        <div className={styles.logo}><span className={styles.logoBadge}>AI</span> ResumeForge</div>
      </header>

      <div className={styles.content}>
        <h1 className={styles.heading}>Simple, transparent pricing</h1>
        <p className={styles.subheading}>Start free. Upgrade when you're ready to land more interviews.</p>

        {/* Billing Toggle */}
        <div className={styles.billingToggle}>
          <button
            className={`${styles.toggleBtn} ${billingCycle === 'monthly' ? styles.toggleActive : ''}`}
            onClick={() => setBillingCycle('monthly')}
          >Monthly</button>
          <button
            className={`${styles.toggleBtn} ${billingCycle === 'yearly' ? styles.toggleActive : ''}`}
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly
            <span className={styles.savingBadge}>Save {yearlySaving}%</span>
          </button>
        </div>

        {/* Plan Cards */}
        <div className={styles.plansGrid}>
          {PLANS.map((plan) => (
            <div key={plan.id} className={`${styles.planCard} ${plan.badge ? styles.planCardFeatured : ''}`}>
              {plan.badge && <div className={styles.planBadge}>{plan.badge}</div>}
              <div className={styles.planName}>{plan.name}</div>
              <div className={styles.planPrice}>
                {plan.price[billingCycle] === 0 ? (
                  <span className={styles.priceNum}>₹0</span>
                ) : (
                  <>
                    <span className={styles.priceNum}>₹{plan.price[billingCycle].toLocaleString()}</span>
                    <span className={styles.pricePer}>/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
                  </>
                )}
                {billingCycle === 'yearly' && plan.price.yearly > 0 && (
                  <div className={styles.perMonth}>₹{Math.round(plan.price.yearly / 12)}/month billed annually</div>
                )}
              </div>

              <ul className={styles.featureList}>
                {plan.features.map(f => (
                  <li key={f} className={styles.featureItem}>
                    <span className={styles.checkIcon}>✓</span> {f}
                  </li>
                ))}
                {plan.missing.map(f => (
                  <li key={f} className={`${styles.featureItem} ${styles.missingFeature}`}>
                    <span className={styles.xIcon}>✗</span> {f}
                  </li>
                ))}
              </ul>

              {isPro && plan.id !== 'free' ? (
                <button className={styles.btnSecondary} onClick={handleManageBilling}>
                  Manage Subscription
                </button>
              ) : (
                <button
                  className={plan.ctaStyle === 'primary' ? styles.btnPrimary : styles.btnSecondary}
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={loading || (isPro && plan.id !== 'free')}
                >
                  {loading && plan.ctaStyle === 'primary' ? 'Redirecting...' : isPro && plan.id !== 'free' ? 'Current Plan' : plan.cta}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className={styles.faq}>
          <h2 className={styles.faqTitle}>Frequently asked questions</h2>
          {[
            ['Can I cancel anytime?', 'Yes, you can cancel your Pro subscription at any time. You keep Pro access until the end of your billing period.'],
            ['What payment methods are accepted?', 'We accept all major credit/debit cards via Stripe. UPI and net banking support coming soon.'],
            ['Is my data secure?', 'Your resume data is encrypted at rest in MongoDB Atlas. We never share your data with third parties.'],
            ['How does the AI rewriting work?', 'Our AI analyzes your target job description to extract critical keywords, then uses Claude to rewrite your bullet points to include those keywords naturally while adding quantified impact.'],
          ].map(([q, a]) => (
            <details key={q} className={styles.faqItem}>
              <summary className={styles.faqQ}>{q}</summary>
              <p className={styles.faqA}>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
