'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Professional Trader',
    avatar: 'SC',
    rating: 5,
    text: '"Bit trading has transformed my trading experience. The platform is fast, reliable, and the fees are unbeatable. Highly recommended!"',
  },
  {
    id: 2,
    name: 'Michael Rodriguez',
    role: 'Crypto Investor',
    avatar: 'MR',
    rating: 5,
    text: '"The security features give me peace of mind, and the user interface is intuitive. Best trading platform I\'ve used."',
  },
  {
    id: 3,
    name: 'Emma Thompson',
    role: 'Day Trader',
    avatar: 'ET',
    rating: 5,
    text: '"Real-time data and lightning-fast execution. This is exactly what I needed for my trading strategy. Excellent service!"',
  },
  {
    id: 4,
    name: 'David Park',
    role: 'Forex Trader',
    avatar: 'DP',
    rating: 5,
    text: '"Professional tools at competitive prices. The customer support team is responsive and helpful. A+ experience!"',
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1">
      {[...Array(rating)].map((_, i) => (
        <span key={i} className="text-yellow-400">
          ★
        </span>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Get 3 visible testimonials
  const getVisibleTestimonials = () => {
    const visible = [];
    for (let i = 0; i < Math.min(3, testimonials.length); i++) {
      visible.push(testimonials[(currentIndex + i) % testimonials.length]);
    }
    return visible;
  };

  return (
    <section className="py-20 px-4 bg-card">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-primary">What</span> Traders{' '}
            <span className="text-secondary">Say</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Join thousands of satisfied traders worldwide
          </p>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {getVisibleTestimonials().map((testimonial) => (
              <div
                key={testimonial.id}
                className="bg-background border border-border rounded-lg p-6 hover:border-primary transition"
              >
                <StarRating rating={testimonial.rating} />
                <p className="text-muted-foreground italic my-4">{testimonial.text}</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center font-bold text-white">
                    {testimonial.avatar[0]}
                  </div>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-center items-center gap-8">
            <button
              onClick={prevSlide}
              className="w-10 h-10 rounded-full bg-primary hover:bg-primary/80 transition flex items-center justify-center"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition ${
                    index === currentIndex
                      ? 'bg-secondary w-8'
                      : 'bg-muted hover:bg-muted-foreground'
                  }`}
                ></button>
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="w-10 h-10 rounded-full bg-primary hover:bg-primary/80 transition flex items-center justify-center"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
