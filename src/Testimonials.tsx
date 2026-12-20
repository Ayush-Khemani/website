'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { asset } from './asset';
import { Icon } from './Icons';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  avatarUrl: string;
}

function isTestimonial(entry: unknown): entry is Testimonial {
  if (typeof entry !== 'object' || entry === null) return false;
  const record = entry as Record<string, unknown>;
  return ['id', 'name', 'role', 'company', 'quote', 'avatarUrl'].every(
    (key) => {
      const value = record[key];
      return typeof value === 'string' && value.trim().length > 0;
    },
  );
}

const DEFAULT_AVATAR = '/brand/avatar.png';

function mediaSrc(url: string) {
  if (url.startsWith('data:') || /^https?:\/\//.test(url)) return url;
  return asset(url);
}

// Previous releases saved these demo IDs alongside locally submitted entries.
const LEGACY_DEMO_IDS = new Set(['1', '2', '3', '4', '5']);

const STORAGE_KEY = 'ode-testimonials';
const RECOVERY_STORAGE_KEY = `${STORAGE_KEY}-recovery`;
const CARD_WIDTH = 420;
const SCROLL_SPEED = 0.3;

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [hasLoadedTestimonials, setHasLoadedTestimonials] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [offset, setOffset] = useState(0);

  const closeForm = useCallback(() => setIsFormOpen(false), []);

  const unreadableStorageRef = useRef<string | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const resumeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load testimonials from localStorage
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) return;
      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        unreadableStorageRef.current = stored;
        return;
      }
      setTestimonials(
        parsed
          .filter(isTestimonial)
          .filter((entry) => !LEGACY_DEMO_IDS.has(entry.id)),
      );
    } catch (e) {
      unreadableStorageRef.current = stored;
      console.warn('Failed to load testimonials from localStorage:', e);
    } finally {
      setHasLoadedTestimonials(true);
    }
  }, []);

  // Save testimonials to localStorage
  useEffect(() => {
    if (!hasLoadedTestimonials) return;
    const unreadable = unreadableStorageRef.current;
    // Keep unrecognized data untouched until a new submission needs saving.
    if (unreadable !== null && testimonials.length === 0) return;
    try {
      if (unreadable !== null) {
        const recovery = localStorage.getItem(RECOVERY_STORAGE_KEY);
        if (recovery !== null && recovery !== unreadable) {
          throw new Error(
            'An earlier testimonial recovery value already exists.',
          );
        }
        localStorage.setItem(RECOVERY_STORAGE_KEY, unreadable);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(testimonials));
      unreadableStorageRef.current = null;
    } catch (e) {
      console.warn('Failed to save testimonials to localStorage:', e);
    }
  }, [hasLoadedTestimonials, testimonials]);

  // Continuous scroll animation
  useEffect(() => {
    if (isPaused || testimonials.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const animate = () => {
      const now = Date.now();
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      setOffset((prev) => prev + SCROLL_SPEED * (delta / 16));
      animationRef.current = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };

    const updateAnimation = () => {
      stopAnimation();
      if (reducedMotion.matches) return;
      lastTimeRef.current = Date.now();
      animationRef.current = requestAnimationFrame(animate);
    };

    updateAnimation();
    reducedMotion.addEventListener('change', updateAnimation);

    return () => {
      stopAnimation();
      reducedMotion.removeEventListener('change', updateAnimation);
    };
  }, [isPaused, testimonials.length]);

  // Cleanup resume timer on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const pauseTemporarily = () => {
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, 3000);
  };

  const handlePrev = () => {
    setOffset((prev) => prev - CARD_WIDTH);
    pauseTemporarily();
  };

  const handleNext = () => {
    setOffset((prev) => prev + CARD_WIDTH);
    pauseTemporarily();
  };

  const handleMouseEnter = () => setIsPaused(true);
  const handleMouseLeave = () => {
    if (resumeTimerRef.current) return;
    setIsPaused(false);
  };

  const tripledTestimonials = [
    ...testimonials,
    ...testimonials,
    ...testimonials,
  ];

  const loopWidth = testimonials.length * CARD_WIDTH;

  return (
    <>
      <section
        className="testimonials-section container section-space"
        aria-labelledby={
          testimonials.length > 0 ? 'testimonials-title' : undefined
        }
        aria-label={
          testimonials.length === 0 ? 'Share your experience' : undefined
        }
      >
        {testimonials.length > 0 && (
          <>
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR EXPERIENCE</span>
                <h2 id="testimonials-title">
                  Working with ODE
                  <br />
                  <span className="serif-word">in your own words.</span>
                </h2>
              </div>
              <p>
                These entries are saved in this browser.
                <br />
                They are not published to the website.
              </p>
            </div>

            <div
              className="testimonials-carousel"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                className="carousel-nav carousel-nav-prev"
                onClick={handlePrev}
                aria-label="Previous testimonials"
              >
                <Icon name="arrow" size="var(--icon-size-site-19)" />
              </button>

              <div className="testimonials-track-container">
                <div
                  className="testimonials-track"
                  style={{
                    transform: `translateX(${-(((offset % loopWidth) + loopWidth) % loopWidth)}px)`,
                    transition: isPaused ? 'transform 0.5s ease-out' : 'none',
                    willChange: 'transform',
                  }}
                >
                  {tripledTestimonials.map((testimonial, idx) => (
                    <div
                      key={`${testimonial.id}-${idx}`}
                      className="testimonial-card"
                    >
                      <div className="testimonial-quote">
                        "{testimonial.quote}"
                      </div>
                      <div className="testimonial-footer">
                        <img
                          src={mediaSrc(
                            testimonial.avatarUrl || DEFAULT_AVATAR,
                          )}
                          alt=""
                          className="testimonial-avatar"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = mediaSrc(DEFAULT_AVATAR);
                          }}
                        />
                        <div className="testimonial-author">
                          <strong>{testimonial.name}</strong>
                          <span>{testimonial.role}</span>
                          <span className="testimonial-company">
                            {testimonial.company}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                className="carousel-nav carousel-nav-next"
                onClick={handleNext}
                aria-label="Next testimonials"
              >
                <Icon name="arrow" size="var(--icon-size-site-19)" />
              </button>
            </div>
          </>
        )}

        <div className="testimonials-footer">
          <button
            className="button button-outline"
            onClick={() => setIsFormOpen(true)}
          >
            Share Your Experience{' '}
            <Icon name="diagonal" size="var(--icon-size-site-18)" />
          </button>
        </div>
      </section>

      {isFormOpen && (
        <TestimonialForm
          onClose={closeForm}
          onSubmit={(newTestimonial: Testimonial) => {
            setTestimonials([...testimonials, newTestimonial]);
            setIsFormOpen(false);
          }}
        />
      )}
    </>
  );
}

