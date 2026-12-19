'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import FieldGlobe from './FieldGlobe';
import EventTeaser from './EventTeaser';
import Testimonials from './Testimonials';
import { BrandMark, Icon, type IconName } from './Icons';
import { asset } from './asset';
import { DOCS, DOWNLOADS, FORUM, GITHUB, NEWSLETTER_FORM, docs } from './site';

const workflows: {
  label: string;
  name: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: IconName;
  features: string[];
  link: string;
}[] = [
  {
    label: 'Collect',
    name: 'Formulus',
    eyebrow: 'YOUR FIELD COMPANION',
    title: 'Out there is where it starts.',
    description:
      'Bring custom forms and apps to the field, capture photos and locations, and keep collecting after the signal drops.',
    icon: 'phone',
    features: [
      'Offline-first: By design',
      'Forms that fit your work',
      'Photos, audio & locations',
    ],
    link: docs.formulus,
  },
  {
    label: 'Synchronize',
    name: 'Synkronus',
    eyebrow: 'THE CONNECTION BETWEEN',
    title: 'Get everyone on the same page.',
    description:
      'When a connection comes back, Synkronus pulls observations together through one public API, from phones, desktops, and the web.',
    icon: 'sync',
    features: [
      'One API, many clients',
      'Observation & attachment sync',
      'Self-host on your terms',
    ],
    link: docs.synkronus,
  },
  {
    label: 'Explore',
    name: 'ODE Desktop',
    eyebrow: 'FROM OBSERVATION TO UNDERSTANDING',
    title: 'Make something of what you find.',
    description:
      'Manage observations on your desktop, build a custom app in the workbench, or export with the CLI for your own analysis tools.',
    icon: 'desktop',
    features: [
      'Local data management',
      'Forms & app workbench',
      'CLI exports for analysis',
    ],
    link: docs.odeDesktop,
  },
];

const features = [
  {
    title: 'Custom apps, not just forms',
    description:
      'Design your own screens, steps and logic, then send the app to every phone on your team.',
  },
  {
    title: 'Works offline',
    description:
      'Collect without a signal. Everything is saved on the phone and syncs when you are back online.',
  },
  {
    title: 'Built for long-term studies',
    description:
      'Follow the same people and places over months or years, visit after visit.',
  },
  {
    title: 'Your data, your server',
    description:
      'Host it yourself and keep full control. ODE is free and open source.',
  },
];

function HeroVisual() {
  return (
    <div
      className="hero-visual"
      aria-label="An illustrated globe with the ODE giraffe"
    >
      <FieldGlobe />
      <img className="hero-avatar" src={asset('/brand/avatar.png')} alt="" />
      <img className="hero-bird" src={asset('/brand/birdie.png')} alt="" />
      <div className="sync-card">
        <span className="sync-card-icon">
          <Icon name="check" size="var(--icon-size-site-18)" />
        </span>
        <div>
          <strong>Ready to sync</strong>
          <span>When a connection returns.</span>
        </div>
      </div>
    </div>
  );
}

function WorkflowPreview({ active }: { active: number }) {
  if (active === 0)
    return (
      <div className="workflow-preview collect-preview">
        <div className="preview-window-top">
          <span>
            <i />
            <i />
            <i />
          </span>
          <span>FORMULUS / FIELD KIT</span>
          <Icon name="offline" size="var(--icon-size-sm)" />
        </div>
        <div className="mini-form">
          <span className="small-eyebrow">ENVIRONMENTAL MONITORING</span>
          <h4>
            A closer look at
            <br />
            the world around us.
          </h4>
          <div className="mini-form-row">
            <span>
              <Icon name="pin" size="var(--icon-size-site-15)" /> Location
              captured
            </span>
            <Icon name="check" size="var(--icon-size-site-14)" />
          </div>
          <div className="mini-form-row">
            <span>
              <Icon name="leaf" size="var(--icon-size-site-15)" /> Woodland
              habitat
            </span>
            <Icon name="check" size="var(--icon-size-site-14)" />
          </div>
          <div className="mini-save">
            Observation saved <Icon name="check" size="var(--icon-size-sm)" />
          </div>
          <span className="preview-caption">
            Sample interface · works without a network
          </span>
        </div>
      </div>
    );
  if (active === 1)
    return (
      <div className="workflow-preview sync-preview">
        <div className="preview-window-top">
          <span>
            <i />
            <i />
            <i />
          </span>
          <span>SYNKRONUS / CONNECTED</span>
          <Icon name="sync" size="var(--icon-size-sm)" />
        </div>
        <div className="sync-diagram">
          <div className="device-nodes">
            <span>
              <Icon name="phone" size="var(--icon-size-site-25)" />
            </span>
            <span>
              <Icon name="desktop" size="var(--icon-size-site-25)" />
            </span>
            <span>
              <Icon name="code" size="var(--icon-size-site-25)" />
            </span>
          </div>
          <div className="connection-lines" />
          <div className="server-node">
            <BrandMark />
            <strong>Synkronus</strong>
            <span>One shared API</span>
          </div>
          <span className="preview-caption">
            Your devices. Your server. In sync.
          </span>
        </div>
      </div>
    );
  return (
    <div className="workflow-preview explore-preview">
      <div className="preview-window-top">
        <span>
          <i />
          <i />
          <i />
        </span>
        <span>ODE DESKTOP / OBSERVATIONS</span>
        <Icon name="desktop" size="var(--icon-size-sm)" />
      </div>
      <div className="mini-table">
        <div className="mini-table-heading">
          <span>Field observations</span>
          <span>Sample dataset</span>
        </div>
        <div className="table-row table-head">
          <span>OBSERVATION</span>
          <span>HABITAT</span>
          <span>STATUS</span>
        </div>
        {['Woodland', 'Wetland', 'Grassland', 'Woodland'].map(
          (habitat, index) => (
            <div className="table-row" key={index}>
              <span>OBS–00{index + 1}</span>
              <span>{habitat}</span>
              <span className="table-status">
                <Icon name="check" size="var(--icon-size-xs)" /> Synced
              </span>
            </div>
          ),
        )}
        <div className="mini-export">
          <Icon name="layers" size="var(--icon-size-site-17)" />
          <span>Export when you need it.</span>
          <Icon name="diagonal" size="var(--icon-size-site-15)" />
        </div>
      </div>
    </div>
  );
}

