import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  Briefcase,
  Bug,
  Building2,
  Calculator,
  Calendar,
  CalendarDays,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Cloud,
  Code,
  Coffee,
  Compass,
  Eye,
  EyeOff,
  FileText,
  FolderCheck,
  Hammer,
  Handshake,
  Headphones,
  HelpCircle,
  Home,
  Info,
  KanbanSquare,
  Laptop,
  LayoutList,
  LineChart,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  MessageCircleQuestion,
  MessageSquare,
  MinusCircle,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  PiggyBank,
  Plane,
  Play,
  Plus,
  Repeat,
  Search,
  Server,
  Settings,
  Shield,
  Sigma,
  SlidersHorizontal,
  Smartphone,
  Sprout,
  Store,
  Sun,
  Sunrise,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import ajianLogoUrl from '../../assets/images/ajianlabs-logo.png';
import ajianLogoGreenUrl from '../../assets/images/ajianlabs-logo-green.png';
import { useApp } from '../../context/AppContext';
import { AppArea, GateItem } from '../../types/prd';
import { formatNgn } from '../../utils/prdLogic';
import {
  buildGlobalSearchIndex,
  countSearchCategories,
  queryGlobalSearchIndex,
  SearchCategory,
} from '../../utils/searchIndex';

export const AjianLogo: React.FC<{
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}> = ({ variant = 'light', compact = false, className = '' }) => (
  <span className={`inline-flex items-center gap-2.5 min-w-0 select-none ${className}`}>
    <img
      src={variant === 'dark' ? ajianLogoUrl : ajianLogoGreenUrl}
      alt="Ajian Labs"
      className={`${compact ? 'h-6' : 'h-7'} w-auto object-contain shrink-0`}
    />
    {!compact && (
      <span
        className={`text-[18px] leading-none font-semibold tracking-[-0.04em] whitespace-nowrap ${
          variant === 'dark' ? 'text-white' : 'text-[#124527]'
        }`}
      >
        ajian labs
      </span>
    )}
  </span>
);

type GlyphMotionKind = 'float' | 'swing' | 'pop' | 'spin';

const AMBIENT_GLYPHS = new Set([
  'sprout',
  'zap',
  'plane',
  'trending-up',
  'compass',
  'brain',
  'bar-chart-3',
  'line-chart',
  'wallet',
]);

function resolveGlyphMeta(name: string): {
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  motionKind: GlyphMotionKind;
} {
  switch (name) {
    case 'pen-tool':
      return { Icon: PenTool, motionKind: 'swing' };
    case 'code':
      return { Icon: Code, motionKind: 'pop' };
    case 'server':
      return { Icon: Server, motionKind: 'pop' };
    case 'smartphone':
      return { Icon: Smartphone, motionKind: 'pop' };
    case 'bar-chart-3':
      return { Icon: BarChart3, motionKind: 'float' };
    case 'brain':
      return { Icon: Brain, motionKind: 'pop' };
    case 'cloud':
      return { Icon: Cloud, motionKind: 'float' };
    case 'shield':
      return { Icon: Shield, motionKind: 'pop' };
    case 'bug':
      return { Icon: Bug, motionKind: 'swing' };
    case 'layout-list':
      return { Icon: LayoutList, motionKind: 'pop' };
    case 'kanban-square':
      return { Icon: KanbanSquare, motionKind: 'pop' };
    case 'briefcase':
      return { Icon: Briefcase, motionKind: 'swing' };
    case 'megaphone':
      return { Icon: Megaphone, motionKind: 'swing' };
    case 'handshake':
      return { Icon: Handshake, motionKind: 'pop' };
    case 'headphones':
      return { Icon: Headphones, motionKind: 'swing' };
    case 'users':
      return { Icon: Users, motionKind: 'pop' };
    case 'calculator':
      return { Icon: Calculator, motionKind: 'pop' };
    case 'compass':
      return { Icon: Compass, motionKind: 'swing' };
    case 'hammer':
      return { Icon: Hammer, motionKind: 'swing' };
    case 'sigma':
      return { Icon: Sigma, motionKind: 'pop' };
    case 'list-checks':
      return { Icon: ClipboardCheck, motionKind: 'pop' };
    case 'message-circle':
      return { Icon: MessageCircle, motionKind: 'pop' };
    case 'palette':
      return { Icon: Palette, motionKind: 'swing' };
    case 'sprout':
      return { Icon: Sprout, motionKind: 'float' };
    case 'book-open':
      return { Icon: BookOpen, motionKind: 'pop' };
    case 'folder-check':
      return { Icon: FolderCheck, motionKind: 'pop' };
    case 'target':
      return { Icon: Target, motionKind: 'pop' };
    case 'repeat':
      return { Icon: Repeat, motionKind: 'spin' };
    case 'trending-up':
      return { Icon: TrendingUp, motionKind: 'float' };
    case 'store':
      return { Icon: Store, motionKind: 'pop' };
    case 'zap':
      return { Icon: Zap, motionKind: 'float' };
    case 'calendar':
      return { Icon: Calendar, motionKind: 'swing' };
    case 'calendar-range':
      return { Icon: CalendarRange, motionKind: 'swing' };
    case 'coffee':
      return { Icon: Coffee, motionKind: 'swing' };
    case 'clock-2':
    case 'clock-5':
    case 'clock-9':
    case 'clock-12':
      return { Icon: Clock, motionKind: 'swing' };
    case 'sunrise':
      return { Icon: Sunrise, motionKind: 'float' };
    case 'sun':
      return { Icon: Sun, motionKind: 'spin' };
    case 'moon':
      return { Icon: Moon, motionKind: 'swing' };
    case 'calendar-days':
      return { Icon: CalendarDays, motionKind: 'swing' };
    case 'clipboard-check':
      return { Icon: ClipboardCheck, motionKind: 'pop' };
    case 'play':
      return { Icon: Play, motionKind: 'pop' };
    case 'wallet':
      return { Icon: Wallet, motionKind: 'pop' };
    case 'piggy-bank':
      return { Icon: PiggyBank, motionKind: 'float' };
    case 'line-chart':
      return { Icon: LineChart, motionKind: 'float' };
    case 'plane':
      return { Icon: Plane, motionKind: 'float' };
    case 'laptop':
      return { Icon: Laptop, motionKind: 'pop' };
    default:
      return { Icon: BookOpen, motionKind: 'pop' };
  }
}

