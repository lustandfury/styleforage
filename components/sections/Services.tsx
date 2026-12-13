import React from 'react';
import { Link } from 'react-router-dom';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { Testimonials } from './Testimonials';
import { SERVICES } from '../../data/services';
import type { Service } from '../../types';

function priceText(service: Service): string {
  if (service.id === 'corporate-workshops') return 'Custom';
  if (service.priceVariants) return `From $${service.priceVariants.online}`;
  return `$${service.price}`;
}

/**
 * One-time projects: the original services, now secondary to membership.
 * Event Edit and membership are left out (unlisted) since they appear as tiers above.
 */
export const Services: React.FC = () => {
  const projects = SERVICES.filter((service) => !service.unlisted);

  return (
    <section className="bg-sand-50 pb-20 md:pb-32">
      <FadeInOnScroll>
        <div className="container mx-auto px-4">
          <div className="border-t border-stone-200 pt-10 md:pt-14">
            <div className="md:flex md:items-end md:justify-between gap-8 mb-6 md:mb-8">
              <h3 className="font-serif font-bold text-2xl md:text-3xl text-stone-900" style={{ fontWeight: 700 }}>
                Prefer a one-time project?
              </h3>
              <p className="text-stone-500 text-sm md:text-base max-w-sm mt-2 md:mt-0">
                Start with a single project. Many clients do, then stay on as members.{' '}
                <a href="/contact" className="text-sage-600 hover:text-sage-700 underline underline-offset-2 cursor-pointer">
                  Ask me anything.
                </a>
              </p>
            </div>

            <ul className="divide-y divide-stone-200 border-y border-stone-200">
              {projects.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/book/${service.id}`}
                    id={`service-${service.id}`}
                    className="group grid grid-cols-[1fr_auto] md:grid-cols-[16rem_1fr_auto] gap-x-6 gap-y-1 py-5 md:py-6 items-baseline cursor-pointer"
                  >
                    <span className="font-serif font-bold text-lg md:text-xl text-stone-900 group-hover:text-sage-700 transition-colors" style={{ fontWeight: 700 }}>
                      {service.title}
                    </span>
                    <span className="hidden md:block text-stone-500 text-sm leading-relaxed">{service.description}</span>
                    <span className="flex items-baseline gap-3 justify-self-end">
                      <span className="font-serif font-bold text-lg text-stone-900 whitespace-nowrap">{priceText(service)}</span>
                      <span className="text-stone-400 group-hover:text-stone-900 group-hover:translate-x-1 transition-all" aria-hidden>→</span>
                    </span>
                    <span className="md:hidden col-span-2 text-stone-500 text-sm leading-relaxed">{service.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Testimonials />
        </div>
      </FadeInOnScroll>
    </section>
  );
};
