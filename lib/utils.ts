import { clsx, type ClassValue } from "clsx";
import { Bell, LayoutDashboard, PlayCircle, Trophy } from "lucide-react";
import { BsChatSquare } from "react-icons/bs";
import { FiUser } from "react-icons/fi";
import { HiOutlineHome } from "react-icons/hi";
import { FaPlus } from "react-icons/fa";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const circlesNavLinks = [
  {
    label: "Home",
    icon: HiOutlineHome,
    href: "/circles",
  },
  {
    label: "Messages",
    icon: BsChatSquare,
    href: "/circles/messages",
  },
  {
    label: "Create",
    icon: FaPlus,
    href: "/create",
  },
  {
    label: "Notifications",
    icon: Bell,
    href: "/circles/notifications",
  },
  {
    label: "Profile",
    icon: FiUser,
    href: "/circles/profile",
  },
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    label: "Rankings",
    icon: Trophy,
    href: "/circles/leaderboard",
  },
  {
    label: 'Tutorials',
    icon: PlayCircle,
    href: '/circles/tutorials'
  }
];
