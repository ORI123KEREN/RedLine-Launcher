import {
  BookOpen,
  Briefcase,
  Bus,
  Calculator,
  Calendar,
  Camera,
  CheckSquare,
  Clock,
  FileText,
  Folder,
  Globe,
  Hash,
  Headphones,
  Image,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Music,
  Navigation,
  Phone,
  Play,
  Send,
  Settings,
  Shield,
  ShoppingBag,
  Terminal,
  Wallet,
} from 'lucide-react';
import type { AppIconKey } from '../core/model/types';

interface AppIconProps {
  iconKey: AppIconKey;
  size?: number;
  className?: string;
  isWorkProfile?: boolean;
}

const ICON_COMPONENTS: Record<AppIconKey, typeof Phone> = {
  phone: Phone,
  camera: Camera,
  message: MessageCircle,
  play: Play,
  navigation: Navigation,
  music: Music,
  globe: Globe,
  mail: Mail,
  calendar: Calendar,
  map: MapPin,
  image: Image,
  wallet: Wallet,
  bus: Bus,
  'file-text': FileText,
  hash: Hash,
  briefcase: Briefcase,
  calculator: Calculator,
  clock: Clock,
  settings: Settings,
  folder: Folder,
  'check-square': CheckSquare,
  landmark: Landmark,
  'shopping-bag': ShoppingBag,
  send: Send,
  terminal: Terminal,
  'book-open': BookOpen,
  headphones: Headphones,
  shield: Shield,
};

export function AppIcon({
  iconKey,
  size = 18,
  className = '',
  isWorkProfile = false,
}: AppIconProps) {
  const Icon = ICON_COMPONENTS[iconKey] ?? Globe;
  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
      {isWorkProfile && (
        <span
          className="absolute -bottom-1 -end-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-neutral-900 text-neutral-50 ring-1 ring-white/25 dark:bg-neutral-200 dark:text-neutral-950 dark:ring-black/40"
          aria-hidden="true"
        >
          <Briefcase size={8} strokeWidth={2.4} />
        </span>
      )}
    </span>
  );
}
