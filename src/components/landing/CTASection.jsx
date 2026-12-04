import React, { useEffect, useState } from 'react';
import { ArrowRight, Mail, MessageSquare } from 'lucide-react';
import SectionContainer from './SectionContainer';
import Button from './Button';

const CTASection = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div>
      {/* Main CTA Banner */}
      <SectionContainer className="bg-lp-sidebar relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="hidden"></div>
          <div className="hidden"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-white mb-6 leading-tight">
              Ready to transform your HR operations?
            </h2>
            <p className="text-lg text-lp-sidebar-muted mb-10 max-w-2xl mx-auto">
              Join thousands of companies simplifying leave management and payroll. Get started with a 14-day free trial today.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                variant="secondary"
                size="lg"
                className="group"
              >
                Get Started Free
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="group"
              >
                Schedule a Demo
                <MessageSquare size={20} />
              </Button>
            </div>

            <p className="text-lp-sidebar-muted text-sm mt-8">
              No credit card required. Full access to all features for 14 days.
            </p>
          </div>
        </div>
      </SectionContainer>

      {/* Newsletter signup section */}
      <SectionContainer className="bg-lp-surface">
        <div className="max-w-2xl mx-auto text-center">
          <div className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h3 className="text-3xl font-semibold text-lp-ink mb-4">Stay updated</h3>
            <p className="text-lp-ink-muted mb-8">
              Get the latest HR insights, feature releases, and best practices delivered to your inbox.
            </p>

            <form className="flex flex-col sm:flex-row gap-4 mb-6">
              <input
                type="email"
                placeholder="your@email.com"
                className="h-11 flex-grow rounded-full border border-lp-border-strong bg-lp-surface px-4 text-sm text-lp-ink shadow-xs placeholder:text-lp-ink-subtle focus:outline-none focus:border-lp-focus focus:shadow-[0_0_0_3px_var(--lp-primary-soft)] transition-colors"
              />
              <button
                type="submit"
                className="h-11 px-5 bg-lp-primary text-white text-[15px] font-medium rounded-full shadow-[0_1px_2px_rgba(37,99,235,.25)] hover:bg-lp-primary-hover transition-colors flex items-center justify-center gap-2 group"
              >
                Subscribe
                <Mail size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
            <p className="text-lp-ink-subtle text-sm">
              We respect your privacy. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </SectionContainer>
    </div>
  );
};

export default CTASection;
