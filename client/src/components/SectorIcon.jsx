import {
  Code2,
  Layers,
  PenTool,
  Film,
  TrendingUp,
  Handshake,
  Calculator,
  HeartPulse,
  GraduationCap,
  Scale,
  Users,
  Compass,
  Globe2,
  Crown,
  Server,
  Briefcase,
} from 'lucide-react';

const ICON_MAP = {
  code: Code2,
  layers: Layers,
  pen: PenTool,
  film: Film,
  trending: TrendingUp,
  handshake: Handshake,
  calculator: Calculator,
  heart: HeartPulse,
  graduation: GraduationCap,
  scale: Scale,
  users: Users,
  compass: Compass,
  globe: Globe2,
  crown: Crown,
  server: Server,
  briefcase: Briefcase,
};

export default function SectorIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon className={className} />;
}