// Animated glyph renderer by name string (PRD 6.1 & 6.10)
export const GlyphIcon: React.FC<{
  name: string;
  className?: string;
  animated?: boolean;
}> = ({ name, className = 'w-4 h-4', animated = true }) => {
  const prefersReduced = useReducedMotion();
  const { Icon, motionKind } = resolveGlyphMeta(name);
  const enableMotion = animated && !prefersReduced;
  const isAmbient = enableMotion && AMBIENT_GLYPHS.has(name);

  if (!enableMotion) {
    return <Icon className={className} aria-hidden={true} />;
  }

  const ambientAnimate =
    motionKind === 'float'
      ? { opacity: 1, scale: 1, y: [0, -1.5, 0] }
      : motionKind === 'swing'
      ? { opacity: 1, scale: 1, rotate: [0, -5, 4, 0] }
      : { opacity: 1, scale: [1, 1.06, 1] };

  return (
    <motion.span
      className={`ajian-glyph ajian-glyph-${motionKind}`}
      initial={{ opacity: 0, scale: 0.78 }}
      animate={isAmbient ? ambientAnimate : { opacity: 1, scale: 1 }}
      transition={
        isAmbient
          ? {
              opacity: { duration: 0.25 },
              scale: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
            }
          : { type: 'spring', stiffness: 420, damping: 22 }
      }
      whileHover={
        motionKind === 'spin'
          ? { rotate: 90, scale: 1.08 }
          : motionKind === 'swing'
          ? { rotate: [-8, 6, 0], scale: 1.08 }
          : motionKind === 'float'
          ? { y: -2, scale: 1.1 }
          : { scale: 1.15 }
      }
      aria-hidden="true"
    >
      <Icon className={className} aria-hidden={true} />
    </motion.span>
  );
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'marketing' | 'marketing-dark';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  chevron?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  chevron = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isMarketing = variant === 'marketing' || variant === 'marketing-dark';
  const sizeClass =
    size === 'sm'
      ? 'h-8 px-3 text-[13px]'
      : size === 'lg'
      ? 'h-12 px-5 text-[15px]'
      : 'h-10 px-4 text-[15px]';

  const radiusClass = isMarketing ? 'rounded-full' : 'rounded-[8px]';
  const variantClass = {
    primary: 'bg-[#1E4D3B] text-white hover:bg-[#163B2D]',
    secondary: 'bg-white text-[#081611] border border-[#E4E7E5] hover:bg-[#EFF1F0]',
    ghost: 'bg-transparent text-[#081611] hover:bg-[#EFF1F0]',
    danger: 'bg-[#B42318] text-white hover:bg-[#912018]',
    link: 'bg-transparent text-[#1E4D3B] hover:underline px-0 h-auto',
    marketing: 'bg-[#F5F378] text-[#081611] hover:bg-[#ECEA62]',
    'marketing-dark': 'bg-[#081611] text-white hover:bg-[#0E261E]',
  }[variant];

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors duration-120 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E4D3B] focus-visible:outline-offset-2 active:translate-y-px disabled:opacity-45 disabled:cursor-not-allowed ${radiusClass} ${
        variant === 'link' ? '' : sizeClass
      } ${variantClass} ${className}`}
      {...rest}
    >
      <span className="inline-flex items-center gap-2">{children}</span>
      {loading && (
        <span
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {!loading && chevron && <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </button>
  );
};

export const Card: React.FC<{
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  padding?: 'default' | 'none';
  className?: string;
  children: React.ReactNode;
}> = ({ title, actionLabel, onAction, padding = 'default', className = '', children }) => (
  <section
    className={`bg-white border border-[#E4E7E5] rounded-[12px] ${
      padding === 'default' ? 'p-6' : ''
    } ${className}`}
  >
    {title && (
      <div className={`flex items-center justify-between gap-3 ${padding === 'none' ? 'px-6 pt-5 pb-3' : 'mb-4'}`}>
        <h3 className="text-[16px] leading-[24px] font-medium text-[#081611]">{title}</h3>
        {actionLabel && onAction && (
          <Button variant="secondary" size="sm" chevron onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    )}
    {children}
  </section>
);

export const StatusPill: React.FC<{
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  label: string;
}> = ({ tone, label }) => {
  const styles = {
    success: 'bg-[#E8F5EE] text-[#1E7A4C]',
    warning: 'bg-[#FDF6D8] text-[#8A6A00]',
    danger: 'bg-[#FDECEA] text-[#B42318]',
    info: 'bg-[#EAF2FC] text-[#1D5FA8]',
    neutral: 'bg-[#EFF1F0] text-[#4B5753]',
  }[tone];

  const icon = {
    success: <Check className="w-3 h-3 shrink-0" aria-hidden="true" />,
    warning: <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />,
    danger: <XCircle className="w-3 h-3 shrink-0" aria-hidden="true" />,
    info: <Info className="w-3 h-3 shrink-0" aria-hidden="true" />,
    neutral: <MinusCircle className="w-3 h-3 shrink-0" aria-hidden="true" />,
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1 h-6 px-2 rounded-[6px] text-[12px] font-medium whitespace-nowrap ${styles}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
};

export const CountBadge: React.FC<{ count: number }> = ({ count }) => (
  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-[6px] bg-[#EAF2FC] text-[#1D5FA8] text-[12px] font-medium tabular-nums">
    {count}
  </span>
);

export const ProgressBar: React.FC<{
  valuePct: number;
  label?: string;
  height?: 'sm' | 'md';
}> = ({ valuePct, label, height = 'sm' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(valuePct)));
  return (
    <div className="w-full">
      {label && <div className="text-[13px] text-[#4B5753] mb-1.5 tabular-nums">{label}</div>}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full rounded-full bg-[#EFF1F0] overflow-hidden ${height === 'md' ? 'h-1.5' : 'h-1'}`}
      >
        <div
          className="h-full bg-[#1E4D3B] rounded-full transition-all duration-200"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

export const ProgressRing: React.FC<{
  valuePct: number;
  bandLabel: string;
  size?: 'sm' | 'lg';
}> = ({ valuePct, bandLabel, size = 'sm' }) => {
  const dim = size === 'lg' ? 140 : 96;
  const stroke = 8;
  const radius = (dim - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, valuePct));
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative inline-flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90" aria-hidden="true">
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke="#EFF1F0"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke="#1E4D3B"
            strokeWidth={stroke}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <span className="absolute text-[24px] font-semibold text-[#081611] tabular-nums">
          {Math.round(clamped)}
        </span>
      </div>
      <span className="mt-2 text-[13px] font-medium text-[#4B5753]">{bandLabel}</span>
    </div>
  );
};

