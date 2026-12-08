'use client';

import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  Globe,
  CheckCircle2,
  Download,
  FileText,
  Eye,
  Github,
  Linkedin,
  Mail,
  Menu,
  Pencil,
  Phone,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import {
  DEFAULT_PHOTO,
  defaultPortfolioContent,
  type PortfolioContent,
  withDefaults,
} from '@/data/portfolio-content';
import { MagneticLink } from '@/components/motion/MagneticLink';
import { MarketBackground } from '@/components/motion/MarketBackground';
import { Reveal } from '@/components/motion/Reveal';

const allNavItems = ['Home', 'About', 'Experience', 'Internships', 'Projects', 'Education', 'Certifications', 'Skills', 'Contact'];

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function idFrom(label: string) {
  return label.toLowerCase();
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

type UploadKind = 'photo' | 'resume';
type UploadState = { status: 'idle' | 'working' | 'done' | 'error'; message?: string };

/** Shrinks large photos in the browser so uploads stay fast and small. */
async function preparePhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (blob) return blob;
  } catch {
    // Fall through and upload the original file.
  }
  return file;
}

async function uploadFile(kind: UploadKind, file: File): Promise<string> {
  const body = kind === 'photo' ? await preparePhoto(file) : file;
  const type = kind === 'photo' ? (body.type || file.type) : (file.type || 'application/pdf');
  const response = await fetch(`/api/portfolio/file?kind=${kind}`, {
    method: 'PUT',
    headers: { 'content-type': type, 'x-file-name': encodeURIComponent(file.name) },
    body,
  });
  const payload = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!response.ok || !payload.url) throw new Error(payload.error ?? 'Upload failed. Please try again.');
  return payload.url;
}

