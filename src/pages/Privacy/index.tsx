import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPage() {
  const updated = 'May 22, 2026'

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
        <ArrowLeft size={15} /> Back to Home
      </Link>

      <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
      <p className="text-slate-500 text-sm mb-10">Last updated: {updated}</p>

      <div className="prose prose-invert prose-slate max-w-none space-y-8 text-slate-300 leading-relaxed">

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">1. Introduction</h2>
          <p>
            Welcome to <strong className="text-white">LingoClip</strong> ("we", "our", or "us"). We are committed to
            protecting your personal information and your right to privacy. This Privacy Policy explains what
            information we collect, how we use it, and what rights you have in relation to it.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">2. Information We Collect</h2>
          <p>We collect the following types of information when you use LingoClip:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong className="text-white">Account information</strong>: username, email address, and hashed password when you register.</li>
            <li><strong className="text-white">Learning data</strong>: saved vocabulary words, video watch progress, subtitle replay history, and flashcard results.</li>
            <li><strong className="text-white">Usage data</strong>: pages visited, features used, and interaction timestamps, collected to improve the service.</li>
            <li><strong className="text-white">Device information</strong>: browser type, operating system, and IP address for security and analytics purposes.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">3. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>Provide, operate, and maintain the LingoClip service.</li>
            <li>Track your learning progress and personalise your experience.</li>
            <li>Send transactional emails (e.g., account confirmation).</li>
            <li>Detect and prevent fraudulent or abusive activity.</li>
            <li>Comply with legal obligations.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">4. Third-Party Services</h2>
          <p>LingoClip integrates with the following third-party services:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>
              <strong className="text-white">YouTube (Google LLC)</strong>: We embed YouTube videos using the YouTube IFrame Player API.
              Your interaction with embedded videos is subject to{' '}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:underline">
                Google's Privacy Policy
              </a>.
            </li>
            <li>
              <strong className="text-white">Google AdSense</strong>: We may display advertisements served by Google AdSense.
              Google may use cookies to show relevant ads based on your browsing. You can opt out via{' '}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:underline">
                Google Ads Settings
              </a>.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">5. Cookies</h2>
          <p>
            We use a single authentication token stored in your browser's local storage to keep you logged in.
            We do not use tracking cookies ourselves. Third-party services such as Google AdSense may set their
            own cookies; please refer to their privacy policies for details.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">6. Data Retention</h2>
          <p>
            We retain your personal data for as long as your account is active. You may delete your account and all
            associated data at any time from the{' '}
            <Link to="/settings" className="text-brand-400 hover:underline">Settings page</Link>.
            Upon deletion, your data is permanently removed from our systems within 30 days.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">7. Your Rights</h2>
          <p>Depending on your location, you may have the following rights regarding your personal data:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong className="text-white">Access</strong>: request a copy of the data we hold about you.</li>
            <li><strong className="text-white">Rectification</strong>: request correction of inaccurate data.</li>
            <li><strong className="text-white">Erasure</strong>: request deletion of your data (available directly via the Settings page).</li>
            <li><strong className="text-white">Portability</strong>: request your data in a machine-readable format.</li>
            <li><strong className="text-white">Objection</strong>: object to certain types of processing.</li>
          </ul>
          <p className="mt-3">To exercise any of these rights, contact us at the email below.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">8. Data Security</h2>
          <p>
            We implement industry-standard security measures including password hashing (bcrypt), JWT-based
            authentication, and HTTPS-only communication. However, no method of transmission over the internet
            is 100% secure, and we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">9. Children's Privacy</h2>
          <p>
            LingoClip is not directed at children under the age of 13. We do not knowingly collect personal
            information from children. If you believe a child has provided us with personal information, please
            contact us and we will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">10. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of significant changes by
            updating the "Last updated" date at the top of this page. Continued use of LingoClip after changes
            constitutes acceptance of the updated policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">11. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy or your data, please contact us at:{' '}
            <a href="mailto:privacy@lingoclip.com" className="text-brand-400 hover:underline">
              privacy@lingoclip.com
            </a>
          </p>
        </section>

      </div>

      <div className="mt-12 pt-8 border-t border-surface-700 text-center text-slate-600 text-sm">
        © {new Date().getFullYear()} LingoClip. All rights reserved.
      </div>
    </div>
  )
}
