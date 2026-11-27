import { LayoutDashboard, LifeBuoy, PlusCircle, UserCircle2 } from 'lucide-react';

export const navigation = {
  USER: [
    { to: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/user/tickets', label: 'My Tickets', icon: LifeBuoy },
    { to: '/user/tickets/create', label: 'Create Ticket', icon: PlusCircle },
    { to: '/user/profile', label: 'Profile', icon: UserCircle2 },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/tickets', label: 'All Tickets', icon: LifeBuoy },
    { to: '/admin/profile', label: 'Profile', icon: UserCircle2 },
  ],
};