/* Testimonial Form Modal */

interface TestimonialFormProps {
  onClose: () => void;
  onSubmit: (testimonial: Testimonial) => void;
}

function TestimonialForm({ onClose, onSubmit }: TestimonialFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeDialog = () => dialogRef.current?.close();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    company: '',
    quote: '',
  });
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    const allowedTypes = ['image/png', 'image/jpeg'];
    if (!file) return;

    setPhotoPreview('');
    if (!allowedTypes.includes(file.type)) {
      input.value = '';
      setErrors((prev) => ({
        ...prev,
        photo: 'Only PNG and JPG images are allowed',
      }));

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      input.value = '';
      setErrors((prev) => ({
        ...prev,
        photo: 'File size must be 5MB or less',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (input.files?.[0] !== file) return;
      setPhotoPreview((reader.result as string) ?? '');
      setErrors((prev) => ({ ...prev, photo: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!validateEmail(formData.email))
      newErrors.email = 'Invalid email format';
    if (!formData.quote.trim()) newErrors.quote = 'Quote is required';
    if (formData.quote.length > 500)
      newErrors.quote = 'Quote must be 500 characters or less';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    const newTestimonial: Testimonial = {
      id: Date.now().toString(),
      name: formData.name.trim(),
      role: formData.role.trim() || 'Team Member',
      company: formData.company.trim() || 'Community',
      quote: formData.quote.trim(),
      avatarUrl: photoPreview || DEFAULT_AVATAR,
    };

    setTimeout(() => {
      onSubmit(newTestimonial);
      setIsSubmitting(false);
    }, 300);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value ?? '' }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement;

    dialog.addEventListener('close', onClose);

    // React Strict Mode replays effects in development. Only open the
    // dialog when it is not already modal so the replay stays idempotent.
    if (!dialog.open) {
      dialog.showModal();
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('modal-open');

    return () => {
      dialog.removeEventListener('close', onClose);

      // Do not call dialog.close() here. During Strict Mode's effect replay,
      // its queued close event can fire after the listener is attached again
      // and immediately close the newly opened form.
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus({ preventScroll: true });
      }

      document.body.style.overflow = originalOverflow;
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="testimonial-modal"
      aria-labelledby="testimonial-form-title"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          closeDialog();
      }}
    >
      <div className="testimonial-modal-header">
        <h3 id="testimonial-form-title">Share Your Experience</h3>
        <button
          className="modal-close"
          type="button"
          onClick={closeDialog}
          aria-label="Close form"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <form
        id="testimonial-form"
        className="testimonial-form"
        onSubmit={handleSubmit}
      >
        <p className="page-text">
          Your entry stays in this browser. It is not sent to ODE or published.
        </p>
        {/* Photo upload */}
        <div className="form-group photo-group">
          <label className="form-label-static">Profile Photo</label>
          <div className="photo-upload">
            <label htmlFor="photo" className="photo-upload-label">
              <div className="photo-upload-preview">
                <img
                  src={photoPreview || asset(DEFAULT_AVATAR)}
                  alt={photoPreview ? 'Profile preview' : ''}
                />
              </div>
              <div className="photo-upload-text">
                <strong>
                  {photoPreview ? 'Change photo' : 'Upload a photo'}
                </strong>
                <span>PNG or JPG · Max 5MB</span>
              </div>
            </label>
            <input
              type="file"
              id="photo"
              accept="image/png, image/jpeg"
              onChange={handlePhotoUpload}
              className="photo-upload-input"
            />
          </div>
          {errors.photo && <span className="error-text">{errors.photo}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">
              Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name ?? ''}
              onChange={handleChange}
              className={errors.name ? 'error' : ''}
              placeholder="Your full name"
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email ?? ''}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="you@example.com"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="role">Role</label>
            <input
              type="text"
              id="role"
              name="role"
              value={formData.role ?? ''}
              onChange={handleChange}
              placeholder="e.g., Field Researcher"
            />
          </div>

          <div className="form-group">
            <label htmlFor="company">Organization</label>
            <input
              type="text"
              id="company"
              name="company"
              value={formData.company ?? ''}
              onChange={handleChange}
              placeholder="e.g., Conservation Group"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="quote">
            Your Experience <span className="required">*</span>
            <span className="char-count">{formData.quote.length}/500</span>
          </label>
          <textarea
            id="quote"
            name="quote"
            value={formData.quote ?? ''}
            onChange={handleChange}
            maxLength={500}
            rows={4}
            placeholder="Tell us about your experience with ODE..."
            className={errors.quote ? 'error' : ''}
          />
          {errors.quote && <span className="error-text">{errors.quote}</span>}
        </div>
      </form>

      <div className="testimonial-modal-footer">
        <button
          type="button"
          className="button button-outline"
          onClick={closeDialog}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          form="testimonial-form"
          className="button button-lime"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Testimonial'}{' '}
          <Icon name="check" size="var(--icon-size-site-18)" />
        </button>
      </div>
    </dialog>
  );
}