function WorkflowPanelContent({ index }: { index: number }) {
  const workflow = workflows[index];
  return (
    <>
      <div className="workflow-copy">
        <span className="product-name">
          <span className="product-icon">
            <Icon name={workflow.icon} size="var(--icon-size-site-22)" />
          </span>
          {workflow.name}
        </span>
        <span className="small-eyebrow">{workflow.eyebrow}</span>
        <h3>{workflow.title}</h3>
        <p>{workflow.description}</p>
        <ul>
          {workflow.features.map((feature) => (
            <li key={feature}>
              <Icon name="check" size="var(--icon-size-site-15)" />
              {feature}
            </li>
          ))}
        </ul>
        <a
          className="inline-link"
          href={workflow.link}
          target="_blank"
          rel="noreferrer"
        >
          Explore {workflow.name}{' '}
          <Icon name="diagonal" size="var(--icon-size-site-17)" />
        </a>
      </div>
      <div className="workflow-art">
        <span className="workflow-art-grid" aria-hidden="true" />
        <img
          className="workflow-mascot"
          src={asset(
            ['/brand/field.png', '/brand/developer.png', '/brand/planner.png'][
              index
            ],
          )}
          alt=""
        />
        <WorkflowPreview active={index} />
      </div>
    </>
  );
}

