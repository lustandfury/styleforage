import React from 'react';
import { FadeInOnScroll } from '../FadeInOnScroll';

export const ProblemSection: React.FC = () => (
  <section data-nav-theme="dark" className="py-16 md:py-24 mobile-menu-leather">
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <div className="flex items-start gap-8">
          <div className="flex-1 max-w-2xl space-y-4 text-sage-200 text-sm md:text-base leading-relaxed font-light">
            <p className="font-serif text-white text-xl md:text-2xl font-bold" style={{ fontWeight: 700 }}>Your life is full by design.</p>
            <p><span className="text-white font-medium">Your life keeps moving.</span> New roles, keynotes, board offsites, and international trips bring different rooms and expectations. Your wardrobe has to keep pace.</p>
            <p><span className="text-white font-medium">Your attention is already spoken for.</span> Keeping track of what you own, what’s missing, what fits, and what needs to be ready takes time you’d rather give to the work and life ahead.</p>
            <p><span className="text-white font-medium">Dress for the moment.</span> Then come the moments that matter. The presentation. The gala. The family photo. The trip. And instead of feeling ready, you're scrambling, settling, or showing up in something that's fine but not right.</p>
          </div>
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