export const StatCard: React.FC<{
  icon: string;
  title: string;
  value: string;
  suffix?: string;
  status?: { tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; label: string };
  progressPct?: number;
  caption?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, value, suffix, status, progressPct, caption, actionLabel, onAction }) => (
  <Card className="group h-full flex flex-col justify-between transition-colors hover:border-[#C9D0CD]">
    <div>
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-[8px] bg-[#EFF1F0] text-[#4B5753] group-hover:bg-[#E6F0EA] group-hover:text-[#1E4D3B] transition-colors flex items-center justify-center shrink-0">
          <GlyphIcon name={icon} className="w-5 h-5" />
        </div>
        <div className="text-[15px] font-medium text-[#081611] truncate">{title}</div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-2">
        <div className="text-[28px] xl:text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[#081611] tabular-nums">
          {value}
        </div>
        {suffix && <span className="text-[13px] text-[#4B5753]">{suffix}</span>}
        {status && <StatusPill tone={status.tone} label={status.label} />}
      </div>

      {typeof progressPct === 'number' && (
        <div className="mt-3">
          <ProgressBar valuePct={progressPct} />
        </div>
      )}

      {caption && <p className="mt-2 text-[13px] text-[#4B5753]">{caption}</p>}
    </div>

    {actionLabel && onAction && (
      <Button variant="secondary" size="md" chevron onClick={onAction} className="mt-5 w-full">
        {actionLabel}
      </Button>
    )}
  </Card>
);

export const AlertStrip: React.FC<{
  tone?: 'attention' | 'danger' | 'warning' | 'info';
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ tone = 'attention', title, subtitle, actionLabel, onAction }) => {
  const iconBg = {
    attention: 'bg-[#F5F378] text-[#081611]',
    danger: 'bg-[#FDECEA] text-[#B42318]',
    warning: 'bg-[#FDF6D8] text-[#8A6A00]',
    info: 'bg-[#EAF2FC] text-[#1D5FA8]',
  }[tone];

  return (
    <div className="bg-white border border-[#E4E7E5] rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${iconBg}`}>
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-[15px] font-medium text-[#081611]">{title}</div>
          <div className="text-[13px] text-[#4B5753]">{subtitle}</div>
        </div>
      </div>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" chevron onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export const LevelStepper: React.FC<{
  currentLevel: number;
  unlockedLevel: number;
  onSelectLevel?: (lvl: number) => void;
}> = ({ currentLevel, unlockedLevel, onSelectLevel }) => {
  const labels = ['Foundations', 'Practitioner', 'Professional', 'Job-Ready'];
  return (
    <div className="grid grid-cols-4 gap-2">
      {[1, 2, 3, 4].map((lvl, idx) => {
        const completed = lvl < unlockedLevel;
        const active = lvl === currentLevel;
        const locked = lvl > unlockedLevel;
        return (
          <button
            key={lvl}
            type="button"
            disabled={locked || !onSelectLevel}
            onClick={() => onSelectLevel?.(lvl)}
            className="flex flex-col items-center text-center group cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="w-full flex items-center">
              <div className={`h-0.5 flex-1 ${idx === 0 ? 'bg-transparent' : lvl <= unlockedLevel ? 'bg-[#1E4D3B]' : 'bg-[#EFF1F0]'}`} />
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-medium shrink-0 ${
                  completed
                    ? 'bg-[#1E4D3B] text-white'
                    : active
                    ? 'bg-white border-2 border-[#1E4D3B] text-[#1E4D3B]'
                    : locked
                    ? 'bg-[#EFF1F0] text-[#838A88]'
                    : 'bg-white border border-[#E4E7E5] text-[#081611]'
                }`}
              >
                {completed ? <Check className="w-3.5 h-3.5" /> : locked ? <Lock className="w-3.5 h-3.5" /> : lvl}
              </div>
              <div className={`h-0.5 flex-1 ${idx === 3 ? 'bg-transparent' : lvl < unlockedLevel ? 'bg-[#1E4D3B]' : 'bg-[#EFF1F0]'}`} />
            </div>
            <span className={`mt-1.5 text-[11px] sm:text-[12px] leading-tight px-0.5 ${active ? 'font-medium text-[#081611]' : 'text-[#4B5753]'}`}>
              {labels[idx]}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export const GateChecklist: React.FC<{
  items: GateItem[];
  onNavigate: (route: string) => void;
}> = ({ items, onNavigate }) => {
  const firstPendingKey = items.find((i) => i.status === 'pending' || i.status === 'failed')?.key;
  return (
    <div className="divide-y divide-[#EFF1F0]">
      {items.map((item) => {
        const isTopPending = item.key === firstPendingKey;
        return (
          <div key={item.key} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-[8px] bg-[#EFF1F0] flex items-center justify-center shrink-0">
                {item.status === 'done' && <CheckCircle2 className="w-4 h-4 text-[#1E7A4C]" aria-hidden="true" />}
                {item.status === 'pending' && <Clock className="w-4 h-4 text-[#8A6A00]" aria-hidden="true" />}
                {item.status === 'failed' && <XCircle className="w-4 h-4 text-[#B42318]" aria-hidden="true" />}
                {item.status === 'locked' && <Lock className="w-4 h-4 text-[#838A88]" aria-hidden="true" />}
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-medium text-[#081611]">{item.label}</div>
                <div className="text-[13px] text-[#4B5753]">{item.detail}</div>
              </div>
            </div>
            <Button
              variant={isTopPending ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => onNavigate(item.actionRoute)}
            >
              {item.actionLabel}
            </Button>
          </div>
        );
      })}
    </div>
  );
};

export const Segmented: React.FC<{
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (val: string) => void;
}> = ({ options, value, onChange }) => (
  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] bg-white border border-[#E4E7E5]">
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`h-8 px-3 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
            active ? 'bg-[#1E4D3B] text-white' : 'text-[#4B5753] hover:bg-[#EFF1F0]'
          }`}
        >
          <span>{opt.label}</span>
          {typeof opt.count === 'number' && (
            <span className={`tabular-nums text-[12px] ${active ? 'text-white/80' : 'text-[#838A88]'}`}>
              {opt.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const Tabs: React.FC<{
  tabs: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (val: string) => void;
}> = ({ tabs, value, onChange }) => (
  <div className="flex items-center gap-6 border-b border-[#E4E7E5] overflow-x-auto">
    {tabs.map((tab) => {
      const active = tab.value === value;
      return (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`pb-3 text-[15px] whitespace-nowrap border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
            active
              ? 'border-[#1E4D3B] text-[#081611] font-medium'
              : 'border-transparent text-[#4B5753] hover:text-[#081611]'
          }`}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span className="text-[13px] text-[#4B5753] tabular-nums">{tab.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

export const FilterChip: React.FC<{
  label: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
}> = ({ label, count, selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`h-8 px-3 rounded-[8px] border text-[13px] transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
      selected
        ? 'bg-[#EFF1F0] border-[#1E4D3B] text-[#081611] font-medium'
        : 'bg-white border-[#E4E7E5] text-[#4B5753] hover:bg-[#EFF1F0]'
    }`}
  >
    <span>{label}</span>
    {typeof count === 'number' && <span className="tabular-nums text-[12px]">{count}</span>}
  </button>
);

export const OptionTile: React.FC<{
  glyph: string;
  label: string;
  helper?: string;
  badgeText?: string;
  selected: boolean;
  roleType?: 'radio' | 'checkbox';
  indexHint?: number;
  wide?: boolean;
  onClick: () => void;
}> = ({ glyph, label, helper, badgeText, selected, roleType = 'radio', indexHint, wide = false, onClick }) => (
  <button
    type="button"
    role={roleType}
    aria-checked={selected}
    onClick={onClick}
    className={`group relative w-full text-left rounded-[12px] border p-4 transition-all duration-150 cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#1E4D3B] focus-visible:outline-offset-2 ${
      selected
        ? 'bg-[#E6F0EA]/65 border-[#1E4D3B] ring-1 ring-[#1E4D3B]'
        : 'bg-white border-[#E4E7E5] hover:bg-[#EFF1F0]/60 hover:border-[#C9D0CD]'
    } ${wide ? 'flex items-center gap-3.5 min-h-[68px]' : 'flex flex-col justify-between min-h-[120px]'}`}
  >
    {wide ? (
      <>
        <div
          className={`w-10 h-10 rounded-[8px] flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 shrink-0 ${
            selected ? 'bg-[#1E4D3B] text-white' : 'bg-[#EFF1F0] text-[#4B5753] group-hover:text-[#1E4D3B]'
          }`}
        >
          <GlyphIcon name={glyph} className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-medium text-[#081611] leading-snug">{label}</div>
          {helper && <div className="text-[13px] text-[#4B5753] mt-0.5 leading-snug">{helper}</div>}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {badgeText && <StatusPill tone="neutral" label={badgeText} />}
          {selected ? (
            <CheckCircle2 className="w-4 h-4 text-[#1E4D3B] shrink-0" aria-hidden="true" />
          ) : (
            typeof indexHint === 'number' &&
            indexHint <= 9 && (
              <span className="hidden sm:inline-flex items-center justify-center min-w-[22px] h-[22px] text-[11px] font-mono-tabular text-[#838A88] border border-[#E4E7E5] rounded px-1">
                {indexHint}
              </span>
            )
          )}
        </div>
      </>
    ) : (
      <>
        <div className="flex items-start justify-between gap-2 w-full">
          <div
            className={`w-9 h-9 rounded-[8px] flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 shrink-0 ${
              selected ? 'bg-[#1E4D3B] text-white' : 'bg-[#EFF1F0] text-[#4B5753] group-hover:text-[#1E4D3B]'
            }`}
          >
            <GlyphIcon name={glyph} className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {badgeText && <StatusPill tone="neutral" label={badgeText} />}
            {selected ? (
              <CheckCircle2 className="w-4 h-4 text-[#1E4D3B] shrink-0" aria-hidden="true" />
            ) : (
              typeof indexHint === 'number' &&
              indexHint <= 9 && (
                <span className="hidden sm:inline-flex items-center justify-center min-w-[20px] h-[20px] text-[11px] font-mono-tabular text-[#838A88] border border-[#E4E7E5] rounded px-1">
                  {indexHint}
                </span>
              )
            )}
          </div>
        </div>
        <div className="mt-3 min-w-0">
          <div className="text-[15px] font-medium text-[#081611] leading-snug">{label}</div>
          {helper && <div className="text-[13px] text-[#4B5753] mt-0.5 leading-snug">{helper}</div>}
        </div>
      </>
    )}
  </button>
);

export const EmptyState: React.FC<{
  icon?: string;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  primaryAction?: boolean;
}> = ({ icon = 'folder-check', title, body, actionLabel, onAction, primaryAction = false }) => (
  <div className="group py-12 px-4 flex flex-col items-center text-center">
    <div className="w-10 h-10 rounded-[8px] bg-[#EFF1F0] text-[#4B5753] group-hover:bg-[#E6F0EA] group-hover:text-[#1E4D3B] transition-colors flex items-center justify-center mb-3">
      <GlyphIcon name={icon} className="w-5 h-5" />
    </div>
    <h3 className="text-[16px] font-medium text-[#081611]">{title}</h3>
    <p className="mt-1 text-[13px] text-[#4B5753] max-w-[360px]">{body}</p>
    {actionLabel && onAction && (
      <Button variant={primaryAction ? 'primary' : 'secondary'} size="sm" onClick={onAction} className="mt-4">
        {actionLabel}
      </Button>
    )}
  </div>
);

export const ErrorState: React.FC<{
  reason: string;
  onRetry?: () => void;
  onSupport?: () => void;
}> = ({ reason, onRetry, onSupport }) => (
  <div className="py-12 px-4 flex flex-col items-center text-center">
    <div className="w-10 h-10 rounded-[8px] bg-[#FDECEA] text-[#B42318] flex items-center justify-center mb-3">
      <AlertCircle className="w-5 h-5" aria-hidden="true" />
    </div>
    <h3 className="text-[16px] font-medium text-[#081611]">Something went wrong</h3>
    <p className="mt-1 text-[13px] text-[#4B5753] max-w-[360px]">{reason}</p>
    <div className="mt-4 flex items-center gap-3">
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
      {onSupport && (
        <Button variant="link" onClick={onSupport}>
          Contact support
        </Button>
      )}
    </div>
  </div>
);

export const SkeletonBlock: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-3 animate-pulse" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 rounded-[12px] bg-[#EFF1F0]" />
    ))}
  </div>
);

export const SuccessScreen: React.FC<{
  title: string;
  detail: string;
  stats?: { label: string; value: string }[];
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}> = ({ title, detail, stats = [], primaryLabel, onPrimary, secondaryLabel, onSecondary }) => (
  <div className="max-w-[480px] mx-auto py-16 px-4 text-center">
    <div className="w-14 h-14 rounded-full bg-[#E6F0EA] text-[#1E4D3B] flex items-center justify-center mx-auto mb-5">
      <Check className="w-7 h-7" aria-hidden="true" />
    </div>
    <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-[#081611]">{title}</h1>
    <p className="mt-3 text-[15px] text-[#4B5753]">{detail}</p>
    {stats.length > 0 && (
      <div className="mt-8 grid grid-cols-3 gap-3 border border-[#E4E7E5] rounded-[12px] bg-white p-4">
        {stats.slice(0, 3).map((s) => (
          <div key={s.label}>
            <div className="text-[12px] text-[#4B5753]">{s.label}</div>
            <div className="text-[16px] font-semibold text-[#081611] mt-1 tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>
    )}
    <div className="mt-8 flex flex-col items-center gap-3">
      <Button variant="primary" size="lg" onClick={onPrimary}>
        {primaryLabel}
      </Button>
      {secondaryLabel && onSecondary && (
        <Button variant="link" onClick={onSecondary}>
          {secondaryLabel}
        </Button>
      )}
    </div>
  </div>
);

export const MoneyDisplay: React.FC<{
  amountNgn: number;
  signed?: boolean;
  className?: string;
}> = ({ amountNgn, signed = false, className = '' }) => {
  const { hideMoney } = useApp();
  if (hideMoney) {
    return (
      <span className={`tabular-nums ${className}`} aria-label="Amount hidden">
        ₦ •••••
      </span>
    );
  }
  const color = signed ? (amountNgn >= 0 ? 'text-[#1E7A4C]' : 'text-[#B42318]') : '';
  const prefix = signed && amountNgn > 0 ? '+' : '';
  return <span className={`tabular-nums ${color} ${className}`}>{prefix}{formatNgn(amountNgn)}</span>;
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md';
  children: React.ReactNode;
  footer?: React.ReactNode;
  preventBackdropClose?: boolean;
}> = ({ open, onClose, title, size = 'sm', children, footer, preventBackdropClose = false }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !preventBackdropClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, preventBackdropClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#081611]/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => {
        if (!preventBackdropClose) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          size === 'md' ? 'sm:max-w-[640px]' : 'sm:max-w-[480px]'
        } bg-white rounded-t-[16px] sm:rounded-[16px] p-6 shadow-[0_8px_40px_rgba(8,22,17,0.12)] max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-[20px] leading-[28px] font-semibold text-[#081611]">{title}</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div>{children}</div>
        {footer && <div className="mt-6 flex items-center justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
}> = ({ open, onClose, title, body, cancelLabel, confirmLabel, danger = true, onConfirm }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="sm"
    preventBackdropClose
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-[15px] text-[#4B5753]">{body}</p>
  </Modal>
);

export const Drawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, wide = false, children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#081611]/40 flex justify-end" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          wide ? 'sm:w-[640px]' : 'sm:w-[480px]'
        } h-full bg-white shadow-[0_8px_40px_rgba(8,22,17,0.12)] flex flex-col`}
      >
        <div className="px-6 py-4 border-b border-[#E4E7E5] flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-[16px] font-medium text-[#081611] truncate">{title}</h2>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#E4E7E5] bg-white shrink-0 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
};

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
  mobileSubtitle?: boolean;
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  onRowClick,
  emptyTitle = 'No items yet',
  emptyBody = 'Nothing matches your current filters.',
}: {
  rows: T[];
  columns: TableColumn<T>[];
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyBody?: string;
}) {
  if (rows.length === 0) {
    return (
      <Card padding="none">
        <EmptyState title={emptyTitle} body={emptyBody} />
      </Card>
    );
  }

  return (
    <Card padding="none" className="overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="h-10 border-b border-[#E4E7E5] text-[12px] font-medium uppercase tracking-[0.04em] text-[#4B5753]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 font-medium whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF1F0]">
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={`h-12 text-[14px] text-[#081611] ${
                  onRowClick ? 'hover:bg-[#EFF1F0]/50 cursor-pointer' : ''
                }`}
              >
                {columns.map((col, idx) => (
                  <td
                    key={col.key}
                    className={`px-5 py-3 ${idx === 0 ? 'font-medium' : ''} ${
                      col.align === 'right' ? 'text-right tabular-nums' : ''
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="md:hidden divide-y divide-[#EFF1F0]">
        {rows.map((row) => (
          <div
            key={row.id}
            onClick={() => onRowClick?.(row)}
            className={`p-4 space-y-1.5 ${onRowClick ? 'cursor-pointer hover:bg-[#EFF1F0]/50' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[15px] font-medium text-[#081611]">{columns[0]?.render(row)}</div>
              {columns[columns.length - 1]?.render(row)}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#4B5753]">
              {columns.slice(1, -1).map((col) => (
                <span key={col.key}>
                  <span className="text-[#838A88]">{col.header}: </span>
                  {col.render(row)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export const CalendarPicker: React.FC<{
  slots: string[];
  selectedSlot: string;
  onSelectSlot: (slot: string) => void;
  timezone?: string;
}> = ({ slots, selectedSlot, onSelectSlot, timezone = 'WAT' }) => {
  const [selectedDay, setSelectedDay] = useState(14);
  const days = Array.from({ length: 14 }, (_, i) => 12 + i);
  const availableDays = new Set([12, 14, 15, 16, 18, 19, 21, 22, 24]);

  return (
    <div className="space-y-4">
      <div className="text-[13px] text-[#4B5753]">
        Times shown in <strong className="font-medium text-[#081611]">{timezone}</strong>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#E4E7E5] rounded-[12px] p-4 bg-white">
          <div className="text-[15px] font-medium text-[#081611] mb-3">December 2026</div>
          <div className="grid grid-cols-7 gap-1 text-center text-[12px] text-[#838A88] mb-2">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const hasSlots = availableDays.has(d);
              const isSelected = selectedDay === d;
              return (
                <button
                  key={d}
                  type="button"
                  disabled={!hasSlots}
                  onClick={() => setSelectedDay(d)}
                  className={`h-10 rounded-[8px] text-[13px] tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    isSelected
                      ? 'bg-[#1E4D3B] text-white font-medium'
                      : hasSlots
                      ? 'text-[#081611] font-medium hover:bg-[#EFF1F0]'
                      : 'text-[#838A88] opacity-50'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="text-[15px] font-medium text-[#081611] mb-3">
            Available slots · Dec {selectedDay}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {slots.map((slot) => {
              const isSel = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSelectSlot(slot)}
                  className={`min-h-[44px] px-3 rounded-[8px] border text-[13px] font-medium transition-colors cursor-pointer ${
                    isSel
                      ? 'bg-[#1E4D3B] border-[#1E4D3B] text-white'
                      : 'bg-white border-[#E4E7E5] text-[#081611] hover:bg-[#EFF1F0]'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// CMP-TUTOR-DRAWER (PRD 6.4 & 25.9)
export const TutorDrawer: React.FC = () => {
  const {
    state,
    setState,
    tutorDrawerOpen,
    tutorContext,
    closeTutorDrawer,
    escalateTutorQuestion,
    navigate,
    showToast,
  } = useApp();

  const enrollment = state.enrollments.find((e) => e.learnerId === state.currentUserId);
  const mentor = state.mentors.find((m) => m.userId === (enrollment?.primaryMentorId ?? 'mentor-ifeoma'));
  const activeConvo =
    state.tutorConversations.find((c) => c.learnerId === state.currentUserId) ?? state.tutorConversations[0];

  const [mode, setMode] = useState<'Explain' | 'Practice' | 'Review my work'>('Explain');
  const [input, setInput] = useState('');
  const [contextRemoved, setContextRemoved] = useState(false);
  const [escalateTargetText, setEscalateTargetText] = useState<string | null>(null);
  const [escalateDraft, setEscalateDraft] = useState('');
  const [downFeedbackId, setDownFeedbackId] = useState<string | null>(null);

  const usedToday = enrollment?.dailyTutorUsed ?? 0;
  const limitToday = enrollment?.dailyTutorLimit ?? 20;
  const atLimit = enrollment?.plan === 'free' && usedToday >= limitToday;

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || atLimit) return;

    const userMsg = {
      id: `tm-u-${Date.now()}`,
      role: 'user' as const,
      text: clean,
      createdAt: new Date().toISOString(),
    };

    const tutorReplyText =
      mode === 'Practice'
        ? `Practice question: Based on "${tutorContext?.label ?? 'Visual hierarchy'}", which change makes a mobile form easier to scan? A) Adding 3 border colors, or B) Grouping label + input with 6px gap and 20px between fields.`
        : mode === 'Review my work'
        ? `Quick structure review: Your flow keeps one primary button per step. Check that inline field errors appear directly below the input with plain next-step wording rather than alerts.`
        : `Here is the plain breakdown: keep related controls close together (6–8px), separate unrelated groups cleanly (20–24px), and make sure the primary button stands out once per screen. Want an example from Payflow NG?`;

    const tutorMsg = {
      id: `tm-t-${Date.now() + 1}`,
      role: 'tutor' as const,
      text: tutorReplyText,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      tutorConversations: prev.tutorConversations.map((c) =>
        c.id === activeConvo?.id ? { ...c, mode, messages: [...c.messages, userMsg, tutorMsg] } : c
      ),
      enrollments: prev.enrollments.map((e) =>
        e.learnerId === prev.currentUserId ? { ...e, dailyTutorUsed: e.dailyTutorUsed + 1 } : e
      ),
    }));
    setInput('');
  };

  return (
    <>
      <Drawer open={tutorDrawerOpen} onClose={closeTutorDrawer} title="Tutor">
        <div className="flex flex-col h-full gap-4">
          {/* Context chip */}
          {!contextRemoved && (tutorContext?.label || activeConvo?.context?.label) && (
            <div className="flex items-center justify-between gap-2 bg-[#EFF1F0] rounded-[8px] px-3 py-2 text-[12px] text-[#081611]">
              <span className="truncate">Context: {tutorContext?.label ?? activeConvo?.context?.label}</span>
              <button
                type="button"
                aria-label="Remove lesson context"
                onClick={() => setContextRemoved(true)}
                className="text-[#4B5753] hover:text-[#081611] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mode switch */}
          <Segmented
            value={mode}
            onChange={(v) => setMode(v as typeof mode)}
            options={[
              { value: 'Explain', label: 'Explain' },
              { value: 'Practice', label: 'Practice' },
              { value: 'Review my work', label: 'Review my work' },
            ]}
          />

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {(activeConvo?.messages ?? []).map((msg) => (
              <div key={msg.id} className={msg.role === 'user' ? 'flex justify-end' : 'flex items-start gap-2.5'}>
                {msg.role === 'tutor' && (
                  <div className="w-6 h-6 rounded-[6px] bg-[#EFF1F0] text-[#4B5753] flex items-center justify-center shrink-0 mt-0.5">
                    <MessageCircleQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                )}
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[80%] rounded-[12px] bg-[#EFF1F0] px-3.5 py-2.5 text-[14px] text-[#081611]'
                      : 'flex-1 text-[14px] text-[#081611] leading-relaxed'
                  }
                >
                  <p>{msg.text}</p>
                  {msg.role === 'tutor' && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-[#4B5753]">
                      <button
                        type="button"
                        aria-label="Helpful"
                        onClick={() => showToast('Thanks for the feedback.')}
                        className="hover:text-[#081611] cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Not helpful"
                        onClick={() => setDownFeedbackId(downFeedbackId === msg.id ? null : msg.id)}
                        className="hover:text-[#081611] cursor-pointer"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEscalateTargetText(msg.text);
                          setEscalateDraft(`I read this explanation but I'm still stuck on: ${msg.text.slice(0, 120)}`);
                        }}
                        className="text-[#1E4D3B] font-medium hover:underline cursor-pointer"
                      >
                        Still stuck? Ask a mentor
                      </button>
                    </div>
                  )}
                  {downFeedbackId === msg.id && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {['Too complex', 'Not accurate', 'Missing example'].map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => {
                            setDownFeedbackId(null);
                            showToast(`Feedback recorded: ${reason}`);
                          }}
                          className="px-2 py-1 rounded-[6px] border border-[#E4E7E5] text-[11px] hover:bg-[#EFF1F0] cursor-pointer"
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Suggested prompts */}
          <div className="flex flex-wrap gap-1.5">
            {['Explain simpler', 'Give me an example', 'Quiz me', 'How does this apply at a job?'].map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={atLimit}
                onClick={() => sendMessage(prompt)}
                className="px-2.5 py-1.5 rounded-[8px] border border-[#E4E7E5] bg-white text-[12px] text-[#081611] hover:bg-[#EFF1F0] cursor-pointer disabled:opacity-45"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Free limit notice */}
          {enrollment?.plan === 'free' && (
            <div className="flex items-center justify-between text-[12px] text-[#4B5753]">
              <span>
                {Math.max(0, limitToday - usedToday)} of {limitToday} messages left today
              </span>
              {atLimit && (
                <Button variant="link" onClick={() => { closeTutorDrawer(); navigate('/app/upgrade'); }}>
                  Upgrade
                </Button>
              )}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border border-[#E4E7E5] rounded-[12px] p-3 bg-white"
          >
            <textarea
              rows={2}
              value={input}
              disabled={atLimit}
              onChange={(e) => setInput(e.target.value)}
              placeholder={atLimit ? 'Daily Tutor limit reached' : 'Ask anything about this lesson...'}
              className="w-full resize-none text-[14px] text-[#081611] placeholder:text-[#838A88] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                aria-label="Open full Tutor page"
                onClick={() => {
                  closeTutorDrawer();
                  navigate('/app/tutor');
                }}
                className="text-[12px] text-[#4B5753] hover:text-[#081611] cursor-pointer"
              >
                Open full view
              </button>
              <button
                type="submit"
                aria-label="Send message"
                disabled={!input.trim() || atLimit}
                className="w-8 h-8 rounded-[8px] bg-[#1E4D3B] text-white flex items-center justify-center hover:bg-[#163B2D] disabled:opacity-45 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </Drawer>

      {/* Human handoff modal (PRD 6.4) */}
      <Modal
        open={Boolean(escalateTargetText)}
        onClose={() => setEscalateTargetText(null)}
        title="Ask your mentor"
      >
        <div className="space-y-4">
          <p className="text-[13px] text-[#4B5753]">
            Usually replies within 24 h. Your Tutor transcript will be attached so {mentor?.name ?? 'your mentor'} has full context.
          </p>
          <div>
            <label htmlFor="escalate-question-input" className="block text-[13px] font-medium text-[#081611] mb-1.5">
              Question for {mentor?.name ?? 'mentor'}
            </label>
            <textarea
              id="escalate-question-input"
              rows={3}
              value={escalateDraft}
              onChange={(e) => setEscalateDraft(e.target.value)}
              className="w-full rounded-[8px] border border-[#E4E7E5] p-3 text-[14px] text-[#081611] focus:outline-none focus:border-[#1E4D3B]"
            />
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setEscalateTargetText(null);
                closeTutorDrawer();
                navigate(`/app/book/${mentor?.userId ?? 'mentor-ifeoma'}?topic=${encodeURIComponent(escalateDraft.slice(0, 60))}`);
              }}
            >
              Book a session
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                escalateTutorQuestion({
                  lessonId: tutorContext?.lessonId,
                  lessonTitle: tutorContext?.label ?? 'Product Design lesson',
                  text: escalateDraft,
                  transcript: activeConvo?.messages.map((m) => `${m.role}: ${m.text}`).join('\n'),
                });
                setEscalateTargetText(null);
              }}
            >
              Send this question to my mentor
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

// Global Search Index & Command Palette (⌘K)
const SEARCH_CATEGORIES: { id: SearchCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'candidate', label: 'Candidates' },
  { id: 'payroll', label: 'Payroll' },
  { id: 'course', label: 'Courses' },
  { id: 'job', label: 'Jobs' },
  { id: 'mentor', label: 'Mentors' },
  { id: 'page', label: 'Pages' },
];

export const CommandPalette: React.FC = () => {
  const { commandOpen, setCommandOpen, state, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIdx, setActiveIdx] = useState(0);

  const employer = state.employers.find((e) => e.id === 'emp-payflow') ?? state.employers[0];
  const blurCandidates = state.activeArea === 'employer' && employer?.verification !== 'verified';

  const index = React.useMemo(
    () => buildGlobalSearchIndex(state, { blurCandidates }),
    [state, blurCandidates]
  );

  const counts = React.useMemo(() => countSearchCategories(index, query), [index, query]);
  const results = React.useMemo(
    () => queryGlobalSearchIndex(index, query, category, 24),
    [index, query, category]
  );

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category, commandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        setCommandOpen(false);
        setQuery('');
        navigate(results[activeIdx].route);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen, results, activeIdx, navigate]);

  if (!commandOpen) return null;

  const iconForCategory = (cat: Exclude<SearchCategory, 'all'>) => {
    switch (cat) {
      case 'candidate':
        return <Users className="w-4 h-4 text-[#1E4D3B]" aria-hidden="true" />;
      case 'payroll':
        return <Wallet className="w-4 h-4 text-[#1E4D3B]" aria-hidden="true" />;
      case 'course':
        return <BookOpen className="w-4 h-4 text-[#1E4D3B]" aria-hidden="true" />;
      case 'job':
        return <Briefcase className="w-4 h-4 text-[#1E4D3B]" aria-hidden="true" />;
      case 'mentor':
        return <UserCheck className="w-4 h-4 text-[#1E4D3B]" aria-hidden="true" />;
      case 'page':
        return <Compass className="w-4 h-4 text-[#4B5753]" aria-hidden="true" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#081611]/45 flex items-start justify-center pt-[10vh] px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search index"
        data-area={state.activeArea}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[700px] rounded-[16px] bg-white shadow-[0_12px_48px_rgba(8,22,17,0.18)] border border-[#E4E7E5] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 h-13 border-b border-[#E4E7E5]">
          <Search className="w-4 h-4 text-[#1E4D3B] shrink-0" aria-hidden="true" />
          <input
            autoFocus
            aria-label="Search candidates, payroll records, and courses"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search candidates, payroll records, courses, jobs..."
            className="flex-1 min-w-0 text-[15px] text-[#081611] placeholder:text-[#838A88] focus:outline-none border-0 bg-transparent"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery('')}
              className="w-7 h-7 rounded-[6px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="text-[11px] font-mono-tabular px-1.5 py-0.5 border border-[#E4E7E5] rounded text-[#4B5753]">
            ESC
          </kbd>
        </div>

        <div className="px-4 py-2.5 border-b border-[#EFF1F0] bg-[#F7F8F7]/70 flex items-center gap-1.5 overflow-x-auto">
          {SEARCH_CATEGORIES.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`h-7 px-2.5 rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1E4D3B] text-white'
                    : 'bg-white border border-[#E4E7E5] text-[#4B5753] hover:text-[#081611]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`tabular-nums text-[11px] ${active ? 'text-white/80' : 'text-[#838A88]'}`}>
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <div className="text-[14px] font-medium text-[#081611]">No matching records</div>
              <div className="text-[13px] text-[#4B5753] mt-1">
                Try searching a candidate name, payroll month (e.g. November), or course skill.
              </div>
            </div>
          ) : (
            results.map((item, idx) => {
              const isHighlighted = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    setCommandOpen(false);
                    setQuery('');
                    navigate(item.route);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[10px] text-left cursor-pointer transition-colors ${
                    isHighlighted ? 'bg-[#E6F0EA]/60' : 'hover:bg-[#EFF1F0]/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-[8px] bg-[#EFF1F0] flex items-center justify-center shrink-0">
                      {iconForCategory(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[#081611] truncate">{item.title}</div>
                      <div className="text-[12px] text-[#4B5753] truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.meta && (
                      <span className="hidden sm:inline-block text-[12px] text-[#4B5753] tabular-nums">
                        {item.meta}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#EFF1F0] text-[11px] font-medium text-[#4B5753]">
                      {item.categoryLabel}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#EFF1F0] bg-[#F7F8F7] flex items-center justify-between text-[11px] text-[#4B5753]">
          <span>Indexed {index.length} records (candidates, payroll, courses, jobs)</span>
          <span className="hidden sm:inline">Use ↑ ↓ to navigate · Enter to open</span>
        </div>
      </div>
    </div>
  );
};

// AppShell matching PRD 4.1, 5.2, 21
interface NavItemDef {
  id: string;
  label: string;
  route: string;
  icon: React.ReactNode;
  badge?: number;
  lockedTooltip?: string;
  children?: { label: string; route: string }[];
}

export const AppShell: React.FC<{
  area: Exclude<AppArea, 'public'>;
  breadcrumbs: { label: string; route?: string }[];
  pageTitle: string;
  pageMeta?: string;
  primaryAction?: { label: string; onClick: () => void; disabled?: boolean };
  secondaryAction?: { label: string; onClick: () => void };
  hideAskTutor?: boolean;
  children: React.ReactNode;
}> = ({
  area,
  breadcrumbs,
  pageTitle,
  pageMeta,
  primaryAction,
  secondaryAction,
  hideAskTutor = false,
  children,
}) => {
  const {
    state,
    currentUser,
    isDemoMode,
    pathname,
    navigate,
    sidebarCollapsed,
    setSidebarCollapsed,
    hideMoney,
    setHideMoney,
    isOffline,
    setCommandOpen,
    openTutorDrawer,
    logout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [areaMenuOpen, setAreaMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(() => {
    if (pathname.startsWith('/app/mentors') || pathname.startsWith('/app/sessions') || pathname.startsWith('/app/book')) {
      return 'mentors';
    }
    if (pathname.startsWith('/app/career')) return 'career';
    if (pathname.startsWith('/employer/talent') || pathname.startsWith('/employer/jobs') || pathname.startsWith('/employer/interviews') || pathname.startsWith('/employer/offers')) {
      return 'hiring';
    }
    if (pathname.startsWith('/employer/team') || pathname.startsWith('/employer/payroll')) return 'team';
    return null;
  });

  const isEmployee =
    currentUser.roles.includes('employee') ||
    state.employments.some((e) => e.employeeId === currentUser.id);

  const pendingReviewsCount = state.submissions.filter((s) => s.status === 'submitted' || s.status === 'in_review').length;
  const openQuestionsCount = state.escalatedQuestions.filter((q) => q.status === 'open').length;
  const unreadNotifications = state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length;
  const unreadMessages = state.threads.filter((t) => t.unread).length;

  const navItemsByArea: Record<Exclude<AppArea, 'public'>, NavItemDef[]> = {
    learner: [
      { id: 'home', label: 'Home', route: '/app/home', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'learn', label: 'My Learning', route: '/app/learn', icon: <BookOpen className="w-[18px] h-[18px]" /> },
      { id: 'tutor', label: 'Tutor', route: '/app/tutor', icon: <MessageCircleQuestion className="w-[18px] h-[18px]" /> },
      {
        id: 'mentors',
        label: 'Mentors',
        route: '/app/mentors',
        icon: <Users className="w-[18px] h-[18px]" />,
        children: [
          { label: 'My mentor', route: '/app/mentors' },
          { label: 'Sessions', route: '/app/sessions' },
          { label: 'Find a mentor', route: '/app/mentors?tab=directory' },
        ],
      },
      { id: 'assessments', label: 'Assessments', route: '/app/assessments', icon: <ClipboardCheck className="w-[18px] h-[18px]" /> },
      {
        id: 'career',
        label: 'Career',
        route: '/app/career',
        icon: <Briefcase className="w-[18px] h-[18px]" />,
        children: [
          { label: 'Readiness', route: '/app/career' },
          { label: 'Certificates', route: '/app/career/certificates' },
          { label: 'Jobs', route: '/app/career/jobs' },
          { label: 'Applications', route: '/app/career/applications' },
        ],
      },
      { id: 'messages', label: 'Messages', route: '/app/messages', icon: <MessageSquare className="w-[18px] h-[18px]" />, badge: unreadMessages || undefined },
      {
        id: 'hr-lock',
        label: 'HR',
        route: isEmployee ? '/hr/home' : '/app/career',
        icon: isEmployee ? <Wallet className="w-[18px] h-[18px]" /> : <Lock className="w-[18px] h-[18px]" />,
        lockedTooltip: isEmployee ? undefined : "Unlocks when you're hired",
      },
    ],
    hr: [
      { id: 'hr-home', label: 'HR Home', route: '/hr/home', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'pay', label: 'Pay', route: '/hr/pay', icon: <Wallet className="w-[18px] h-[18px]" /> },
      { id: 'savings', label: 'Savings', route: '/hr/savings', icon: <PiggyBank className="w-[18px] h-[18px]" /> },
      { id: 'invest', label: 'Invest', route: '/hr/invest', icon: <LineChart className="w-[18px] h-[18px]" /> },
      { id: 'travel', label: 'Travel', route: '/hr/travel', icon: <Plane className="w-[18px] h-[18px]" /> },
      { id: 'time-off', label: 'Time Off', route: '/hr/time-off', icon: <Calendar className="w-[18px] h-[18px]" /> },
      { id: 'documents', label: 'Documents', route: '/hr/documents', icon: <FileText className="w-[18px] h-[18px]" /> },
      { id: 'back-learn', label: 'Back to Learning', route: '/app/home', icon: <BookOpen className="w-[18px] h-[18px]" /> },
    ],
    mentor: [
      { id: 'today', label: 'Today', route: '/mentor/home', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'mentees', label: 'Mentees', route: '/mentor/mentees', icon: <Users className="w-[18px] h-[18px]" /> },
      { id: 'schedule', label: 'Schedule', route: '/mentor/schedule', icon: <Calendar className="w-[18px] h-[18px]" /> },
      { id: 'reviews', label: 'Reviews', route: '/mentor/reviews', icon: <ClipboardCheck className="w-[18px] h-[18px]" />, badge: pendingReviewsCount },
      { id: 'questions', label: 'Questions', route: '/mentor/questions', icon: <MessageCircleQuestion className="w-[18px] h-[18px]" />, badge: openQuestionsCount },
      { id: 'earnings', label: 'Earnings', route: '/mentor/earnings', icon: <Wallet className="w-[18px] h-[18px]" /> },
      { id: 'messages', label: 'Messages', route: '/mentor/messages', icon: <MessageSquare className="w-[18px] h-[18px]" /> },
      { id: 'profile', label: 'Profile', route: '/mentor/profile', icon: <UserCheck className="w-[18px] h-[18px]" /> },
    ],
    employer: [
      { id: 'overview', label: 'Overview', route: '/employer/home', icon: <Home className="w-[18px] h-[18px]" /> },
      {
        id: 'hiring',
        label: 'Hiring',
        route: '/employer/talent',
        icon: <Briefcase className="w-[18px] h-[18px]" />,
        children: [
          { label: 'Talent Board', route: '/employer/talent' },
          { label: 'Jobs', route: '/employer/jobs' },
          { label: 'Interviews', route: '/employer/interviews' },
          { label: 'Offers', route: '/employer/offers' },
        ],
      },
      {
        id: 'team',
        label: 'Team',
        route: '/employer/team',
        icon: <Users className="w-[18px] h-[18px]" />,
        children: [
          { label: 'My Team', route: '/employer/team' },
          { label: 'Payroll', route: '/employer/payroll' },
        ],
      },
      { id: 'messages', label: 'Messages', route: '/employer/messages', icon: <MessageSquare className="w-[18px] h-[18px]" /> },
      { id: 'company', label: 'Company', route: '/employer/company', icon: <Building2 className="w-[18px] h-[18px]" /> },
    ],
    admin: [
      { id: 'dashboard', label: 'Dashboard', route: '/admin/home', icon: <Home className="w-[18px] h-[18px]" /> },
      { id: 'users', label: 'Users', route: '/admin/users', icon: <Users className="w-[18px] h-[18px]" /> },
      { id: 'curriculum', label: 'Curriculum', route: '/admin/curriculum', icon: <BookOpen className="w-[18px] h-[18px]" /> },
      { id: 'questions', label: 'Question Bank', route: '/admin/questions', icon: <ClipboardCheck className="w-[18px] h-[18px]" /> },
      { id: 'mentors', label: 'Mentors', route: '/admin/mentors', icon: <UserCheck className="w-[18px] h-[18px]" /> },
      { id: 'employers', label: 'Employers', route: '/admin/employers', icon: <Building2 className="w-[18px] h-[18px]" /> },
      { id: 'certificates', label: 'Certificates', route: '/admin/certificates', icon: <Award className="w-[18px] h-[18px]" /> },
      { id: 'payroll', label: 'Payroll Ops', route: '/admin/payroll', icon: <Wallet className="w-[18px] h-[18px]" /> },
      { id: 'financial', label: 'Financial Products', route: '/admin/financial-products', icon: <LineChart className="w-[18px] h-[18px]" /> },
      { id: 'moderation', label: 'Moderation', route: '/admin/moderation', icon: <Shield className="w-[18px] h-[18px]" /> },
      { id: 'settings', label: 'Settings', route: '/admin/settings', icon: <Settings className="w-[18px] h-[18px]" /> },
    ],
  };

  const navItems = navItemsByArea[area];
  const areaLabels: Record<Exclude<AppArea, 'public'>, string> = {
    learner: 'Learning',
    hr: 'HR',
    mentor: 'Mentor',
    employer: 'Employer',
    admin: 'Admin',
  };

  const renderSidebarNav = () => (
    <div className="flex-1 overflow-y-auto py-3 space-y-1">
      {navItems.map((item, idx) => {
        const isDividerBefore =
          (area === 'learner' && idx === 7) || (area === 'hr' && idx === 7);
        const isActive =
          pathname === item.route ||
          item.children?.some((c) => pathname === c.route.split('?')[0]);
        const hasChildren = Boolean(item.children?.length);
        const isOpen = expandedGroup === item.id;

        return (
          <React.Fragment key={item.id}>
            {isDividerBefore && <div className="my-2 border-t border-[#EFF1F0]" />}
            <div>
              <button
                type="button"
                title={item.lockedTooltip || (sidebarCollapsed ? item.label : undefined)}
                onClick={() => {
                  if (item.lockedTooltip) {
                    navigate(item.route);
                    return;
                  }
                  if (hasChildren) {
                    setExpandedGroup(isOpen ? null : item.id);
                    navigate(item.route);
                  } else {
                    navigate(item.route);
                    setMobileMenuOpen(false);
                  }
                }}
                className={`group w-full h-9 px-3 rounded-[8px] flex items-center justify-between gap-3 text-[15px] transition-colors cursor-pointer ${
                  item.lockedTooltip
                    ? 'text-[#838A88] hover:bg-[#EFF1F0]/60'
                    : isActive
                    ? 'bg-[#EFF1F0] font-medium text-[#081611]'
                    : 'text-[#081611] hover:bg-[#EFF1F0]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={`transition-transform duration-150 group-hover:scale-110 ${isActive ? 'text-[#124527]' : 'text-[#4B5753] group-hover:text-[#124527]'}`}>{item.icon}</span>
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!sidebarCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
                  <CountBadge count={item.badge} />
                )}
              </button>

              {!sidebarCollapsed && hasChildren && isOpen && (
                <div className="ml-5 pl-3 border-l border-[#E4E7E5] mt-1 space-y-0.5">
                  {item.children?.map((child) => {
                    const childActive = pathname === child.route.split('?')[0];
                    return (
                      <button
                        key={child.label}
                        type="button"
                        onClick={() => {
                          navigate(child.route);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full h-8 px-2.5 rounded-[6px] text-left text-[14px] transition-colors cursor-pointer ${
                          childActive ? 'text-[#081611] font-medium bg-[#EFF1F0]/60' : 'text-[#4B5753] hover:text-[#081611]'
                        }`}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );

  const mobileTabs = navItems.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F7F8F7] text-[#081611] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#E4E7E5] shrink-0 sticky top-0 h-screen transition-all duration-150 ${
          sidebarCollapsed ? 'w-16 px-2' : 'w-[248px] px-4'
        }`}
      >
        {/* Brand Logo Header */}
        <div className="h-14 border-b border-[#EFF1F0] flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Ajian Labs home"
            onClick={() => navigate('/')}
            className="flex items-center min-w-0 cursor-pointer rounded-[6px] focus-visible:outline-2 focus-visible:outline-[#1E4D3B]"
          >
            <AjianLogo variant="light" compact={sidebarCollapsed} />
          </button>

          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Workspace Switcher Row */}
        {!sidebarCollapsed && (
          <div className="pt-3 pb-1 relative">
            <button
              type="button"
              onClick={() => setAreaMenuOpen((v) => !v)}
              className="w-full h-9 px-2.5 rounded-[8px] bg-[#F7F8F7] border border-[#E4E7E5] flex items-center justify-between gap-2 text-[13px] font-medium text-[#081611] hover:bg-[#EFF1F0] cursor-pointer"
            >
              <span className="truncate">{areaLabels[area]} workspace</span>
              {currentUser.roles.length > 1 && (
                <ChevronDown className="w-3.5 h-3.5 text-[#4B5753] shrink-0" aria-hidden="true" />
              )}
            </button>

            {areaMenuOpen && currentUser.roles.length > 1 && (
              <div className="absolute left-0 right-0 top-12 z-30 bg-white border border-[#E4E7E5] rounded-[12px] p-1.5 shadow-[0_8px_40px_rgba(8,22,17,0.12)]">
                <button
                  type="button"
                  onClick={() => {
                    setAreaMenuOpen(false);
                    navigate('/app/home');
                  }}
                  className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
                >
                  Learning
                </button>
                {isEmployee && (
                  <button
                    type="button"
                    onClick={() => {
                      setAreaMenuOpen(false);
                      navigate('/hr/home');
                    }}
                    className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
                  >
                    Ajian Labs HR
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {renderSidebarNav()}

        {/* Bottom Help + User Card */}
        <div className={`pt-2 ${isDemoMode ? 'pb-16' : 'pb-4'} border-t border-[#EFF1F0] space-y-2 relative`}>
          <button
            type="button"
            onClick={() => navigate('/resources')}
            className="w-full h-9 px-3 rounded-[8px] flex items-center gap-3 text-[15px] text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
          >
            <HelpCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>Help</span>}
          </button>

          <button
            type="button"
            onClick={() => setAvatarMenuOpen((v) => !v)}
            className="w-full p-2 rounded-[8px] flex items-center gap-2.5 hover:bg-[#EFF1F0] text-left cursor-pointer"
          >
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover shrink-0 bg-[#EFF1F0]"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-medium text-[#081611] truncate">{currentUser.name}</div>
                <div className="text-[12px] text-[#4B5753] capitalize">{areaLabels[area]}</div>
              </div>
            )}
          </button>

          {avatarMenuOpen && (
            <div className="absolute bottom-16 left-0 w-56 bg-white border border-[#E4E7E5] rounded-[12px] p-1.5 shadow-[0_8px_40px_rgba(8,22,17,0.12)] z-40">
              <button
                type="button"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  navigate(area === 'mentor' ? '/mentor/profile' : area === 'employer' ? '/employer/company' : '/app/career/profile');
                }}
                className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  navigate(area === 'employer' ? '/employer/settings' : area === 'admin' ? '/admin/settings' : area === 'mentor' ? '/mentor/settings' : '/app/settings');
                }}
                className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
              >
                Settings
              </button>
              {isEmployee && area !== 'hr' && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMenuOpen(false);
                    navigate('/hr/home');
                  }}
                  className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
                >
                  Switch to HR
                </button>
              )}
              {area === 'hr' && (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarMenuOpen(false);
                    navigate('/app/home');
                  }}
                  className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
                >
                  Switch to Learning
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  navigate('/');
                }}
                className="w-full px-3 py-2 text-left text-[14px] rounded-[6px] hover:bg-[#EFF1F0] cursor-pointer"
              >
                Public site
              </button>
              <div className="my-1 border-t border-[#EFF1F0]" />
              <button
                type="button"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  logout();
                }}
                className="w-full px-3 py-2 text-left text-[14px] text-[#B42318] rounded-[6px] hover:bg-[#FDECEA] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
        {isOffline && (
          <div className="bg-[#FDF6D8] border-b border-[#E4E7E5] px-4 py-2 text-[13px] text-[#8A6A00] text-center">
            You're offline. Some features won't work until you reconnect.
          </div>
        )}

        {/* Top Bar (56px) */}
        <header className="h-14 bg-white border-b border-[#E4E7E5] px-4 md:px-10 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-[8px] flex items-center justify-center text-[#081611] hover:bg-[#EFF1F0] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Ajian Labs home"
              onClick={() => navigate('/')}
              className="lg:hidden shrink-0 cursor-pointer"
            >
              <AjianLogo variant="light" compact />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0 overflow-hidden">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#838A88] shrink-0" aria-hidden="true" />}
                    {isLast || !crumb.route ? (
                      <span className="text-[#081611] font-medium truncate">{crumb.label}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(crumb.route!)}
                        className="text-[#4B5753] hover:text-[#081611] truncate cursor-pointer"
                      >
                        {crumb.label}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:flex items-center justify-between w-[240px] lg:w-[290px] h-9 px-3 rounded-[8px] bg-[#EFF1F0] text-[13px] text-[#4B5753] hover:bg-[#E4E7E5]/60 cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-4 h-4 text-[#4B5753] shrink-0" aria-hidden="true" />
                <span className="truncate">Search candidates, payroll, courses...</span>
              </span>
              <kbd className="text-[11px] font-mono-tabular px-1.5 py-0.5 rounded bg-white border border-[#E4E7E5] text-[#4B5753] shrink-0">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              aria-label="Search"
              onClick={() => setCommandOpen(true)}
              className="sm:hidden w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {area === 'hr' && (
              <button
                type="button"
                aria-label={hideMoney ? 'Show amounts' : 'Hide amounts'}
                title={hideMoney ? 'Show amounts' : 'Hide amounts'}
                onClick={() => setHideMoney(!hideMoney)}
                className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
              >
                {hideMoney ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            )}

            <button
              type="button"
              aria-label="Notifications"
              title="Notifications"
              onClick={() =>
                navigate(
                  area === 'mentor'
                    ? '/mentor/notifications'
                    : area === 'employer'
                    ? '/employer/notifications'
                    : '/app/notifications'
                )
              }
              className="relative w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B42318]" />
              )}
            </button>

            <button
              type="button"
              aria-label="Messages"
              title="Messages"
              onClick={() =>
                navigate(
                  area === 'mentor'
                    ? '/mentor/messages'
                    : area === 'employer'
                    ? '/employer/messages'
                    : '/app/messages'
                )
              }
              className="relative w-9 h-9 rounded-[8px] flex items-center justify-center text-[#4B5753] hover:bg-[#EFF1F0] cursor-pointer"
            >
              <MessageSquare className="w-[18px] h-[18px]" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B42318]" />
              )}
            </button>
          </div>
        </header>

        {/* Admin Mobile Notice (PRD 5.2) */}
        {area === 'admin' && (
          <div className="md:hidden mx-4 mt-4 rounded-[8px] bg-[#EAF2FC] text-[#1D5FA8] px-3 py-2 text-[13px]">
            The admin console works best on a larger screen.
          </div>
        )}

        {/* Content Body */}
        <main className={`flex-1 px-4 md:px-6 lg:px-10 py-8 ${area === 'learner' ? 'md:pb-24' : ''} max-w-[1280px] w-full mx-auto`}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em] text-[#081611]">
                {pageTitle}
              </h1>
              {pageMeta && <p className="mt-1 text-[13px] text-[#4B5753]">{pageMeta}</p>}
            </div>
            {(primaryAction || secondaryAction) && (
              <div className="flex items-center gap-3 shrink-0">
                {secondaryAction && (
                  <Button variant="secondary" onClick={secondaryAction.onClick}>
                    {secondaryAction.label}
                  </Button>
                )}
                {primaryAction && (
                  <Button
                    variant="primary"
                    disabled={primaryAction.disabled}
                    onClick={primaryAction.onClick}
                  >
                    {primaryAction.label}
                  </Button>
                )}
              </div>
            )}
          </div>

          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title={`Ajian Labs · ${areaLabels[area]}`}
      >
        <div className="mb-3 pb-3 border-b border-[#EFF1F0]">
          <AjianLogo variant="light" />
        </div>
        {renderSidebarNav()}
      </Drawer>

      {/* Mobile Bottom Tab Bar (PRD 4.1 & 5.2) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t border-[#E4E7E5] grid grid-cols-5"
      >
        {mobileTabs.map((item) => {
          const active = pathname === item.route;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.route)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] cursor-pointer ${
                active ? 'text-[#1E4D3B] font-medium' : 'text-[#4B5753]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] text-[#4B5753] cursor-pointer"
        >
          <SlidersHorizontal className="w-[18px] h-[18px]" />
          <span>More</span>
        </button>
      </nav>

      {/* Learner Ask Tutor Floating Button (PRD 4.1 - desktop; mobile uses bottom tab) */}
      {area === 'learner' && !hideAskTutor && (
        <button
          type="button"
          onClick={() => openTutorDrawer()}
          className="hidden md:inline-flex fixed bottom-6 right-6 z-30 h-11 px-4 rounded-full bg-[#1E4D3B] text-white text-[14px] font-medium shadow-[0_8px_40px_rgba(8,22,17,0.12)] hover:bg-[#163B2D] items-center gap-2 cursor-pointer"
        >
          <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
          <span>Ask Tutor</span>
        </button>
      )}
    </div>
  );
};