function UploadCard({
  kind,
  title,
  hint,
  accept,
  preview,
  onUploaded,
}: {
  kind: UploadKind;
  title: string;
  hint: string;
  accept: string;
  preview: React.ReactNode;
  onUploaded: (url: string) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>({ status: 'idle' });
  const [dragging, setDragging] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    setState({ status: 'working', message: 'Uploading…' });
    try {
      const url = await uploadFile(kind, file);
      await onUploaded(url);
      setState({ status: 'done', message: 'Updated and live on your site.' });
    } catch (error) {
      setState({ status: 'error', message: error instanceof Error ? error.message : 'Upload failed.' });
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div
      className={`upload-card${dragging ? ' is-dragging' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => { event.preventDefault(); setDragging(false); void handle(event.dataTransfer.files[0]); }}
    >
      <div className="upload-preview">{preview}</div>
      <div className="upload-body">
        <strong>{title}</strong>
        <span>{hint}</span>
        <button type="button" className="upload-button" onClick={() => inputRef.current?.click()} disabled={state.status === 'working'}>
          <Upload size={15} /> {state.status === 'working' ? 'Uploading…' : 'Choose file'}
        </button>
        <input ref={inputRef} type="file" accept={accept} hidden onChange={(event) => void handle(event.target.files?.[0])} />
        {state.message && state.status !== 'working' && (
          <p className={`upload-status ${state.status}`}>
            {state.status === 'done' && <CheckCircle2 size={14} />} {state.message}
          </p>
        )}
      </div>
    </div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

function TiltPortrait({ src }: { src: string }) {
  const reduceMotion = useReducedMotion();
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 160, damping: 18 });
  const springY = useSpring(rotateY, { stiffness: 160, damping: 18 });

  function onMove(event: ReactMouseEvent<HTMLElement>) {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width - 0.5;
    const py = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotateY.set(px * 8);
    rotateX.set(py * -8);
    event.currentTarget.style.setProperty('--shine-x', `${(px + 0.5) * 100}%`);
    event.currentTarget.style.setProperty('--shine-y', `${(py + 0.5) * 100}%`);
  }

  return (
    <motion.figure
      className="portrait-card"
      onMouseMove={onMove}
      onMouseLeave={() => { rotateX.set(0); rotateY.set(0); }}
      style={{ rotateX: springX, rotateY: springY, transformPerspective: 1100 }}
      initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src={src} alt="Lokesh Bora in a professional office setting" />
      <span className="portrait-shine" aria-hidden="true" />
      <figcaption>
        <strong>Lokesh Bora</strong>
        <span>Finance professional · Cork, Ireland</span>
      </figcaption>
    </motion.figure>
  );
}

function spotlight(event: ReactMouseEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let ticking = false;
    function update() {
      ticking = false;
      const line = window.innerHeight * 0.4;
      let current = ids[0];
      for (const id of ids.slice(1)) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [ids]);
  return active;
}

function isWebLink(value: string | undefined): value is string {
  return Boolean(value && /^https?:\/\//i.test(value));
}

/** Shows a description as bullet points when it is written one point per line. */
function ProjectDescription({ text }: { text: string }) {
  const lines = text.split(/\r?\n/).map((line) => line.replace(/^\s*[•*-]\s*/, '').trim()).filter(Boolean);
  if (lines.length > 1) {
    return <ul className="project-description project-points">{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
  }
  return <p className="project-description">{lines[0] ?? ''}</p>;
}

function SectionHeading({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {note && <p className="section-note">{note}</p>}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {multiline ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function OwnerEditor({
  content,
  setContent,
  onClose,
  onSave,
  onUploaded,
  saveState,
}: {
  content: PortfolioContent;
  setContent: React.Dispatch<React.SetStateAction<PortfolioContent>>;
  onClose: () => void;
  onSave: () => void;
  onUploaded: (kind: UploadKind, url: string) => Promise<void>;
  saveState: SaveState;
}) {
  const updateHero = (key: keyof PortfolioContent['hero'], value: string) => {
    setContent((current) => ({ ...current, hero: { ...current.hero, [key]: value } }));
  };

  const updateContact = (key: keyof PortfolioContent['contact'], value: string) => {
    setContent((current) => ({ ...current, contact: { ...current.contact, [key]: value } }));
  };

  return (
    <aside className="editor" aria-label="Owner portfolio editor">
      <div className="editor-top">
        <div>
          <span className="editor-kicker">Owner Studio</span>
          <strong>Edit portfolio</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
        <button
          className="editor-signout"
          type="button"
          onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined); window.location.href = '/'; }}
        >
          Sign out
        </button>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close editor">
          <X size={20} />
        </button>
        </div>
      </div>

      <div className="editor-actions">
        <button className="editor-save" type="button" onClick={onSave} disabled={saveState === 'saving'}>
          <Save size={16} />
          {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : 'Save changes'}
        </button>
        <a className="editor-preview" href="/" target="_blank" rel="noreferrer">
          <Eye size={16} /> Public preview
        </a>
      </div>
      {saveState === 'error' && <p className="editor-error">Couldn’t save yet. Your edits are still here.</p>}

      <div className="editor-scroll">
        <details open>
          <summary>Photo &amp; résumé</summary>
          <div className="upload-grid">
            <UploadCard
              kind="photo"
              title="Home page photo"
              hint="JPG, PNG or WebP. Drag a file here or choose one. It is resized automatically."
              accept="image/jpeg,image/png,image/webp"
              preview={<img src={content.hero.photo || DEFAULT_PHOTO} alt="Current home page photo" />}
              onUploaded={(url) => onUploaded('photo', url)}
            />
            <UploadCard
              kind="resume"
              title="Résumé (PDF)"
              hint="Replaces the résumé visitors download from the home page and contact section. Up to 10 MB."
              accept="application/pdf"
              preview={<a href={content.contact.resume} target="_blank" rel="noreferrer" className="resume-thumb"><FileText size={26} /><span>View current</span></a>}
              onUploaded={(url) => onUploaded('resume', url)}
            />
          </div>
        </details>

        <details>
          <summary>Home &amp; introduction</summary>
          <Field label="Headline" value={content.hero.headline} onChange={(value) => updateHero('headline', value)} />
          <Field label="Tagline" value={content.hero.tagline} onChange={(value) => updateHero('tagline', value)} />
          <Field label="Introduction" multiline value={content.hero.introduction} onChange={(value) => updateHero('introduction', value)} />
        </details>

        <details>
          <summary>Projects</summary>
          {content.projects.map((project, index) => (
            <div className="editor-card" key={project.id}>
              <div className="editor-card-head">
                <strong>{project.title || `Project ${index + 1}`}</strong>
                <button
                  type="button"
                  onClick={() => setContent((current) => ({ ...current, projects: current.projects.filter((item) => item.id !== project.id) }))}
                  aria-label={`Remove ${project.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {(['title', 'type', 'description', 'href', 'linkLabel'] as const).map((key) => (
                <Field
                  key={key}
                  label={key === 'href' ? 'Main link' : key === 'linkLabel' ? 'Main link label' : key[0].toUpperCase() + key.slice(1)}
                  multiline={key === 'description'}
                  value={project[key]}
                  onChange={(value) =>
                    setContent((current) => ({
                      ...current,
                      projects: current.projects.map((item) => item.id === project.id ? { ...item, [key]: value } : item),
                    }))
                  }
                />
              ))}
              {(['websiteUrl', 'dashboardUrl'] as const).map((key) => (
                <Field
                  key={key}
                  label={key === 'websiteUrl' ? 'Website link (optional, https://…)' : 'Dashboard link (optional, https://…)'}
                  value={project[key] ?? ''}
                  onChange={(value) =>
                    setContent((current) => ({
                      ...current,
                      projects: current.projects.map((item) => item.id === project.id ? { ...item, [key]: value.trim() } : item),
                    }))
                  }
                />
              ))}
              <Field
                label="Tools (comma separated)"
                value={project.tools.join(', ')}
                onChange={(value) =>
                  setContent((current) => ({
                    ...current,
                    projects: current.projects.map((item) => item.id === project.id ? { ...item, tools: value.split(',').map((tool) => tool.trim()).filter(Boolean) } : item),
                  }))
                }
              />
            </div>
          ))}
          <button
            className="editor-add"
            type="button"
            onClick={() =>
              setContent((current) => ({
                ...current,
                projects: [...current.projects, { id: newId('project'), title: 'New Project', type: 'Finance Project', description: 'Add a concise project description.', tools: [], href: '#', linkLabel: 'View project' }],
              }))
            }
          >
            <Plus size={16} /> Add project
          </button>
        </details>

        <details>
          <summary>Experience</summary>
          {(['company', 'role', 'department', 'dates', 'location'] as const).map((key) => (
            <Field
              key={key}
              label={key[0].toUpperCase() + key.slice(1)}
              value={content.experience[key]}
              onChange={(value) => setContent((current) => ({ ...current, experience: { ...current.experience, [key]: value } }))}
            />
          ))}
          {(['responsibilities', 'automation', 'alongside'] as const).map((key) => (
            <Field
              key={key}
              label={`${key[0].toUpperCase() + key.slice(1)} (one per line)`}
              multiline
              value={content.experience[key].join('\n')}
              onChange={(value) => setContent((current) => ({ ...current, experience: { ...current.experience, [key]: value.split('\n').filter(Boolean) } }))}
            />
          ))}
        </details>

        <details>
          <summary>Education</summary>
          {content.education.map((item, index) => (
            <div className="editor-card" key={item.id}>
              <div className="editor-card-head">
                <strong>{item.institution || `Education ${index + 1}`}</strong>
                <button
                  type="button"
                  onClick={() => setContent((current) => ({ ...current, education: current.education.filter((education) => education.id !== item.id) }))}
                  aria-label={`Remove ${item.institution}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {(['institution', 'degree', 'detail', 'dates'] as const).map((key) => (
                <Field
                  key={key}
                  label={key[0].toUpperCase() + key.slice(1)}
                  value={item[key]}
                  onChange={(value) => setContent((current) => ({ ...current, education: current.education.map((education) => education.id === item.id ? { ...education, [key]: value } : education) }))}
                />
              ))}
            </div>
          ))}
          <button
            className="editor-add"
            type="button"
            onClick={() => setContent((current) => ({ ...current, education: [...current.education, { id: newId('education'), institution: 'Institution', degree: 'Degree', detail: 'Specialisation', dates: '' }] }))}
          >
            <Plus size={16} /> Add education
          </button>
        </details>

        <details>
          <summary>Internships</summary>
          {(content.internships ?? []).length === 0 && <p className="editor-empty">No internships yet. Add one below. The section stays hidden on your site until it has an entry.</p>}
          {(content.internships ?? []).map((item, index) => (
            <div className="editor-card" key={item.id}>
              <div className="editor-card-head">
                <strong>{item.company || `Internship ${index + 1}`}</strong>
                <button
                  type="button"
                  onClick={() => setContent((current) => ({ ...current, internships: (current.internships ?? []).filter((entry) => entry.id !== item.id) }))}
                  aria-label={`Remove ${item.company}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {(['company', 'role', 'dates', 'location', 'description'] as const).map((key) => (
                <Field
                  key={key}
                  label={key[0].toUpperCase() + key.slice(1)}
                  multiline={key === 'description'}
                  value={item[key]}
                  onChange={(value) => setContent((current) => ({ ...current, internships: (current.internships ?? []).map((entry) => entry.id === item.id ? { ...entry, [key]: value } : entry) }))}
                />
              ))}
            </div>
          ))}
          <button
            className="editor-add"
            type="button"
            onClick={() => setContent((current) => ({ ...current, internships: [...(current.internships ?? []), { id: newId('internship'), company: 'Company', role: 'Intern', dates: '', location: '', description: '' }] }))}
          >
            <Plus size={16} /> Add internship
          </button>
        </details>

        <details>
          <summary>Certifications</summary>
          {(content.certifications ?? []).length === 0 && <p className="editor-empty">No certifications yet. Add one below. The section stays hidden on your site until it has an entry.</p>}
          {(content.certifications ?? []).map((item, index) => (
            <div className="editor-card" key={item.id}>
              <div className="editor-card-head">
                <strong>{item.title || `Certification ${index + 1}`}</strong>
                <button
                  type="button"
                  onClick={() => setContent((current) => ({ ...current, certifications: (current.certifications ?? []).filter((entry) => entry.id !== item.id) }))}
                  aria-label={`Remove ${item.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {(['title', 'issuer', 'year', 'link'] as const).map((key) => (
                <Field
                  key={key}
                  label={key === 'link' ? 'Certificate link (optional)' : key === 'year' ? 'Year (optional)' : key[0].toUpperCase() + key.slice(1)}
                  value={item[key]}
                  onChange={(value) => setContent((current) => ({ ...current, certifications: (current.certifications ?? []).map((entry) => entry.id === item.id ? { ...entry, [key]: value } : entry) }))}
                />
              ))}
            </div>
          ))}
          <button
            className="editor-add"
            type="button"
            onClick={() => setContent((current) => ({ ...current, certifications: [...(current.certifications ?? []), { id: newId('cert'), title: 'New certification', issuer: '', year: '', link: '' }] }))}
          >
            <Plus size={16} /> Add certification
          </button>
        </details>

        <details>
          <summary>Skills</summary>
          {content.skills.map((group) => (
            <div className="editor-card" key={group.id}>
              <div className="editor-card-head">
                <strong>{group.title}</strong>
                <button
                  type="button"
                  onClick={() => setContent((current) => ({ ...current, skills: current.skills.filter((item) => item.id !== group.id) }))}
                  aria-label={`Remove ${group.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <Field label="Group title" value={group.title} onChange={(value) => setContent((current) => ({ ...current, skills: current.skills.map((item) => item.id === group.id ? { ...item, title: value } : item) }))} />
              <Field label="Skills (comma separated)" multiline value={group.items.join(', ')} onChange={(value) => setContent((current) => ({ ...current, skills: current.skills.map((item) => item.id === group.id ? { ...item, items: value.split(',').map((skill) => skill.trim()).filter(Boolean) } : item) }))} />
            </div>
          ))}
          <button
            className="editor-add"
            type="button"
            onClick={() => setContent((current) => ({ ...current, skills: [...current.skills, { id: newId('skill'), title: 'New Skill Group', items: [] }] }))}
          >
            <Plus size={16} /> Add skill group
          </button>
        </details>

        <details>
          <summary>Contact</summary>
          {(['heading', 'note', 'email', 'phone', 'linkedin', 'github', 'resume'] as const).map((key) => (
            <Field
              key={key}
              label={key === 'phone' ? 'Phone number (optional, leave empty to hide)' : key[0].toUpperCase() + key.slice(1)}
              multiline={key === 'note'}
              value={content.contact[key] ?? ''}
              onChange={(value) => updateContact(key, value)}
            />
          ))}
        </details>
      </div>
    </aside>
  );
}

export function PortfolioPage() {
  const [content, setContent] = useState<PortfolioContent>(defaultPortfolioContent);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const internships = content.internships ?? [];
  const certifications = content.certifications ?? [];
  const navItems = useMemo(
    () => allNavItems.filter((item) => (item !== 'Internships' || internships.length > 0) && (item !== 'Certifications' || certifications.length > 0)),
    [internships.length, certifications.length],
  );
  const sectionIds = useMemo(() => navItems.map((item) => item.toLowerCase()), [navItems]);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio', { cache: 'no-store' })
      .then((response) => response.json())
      .then((payload: { content?: PortfolioContent; isOwner?: boolean }) => {
        if (!active) return;
        if (payload.content) setContent(withDefaults(payload.content));
        setIsOwner(Boolean(payload.isOwner));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function saveContent(next: PortfolioContent = content) {
    setSaveState('saving');
    try {
      const response = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(next),
      });
      if (!response.ok) throw new Error('save failed');
      setSaveState('saved');
      window.setTimeout(() => setSaveState('idle'), 1800);
    } catch {
      setSaveState('error');
      throw new Error('Uploaded, but saving the page failed. Press "Save changes" to try again.');
    }
  }

  async function handleUploaded(kind: UploadKind, url: string) {
    const next: PortfolioContent =
      kind === 'photo'
        ? { ...content, hero: { ...content.hero, photo: url } }
        : { ...content, contact: { ...content.contact, resume: url } };
    setContent(next);
    await saveContent(next);
  }

  return (
    <main id="home">
      <MarketBackground />
      <ScrollProgress />
      <a className="skip-link" href="#about">Skip to content</a>

      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Lokesh Bora, home">
          <span>LB</span>
          <strong>Lokesh Bora</strong>
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a key={item} href={`#${idFrom(item)}`} className={activeSection === idFrom(item) ? 'is-active' : undefined} aria-current={activeSection === idFrom(item) ? 'true' : undefined}>
              {item}
            </a>
          ))}
        </nav>

        <div className="header-socials">
          <a href={content.contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>
          {content.contact.github ? (
            <a href={content.contact.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>
          ) : (
            <span className="disabled-social" aria-label="GitHub link not added"><Github size={18} /></span>
          )}
          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {navItems.map((item) => <a key={item} href={`#${idFrom(item)}`} onClick={() => setMenuOpen(false)}>{item}</a>)}
          </nav>
        )}
      </header>

      <section className="hero section-shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <Reveal y={18}><p className="availability"><span /> Finance · Risk · Analytics</p></Reveal>
          <Reveal delay={0.08}><h1 id="hero-title">{content.hero.headline}</h1></Reveal>
          <Reveal delay={0.16} y={24}><p className="hero-tagline">{content.hero.tagline}</p></Reveal>
          <Reveal delay={0.24} y={20}>
            <div className="hero-actions">
              <MagneticLink className="primary-button" href="#projects">Explore my work <ArrowDown size={17} /></MagneticLink>
              <MagneticLink className="text-button" href={content.contact.resume} download>Download résumé <Download size={16} /></MagneticLink>
            </div>
          </Reveal>
        </div>

        <TiltPortrait src={content.hero.photo || DEFAULT_PHOTO} />
      </section>

      <div className="market-strip" aria-hidden="true">
        <div className="market-track">
          {[0, 1].map((copy) => (
            <div className="market-group" key={copy}>
              {['Econometrics', 'Investment Operations', 'Risk Management', 'Data Visualisation', 'Asset Servicing', 'Financial Modelling', 'Power BI', 'Python'].map((label) => (
                <span key={label}>{label}<i /></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="about section-shell" id="about" aria-labelledby="about-title">
        <Reveal><SectionHeading eyebrow="About" title="Finance tells a story. I look for the pattern." /></Reveal>
        <Reveal className="about-grid" delay={0.1}>
          <p className="about-intro">{content.hero.introduction}</p>
          <div className="about-facts">
            <div><span>Current focus</span><strong>Finance, banking &amp; risk</strong></div>
            <div><span>Industry foundation</span><strong>Asset Servicing</strong></div>
            <div><span>Analytical lens</span><strong>Econometrics &amp; data</strong></div>
          </div>
        </Reveal>
      </section>

      <section className="experience section-shell" id="experience" aria-labelledby="experience-title">
        <Reveal><SectionHeading eyebrow="Experience" title="Operational precision at global scale." /></Reveal>
        <Reveal delay={0.1}>
        <article className="experience-card" onMouseMove={spotlight}>
          <div className="experience-summary">
            <p className="company">{content.experience.company}</p>
            <h3 id="experience-title">{content.experience.role}</h3>
            <p>{content.experience.department}</p>
            <div className="experience-meta"><span>{content.experience.dates}</span><span>{content.experience.location}</span></div>
          </div>
          <div className="experience-columns">
            {[
              ['Role & Responsibilities', content.experience.responsibilities],
              ['Automation & Improvement', content.experience.automation],
              ['Alongside Primary Functions', content.experience.alongside],
            ].map(([heading, items]) => (
              <div key={heading as string}>
                <h4>{heading as string}</h4>
                <ul>{(items as string[]).map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </article>
        </Reveal>
      </section>

      {internships.length > 0 && (
        <section className="internships section-shell" id="internships" aria-labelledby="internships-title">
          <Reveal><SectionHeading eyebrow="Internships" title="Early experience, real responsibility." /></Reveal>
          <div className="internship-grid" id="internships-title">
            {internships.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.08} className="internship-reveal">
                <article className="internship-card" onMouseMove={spotlight}>
                  <div className="internship-meta">
                    {item.dates && <span>{item.dates}</span>}
                    {item.location && <span>{item.location}</span>}
                  </div>
                  <p className="internship-company">{item.company}</p>
                  <h3>{item.role}</h3>
                  {item.description && <p className="internship-description">{item.description}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="projects section-shell" id="projects" aria-labelledby="projects-title">
        <Reveal><SectionHeading eyebrow="Projects" title="Research translated into useful, visible work." note="Thesis research, an interactive website and a decision-focused dashboard." /></Reveal>
        <div className="project-grid">
          {content.projects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.08} className="project-reveal">
            <article className="project-card" onMouseMove={spotlight}>
              <p>{project.type}</p>
              <h3>{project.title}</h3>
              <ProjectDescription text={project.description} />
              <div className="tag-list">{project.tools.map((tool) => <span key={tool}>{tool}</span>)}</div>
              {(project.websiteUrl || project.dashboardUrl) && (
                <div className="project-buttons">
                  {isWebLink(project.websiteUrl) && (
                    <a className="project-button" href={project.websiteUrl} target="_blank" rel="noreferrer"><Globe size={15} /> Website</a>
                  )}
                  {isWebLink(project.dashboardUrl) && (
                    <a className="project-button" href={project.dashboardUrl} target="_blank" rel="noreferrer"><BarChart3 size={15} /> Dashboard</a>
                  )}
                </div>
              )}
              {project.href && project.href !== '#' && (
                <a className="project-main-link" href={project.href} target={project.href.startsWith('http') ? '_blank' : undefined} rel={project.href.startsWith('http') ? 'noreferrer' : undefined}>
                  {project.linkLabel} <ArrowUpRight size={17} />
                </a>
              )}
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="education section-shell" id="education" aria-labelledby="education-title">
        <Reveal><SectionHeading eyebrow="Education" title="Academic depth in finance and risk." /></Reveal>
        <div className="education-list" id="education-title">
          {content.education.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.07} y={24}>
            <article>
              <div><p>{item.institution}</p><span>{item.dates}</span></div>
              <h3>{item.degree}</h3>
              <p>{item.detail}</p>
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      {certifications.length > 0 && (
        <section className="certifications section-shell" id="certifications" aria-labelledby="certifications-title">
          <Reveal><SectionHeading eyebrow="Certifications" title="Credentials that back the craft." /></Reveal>
          <div className="cert-grid" id="certifications-title">
            {certifications.map((item, index) => {
              const inner = (
                <>
                  <span className="cert-index">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.issuer}{item.year ? ` · ${item.year}` : ''}</p>
                  {item.link && <span className="cert-link">View certificate <ArrowUpRight size={15} /></span>}
                </>
              );
              return (
                <Reveal key={item.id} delay={index * 0.06} y={24} className="cert-reveal">
                  {item.link ? (
                    <a className="cert-card" href={item.link} target="_blank" rel="noreferrer" onMouseMove={spotlight}>{inner}</a>
                  ) : (
                    <article className="cert-card" onMouseMove={spotlight}>{inner}</article>
                  )}
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      <section className="skills section-shell" id="skills" aria-labelledby="skills-title">
        <Reveal><SectionHeading eyebrow="Skills" title="Tools for analysis. Habits for delivery." /></Reveal>
        <div className="skills-grid" id="skills-title">
          {content.skills.map((group, index) => (
            <Reveal key={group.id} delay={index * 0.08} className="skill-reveal">
            <article onMouseMove={spotlight}>
              <h3>{group.title}</h3>
              <div>{group.items.map((skill) => <span key={skill}>{skill}</span>)}</div>
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-title">
        <Reveal className="section-shell contact-inner">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">{content.contact.heading}</h2>
          <p>{content.contact.note}</p>
          <div className="contact-actions">
            <a className="contact-primary" href={`mailto:${content.contact.email}`}><Mail size={18} /> Email me</a>
            {content.contact.phone?.trim() && (
              <a href={`tel:${content.contact.phone.replace(/[^\d+]/g, '')}`}><Phone size={18} /> {content.contact.phone.trim()}</a>
            )}
            <a href={content.contact.linkedin} target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn</a>
            {content.contact.github && <a href={content.contact.github} target="_blank" rel="noreferrer"><Github size={18} /> GitHub</a>}
            <a href={content.contact.resume} download><Download size={18} /> Résumé</a>
          </div>
          <a className="contact-email" href={`mailto:${content.contact.email}`}>{content.contact.email}<ArrowUpRight /></a>
        </Reveal>
      </section>

      <footer className="site-footer section-shell">
        <strong>Lokesh Bora</strong>
        <span>Finance · Risk · Analytics</span>
        <span>© 2026</span>
      </footer>

      {isOwner && !editorOpen && (
        <button className="owner-button" type="button" onClick={() => setEditorOpen(true)}>
          <Pencil size={16} /> Edit portfolio
        </button>
      )}
      {isOwner && editorOpen && (
        <OwnerEditor content={content} setContent={setContent} onClose={() => setEditorOpen(false)} onSave={() => { void saveContent().catch(() => undefined); }} onUploaded={handleUploaded} saveState={saveState} />
      )}
    </main>
  );
}