export default function Home() {
  const [activeWorkflow, setActiveWorkflow] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  function onTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % workflows.length;
    else if (event.key === 'ArrowLeft')
      next = (index + workflows.length - 1) % workflows.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = workflows.length - 1;
    else return;
    event.preventDefault();
    setActiveWorkflow(next);
    tabsRef.current[next]?.focus();
  }

  return (
    <>
      <section
        className="hero hero-centered container"
        aria-labelledby="hero-title"
      >
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">
            <span className="status-dot" /> A SYMPHONY OF DATA INSTRUMENTS
          </span>
          <h1 id="hero-title" className="hero-title-statement">
            Open source tools for building your own{' '}
            <span className="anywhere">
              data collection apps.
              <svg
                viewBox="0 0 470 22"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M5 15Q210-1 465 11M43 20Q260 7 405 17" />
              </svg>
            </span>
          </h1>
          <p className="hero-description">
            Go beyond forms. Build an app that fits your work, use it offline on
            Android and iOS, and sync to a server you control.
          </p>
          <div className="hero-actions">
            <a
              className="button button-lime"
              href={DOWNLOADS}
              target="_blank"
              rel="noreferrer"
            >
              Download the app{' '}
              <Icon name="diagonal" size="var(--icon-size-site-19)" />
            </a>
            <a
              className="button button-outline"
              href={DOCS}
              target="_blank"
              rel="noreferrer"
            >
              Read the documentation{' '}
              <Icon name="diagonal" size="var(--icon-size-site-19)" />
            </a>
          </div>
        </div>
        <HeroVisual />
      </section>
      <section
        className="purpose-strip"
        aria-label="Made for many kinds of fieldwork"
      >
        <div className="container purpose-inner">
          <p>
            Built for <br />
            <strong>field work.</strong>
          </p>
          <span>
            <Icon name="leaf" size="var(--icon-size-site-22)" /> Conservation
          </span>
          <span>
            <Icon name="heart" size="var(--icon-size-site-22)" /> Public health
          </span>
          <span>
            <Icon name="people" size="var(--icon-size-site-22)" /> Communities
          </span>
          <span>
            <Icon name="flask" size="var(--icon-size-site-22)" /> Research
          </span>
          <span className="purpose-more">
            And other field work{' '}
            <Icon name="diagonal" size="var(--icon-size-sm)" />
          </span>
        </div>
      </section>
      <section className="container home-section" aria-labelledby="about-title">
        <div className="home-section-heading">
          <span className="eyebrow">ABOUT ODE</span>
          <h2 id="about-title">The Open Data Ensemble</h2>
          <p>
            ODE (pronounced like “code”, without the “C”) is a set of open
            source tools for building data collection apps and running them on
            mobile devices. You design the app. ODE takes care of storage, sync
            and the infrastructure behind it.
          </p>
        </div>
        <div className="home-grid home-grid-4">
          {features.map((feature) => (
            <div className="home-grid-item" key={feature.title}>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        className="platform-section home-section container"
        id="platform"
        aria-labelledby="platform-title"
      >
        <div className="home-section-heading">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2 id="platform-title">
            Build. Collect. <span className="serif-word">Sync.</span>
          </h2>
          <p>Three tools that work together, from the field to your desk.</p>
        </div>
        <div
          className="workflow-tabs"
          role="tablist"
          aria-label="Explore the ODE workflow"
        >
          {workflows.map((item, index) => (
            <button
              key={item.label}
              ref={(element) => {
                tabsRef.current[index] = element;
              }}
              id={`workflow-tab-${index}`}
              role="tab"
              aria-selected={activeWorkflow === index}
              aria-controls={`workflow-panel-${index}`}
              tabIndex={activeWorkflow === index ? 0 : -1}
              className={activeWorkflow === index ? 'active' : ''}
              onClick={() => setActiveWorkflow(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <span className="tab-number">0{index + 1}</span>
              <Icon name={item.icon} size="var(--icon-size-md)" />
              <span>{item.label}</span>
              <Icon name="arrow" size="var(--icon-size-site-19)" />
            </button>
          ))}
        </div>
        {workflows.map((workflow, index) => {
          const selected = activeWorkflow === index;
          return (
            <div
              key={workflow.label}
              className={
                selected ? `workflow-panel workflow-panel-${index}` : undefined
              }
              role="tabpanel"
              id={`workflow-panel-${index}`}
              aria-labelledby={`workflow-tab-${index}`}
              hidden={!selected}
              tabIndex={selected ? 0 : undefined}
            >
              {selected && <WorkflowPanelContent index={index} />}
            </div>
          );
        })}
      </section>
      <EventTeaser />
      <Testimonials />
      <section
        className="container home-section"
        aria-labelledby="involved-title"
      >
        <div className="home-section-heading">
          <span className="eyebrow">GET INVOLVED</span>
          <h2 id="involved-title">Get involved</h2>
          <p>
            There is a place for you whether you write code, run studies, or
            collect data in the field.
          </p>
        </div>
        <div className="home-grid home-grid-2">
          <div className="home-card">
            <h3>Are you a developer?</h3>
            <p>
              Help us improve the ODE documentation, share a new idea or
              question on GitHub, or contribute to open source components.
            </p>
            <a
              className="inline-link"
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
            >
              Contribute on GitHub{' '}
              <Icon name="diagonal" size="var(--icon-size-site-17)" />
            </a>
          </div>
          <div className="home-card">
            <h3>Are you a researcher or data practitioner?</h3>
            <p>
              Share your expertise on the Forum and give feedback on features
              and workflows.
            </p>
            <a
              className="inline-link"
              href={FORUM}
              target="_blank"
              rel="noreferrer"
            >
              Join the Forum{' '}
              <Icon name="diagonal" size="var(--icon-size-site-17)" />
            </a>
          </div>
        </div>
      </section>
      <section className="cta-section" aria-labelledby="cta-title">
        <div className="container cta-inner">
          <h2 id="cta-title">
            Open source tools for building your own{' '}
            <span className="serif-word">data collection apps.</span>
          </h2>
          <div className="cta-actions">
            <a
              className="button button-dark"
              href={DOWNLOADS}
              target="_blank"
              rel="noreferrer"
            >
              Download the app{' '}
              <Icon name="diagonal" size="var(--icon-size-site-19)" />
            </a>
            <a
              className="button button-outline"
              href={DOCS}
              target="_blank"
              rel="noreferrer"
            >
              Read the documentation{' '}
              <Icon name="diagonal" size="var(--icon-size-site-19)" />
            </a>
          </div>
          <form
            className="newsletter-form"
            action={NEWSLETTER_FORM}
            method="post"
          >
            <label htmlFor="newsletter-email">
              Sign up for the ODE newsletter to get the latest updates.
            </label>
            <div>
              <input
                id="newsletter-email"
                type="email"
                name="email_address"
                placeholder="Email address"
                autoComplete="email"
                required
              />
              <button className="button button-dark" type="submit">
                Subscribe
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
